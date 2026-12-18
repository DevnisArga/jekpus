const express = require('express');
const router = express.Router();
const { get, all, run } = require('../config/db');
const { getDistanceFromLatLonInKm } = require('../services/geoService');
const { calculateOjekPrice, calculateJastipPrice } = require('../services/pricingService');
const { holdBalance, releaseHoldBalance, completeOrderPayment } = require('../services/walletService');
const { logStatusChange } = require('../services/auditService');

// 1. Calculate price estimation (FR-PRC-01, FR-PRC-02)
router.post('/estimate', async (req, res) => {
  try {
    const { layanan, pickup_point_id, destination_point_id, warung_point_id, items, driver_id } = req.body;

    const pickup = await get('SELECT * FROM points WHERE id = ?', [pickup_point_id]);
    if (!pickup) return res.status(400).json({ success: false, message: 'Titik jemput tidak valid' });

    let distanceKm = 0;
    let zoneId = pickup.zone_id;

    if (layanan === 'ojek') {
      const dest = await get('SELECT * FROM points WHERE id = ?', [destination_point_id]);
      if (!dest) return res.status(400).json({ success: false, message: 'Titik tujuan tidak valid' });
      distanceKm = getDistanceFromLatLonInKm(pickup.lat, pickup.lng, dest.lat, dest.lng);
      // Fallback minimum distance
      if (distanceKm < 0.3) distanceKm = 0.5;
    } else if (layanan === 'jastip') {
      const warung = await get('SELECT * FROM points WHERE id = ?', [warung_point_id]);
      if (!warung) return res.status(400).json({ success: false, message: 'Warung sumber tidak valid' });
      distanceKm = getDistanceFromLatLonInKm(warung.lat, warung.lng, pickup.lat, pickup.lng);
      if (distanceKm < 0.3) distanceKm = 0.5;
      zoneId = warung.zone_id || pickup.zone_id;
    }

    const zone = await get('SELECT * FROM zones WHERE id = ?', [zoneId || 1]);
    if (distanceKm > zone.jarak_maks_km) {
      return res.status(400).json({
        success: false,
        message: `Jarak (${distanceKm} km) melebihi batas jangkauan zona maksimum (${zone.jarak_maks_km} km)`
      });
    }

    let calculation;
    if (layanan === 'ojek') {
      calculation = calculateOjekPrice(distanceKm, zone);
    } else {
      calculation = calculateJastipPrice(distanceKm, zone, items || []);
    }

    res.json({
      success: true,
      estimation: {
        layanan,
        distanceKm,
        zone,
        ...calculation
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 2. Create Order (FR-OJK-01, FR-OJK-02, FR-JST-01, FR-JST-02)
router.post('/', async (req, res) => {
  try {
    const { userId, driverId, layanan, pickup_point_id, destination_point_id, warung_point_id, items, catatan } = req.body;

    // Verify driver is verified and online
    const driver = await get('SELECT * FROM driver_profiles WHERE id = ?', [driverId]);
    if (!driver || driver.status_verifikasi !== 'approved' || !driver.status_online) {
      return res.status(400).json({ success: false, message: 'Driver tidak tersedia atau belum terverifikasi' });
    }

    // Capacity check (FR-CAP-01, FR-CAP-02)
    const activeDriverOrders = await all(`
      SELECT * FROM orders 
      WHERE driver_id = ? AND status IN ('DITERIMA', 'DI_TITIK_JEMPUT', 'DALAM_PERJALANAN', 'SUDAH_DIBELI', 'DALAM_PENGANTARAN')
    `, [driverId]);

    if (layanan === 'ojek') {
      if (activeDriverOrders.length >= driver.kapasitas_maks_ojek) {
        return res.status(400).json({
          success: false,
          message: 'Driver sedang dalam perjalanan ojek aktif, tidak dapat menerima order baru (FR-CAP-01)'
        });
      }
    } else {
      if (activeDriverOrders.length >= driver.kapasitas_maks_jastip) {
        return res.status(400).json({
          success: false,
          message: 'Kapasitas muat jastip driver telah penuh'
        });
      }
    }

    // Calculate distance & pricing
    const pickup = await get('SELECT * FROM points WHERE id = ?', [pickup_point_id]);
    let distanceKm = 0;
    let zoneId = pickup.zone_id;

    if (layanan === 'ojek') {
      const dest = await get('SELECT * FROM points WHERE id = ?', [destination_point_id]);
      distanceKm = getDistanceFromLatLonInKm(pickup.lat, pickup.lng, dest.lat, dest.lng);
      if (distanceKm < 0.3) distanceKm = 0.5;
    } else {
      const warung = await get('SELECT * FROM points WHERE id = ?', [warung_point_id]);
      distanceKm = getDistanceFromLatLonInKm(warung.lat, warung.lng, pickup.lat, pickup.lng);
      if (distanceKm < 0.3) distanceKm = 0.5;
      zoneId = warung.zone_id || pickup.zone_id;
    }

    const zone = await get('SELECT * FROM zones WHERE id = ?', [zoneId || 1]);
    let priceDetails;
    if (layanan === 'ojek') {
      priceDetails = calculateOjekPrice(distanceKm, zone, driver.custom_tarif_ojek_km);
    } else {
      // Check slot availability for jastip items (FR-SLOT-01)
      for (const it of (items || [])) {
        const cat = await get('SELECT * FROM catalog_items WHERE id = ?', [it.catalog_item_id]);
        if (!cat || (cat.slot_terpakai + (it.jumlah || 1)) > cat.slot_harian) {
          return res.status(400).json({
            success: false,
            message: `Slot untuk item "${cat?.nama_item || 'Item'}" sudah habis untuk hari ini (FR-SLOT-01)`
          });
        }
      }
      priceDetails = calculateJastipPrice(distanceKm, zone, items || [], driver.custom_upah_jastip);
    }

    const orderNumber = `KJ-${layanan.toUpperCase()}-${Date.now().toString().slice(-6)}`;
    const code4 = Math.floor(1000 + Math.random() * 9000).toString();

    // 1. Hold balance from student wallet
    await holdBalance(userId, null, priceDetails.total_harga, `Penahanan saldo order ${orderNumber}`);

    // 2. Insert order with 2-minute countdown (FR-NTF-01, FR-OJK-03)
    const result = await run(`
      INSERT INTO orders (
        order_number, layanan, user_id, driver_id, status,
        pickup_point_id, destination_point_id, warung_point_id,
        jarak_km, tarif_dasar, tarif_jarak, harga_beli, upah_jastip, ongkir, total_harga,
        kode_unik_4_digit, catatan, expired_at
      ) VALUES (?, ?, ?, ?, 'MENUNGGU_DRIVER', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, DATE_ADD(NOW(), INTERVAL 2 MINUTE))
    `, [
      orderNumber, layanan, userId, driverId,
      pickup_point_id, destination_point_id || null, warung_point_id || null,
      distanceKm, priceDetails.tarif_dasar || 0, priceDetails.tarif_jarak || 0,
      priceDetails.harga_beli || 0, priceDetails.upah_jastip || 0, priceDetails.ongkir || 0,
      priceDetails.total_harga, code4, catatan || null
    ]);

    const orderId = result.id;

    // If jastip, insert items
    if (layanan === 'jastip' && items && items.length > 0) {
      for (const it of items) {
        await run(`
          INSERT INTO order_items (order_id, catalog_item_id, nama_item, harga_beli, upah_jastip, jumlah, catatan)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `, [orderId, it.catalog_item_id, it.nama_item, it.harga_beli, it.upah_jastip, it.jumlah || 1, it.catatan || null]);
      }
    }

    // 3. Log Audit Trail
    await logStatusChange({
      orderId,
      statusAsal: 'DRAF',
      statusTujuan: 'MENUNGGU_DRIVER',
      pelakuId: userId,
      pelakuRole: 'mahasiswa',
      alasan: `Pesanan dibuat oleh mahasiswa. Saldo ditahan Rp${priceDetails.total_harga.toLocaleString('id-ID')}`
    });

    const order = await get('SELECT * FROM orders WHERE id = ?', [orderId]);
    res.json({ success: true, order, message: 'Pesanan berhasil dibuat, menunggu konfirmasi driver' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 3. Get Orders list
router.get('/', async (req, res) => {
  try {
    const { userId, driverId, status, role } = req.query;
    let sql = `
      SELECT o.*, 
             u.nama as customer_nama, u.phone as customer_phone, u.avatar as customer_avatar,
             u_drv.nama as driver_nama, u_drv.phone as driver_phone,
             dp.kendaraan as driver_kendaraan, dp.plat_nomor as driver_plat,
             p_pickup.nama as pickup_nama, p_pickup.lat as pickup_lat, p_pickup.lng as pickup_lng,
             p_dest.nama as destination_nama, p_dest.lat as dest_lat, p_dest.lng as dest_lng,
             p_warung.nama as warung_nama, p_warung.lat as warung_lat, p_warung.lng as warung_lng
      FROM orders o
      JOIN users u ON u.id = o.user_id
      JOIN driver_profiles dp ON dp.id = o.driver_id
      JOIN users u_drv ON u_drv.id = dp.user_id
      JOIN points p_pickup ON p_pickup.id = o.pickup_point_id
      LEFT JOIN points p_dest ON p_dest.id = o.destination_point_id
      LEFT JOIN points p_warung ON p_warung.id = o.warung_point_id
      WHERE 1=1
    `;
    const params = [];

    if (userId) {
      sql += ' AND o.user_id = ?';
      params.push(userId);
    }
    if (driverId) {
      sql += ' AND o.driver_id = ?';
      params.push(driverId);
    }
    if (status) {
      sql += ' AND o.status = ?';
      params.push(status);
    }

    sql += ' ORDER BY o.id DESC';
    const orders = await all(sql, params);

    // Mask phone for privacy (FR-AUTH-04)
    const formatted = orders.map(o => {
      const phone = o.customer_phone || '';
      return {
        ...o,
        customer_phone_masked: phone.length > 7 ? phone.slice(0, 4) + '-****-' + phone.slice(-4) : phone
      };
    });

    res.json({ success: true, orders: formatted });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 4. Get Order Detail with full timeline & audit log
router.get('/:id', async (req, res) => {
  try {
    const order = await get(`
      SELECT o.*, 
             u.nama as customer_nama, u.phone as customer_phone, u.avatar as customer_avatar,
             u_drv.nama as driver_nama, u_drv.phone as driver_phone,
             dp.kendaraan as driver_kendaraan, dp.plat_nomor as driver_plat,
             p_pickup.nama as pickup_nama, p_pickup.lat as pickup_lat, p_pickup.lng as pickup_lng,
             p_dest.nama as destination_nama, p_dest.lat as dest_lat, p_dest.lng as dest_lng,
             p_warung.nama as warung_nama, p_warung.lat as warung_lat, p_warung.lng as warung_lng
      FROM orders o
      JOIN users u ON u.id = o.user_id
      JOIN driver_profiles dp ON dp.id = o.driver_id
      JOIN users u_drv ON u_drv.id = dp.user_id
      JOIN points p_pickup ON p_pickup.id = o.pickup_point_id
      LEFT JOIN points p_dest ON p_dest.id = o.destination_point_id
      LEFT JOIN points p_warung ON p_warung.id = o.warung_point_id
      WHERE o.id = ?
    `, [req.params.id]);

    if (!order) return res.status(404).json({ success: false, message: 'Pesanan tidak ditemukan' });

    // Order items
    const items = await all('SELECT * FROM order_items WHERE order_id = ?', [req.params.id]);

    // Audit logs
    const logs = await all(`
      SELECT l.*, u.nama as pelaku_nama 
      FROM order_status_logs l
      LEFT JOIN users u ON u.id = l.pelaku_id
      WHERE l.order_id = ?
      ORDER BY l.id ASC
    `, [req.params.id]);

    // Review if exists
    const review = await get('SELECT * FROM reviews WHERE order_id = ?', [req.params.id]);

    // Dispute if exists
    const dispute = await get('SELECT * FROM disputes WHERE order_id = ?', [req.params.id]);

    res.json({
      success: true,
      order: {
        ...order,
        items,
        logs,
        review,
        dispute
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 5. Driver respond to incoming order (Accept / Reject) (FR-OJK-03, FR-JST-03, FR-SLOT-01)
router.post('/:id/respond', async (req, res) => {
  try {
    const { action, driverId, alasan } = req.body; // action: 'accept' | 'reject'
    const order = await get('SELECT * FROM orders WHERE id = ?', [req.params.id]);

    if (!order) return res.status(404).json({ success: false, message: 'Pesanan tidak ditemukan' });
    if (order.status !== 'MENUNGGU_DRIVER') {
      return res.status(400).json({ success: false, message: `Pesanan sudah dalam status ${order.status}` });
    }

    if (action === 'accept') {
      // Slot deduction for jastip (FR-SLOT-01)
      if (order.layanan === 'jastip') {
        const orderItems = await all('SELECT * FROM order_items WHERE order_id = ?', [order.id]);
        for (const it of orderItems) {
          if (it.catalog_item_id) {
            await run('UPDATE catalog_items SET slot_terpakai = slot_terpakai + ? WHERE id = ?', [it.jumlah, it.catalog_item_id]);
          }
        }
      }

      await run(`
        UPDATE orders 
        SET status = 'DITERIMA', accepted_at = CURRENT_TIMESTAMP 
        WHERE id = ?
      `, [order.id]);

      await logStatusChange({
        orderId: order.id,
        statusAsal: 'MENUNGGU_DRIVER',
        statusTujuan: 'DITERIMA',
        pelakuId: driverId,
        pelakuRole: 'driver',
        alasan: 'Driver menerima pesanan dalam batas waktu 2 menit. Harga terkunci.'
      });

      const updated = await get('SELECT * FROM orders WHERE id = ?', [order.id]);
      return res.json({ success: true, order: updated, message: 'Pesanan diterima' });
    } else {
      // Driver rejects or timed out -> Release held balance to student
      await releaseHoldBalance(order.user_id, order.id, order.total_harga, 'Pesanan ditolak driver / waktu habis');

      await run(`UPDATE orders SET status = 'BATAL' WHERE id = ?`, [order.id]);

      await logStatusChange({
        orderId: order.id,
        statusAsal: 'MENUNGGU_DRIVER',
        statusTujuan: 'BATAL',
        pelakuId: driverId,
        pelakuRole: 'driver',
        alasan: alasan || 'Driver menolak pesanan / melebihi batas waktu respon 2 menit. Saldo dikembalikan penuh.'
      });

      const updated = await get('SELECT * FROM orders WHERE id = ?', [order.id]);
      return res.json({ success: true, order: updated, message: 'Pesanan ditolak, saldo penumpang dikembalikan' });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 6. Student cancel order (FR-CAN-01)
router.post('/:id/cancel', async (req, res) => {
  try {
    const { userId, alasan } = req.body;
    const order = await get('SELECT * FROM orders WHERE id = ?', [req.params.id]);

    if (!order) return res.status(404).json({ success: false, message: 'Pesanan tidak ditemukan' });

    if (order.status !== 'MENUNGGU_DRIVER') {
      return res.status(400).json({
        success: false,
        message: 'Pesanan telah diterima driver. Pembatalan setelah diterima hanya dapat dilakukan melalui menu Sengketa (FR-CAN-02).'
      });
    }

    // Refund full held balance
    await releaseHoldBalance(order.user_id, order.id, order.total_harga, 'Dibatalkan oleh mahasiswa sebelum diterima driver');

    await run(`UPDATE orders SET status = 'BATAL' WHERE id = ?`, [order.id]);

    await logStatusChange({
      orderId: order.id,
      statusAsal: 'MENUNGGU_DRIVER',
      statusTujuan: 'BATAL',
      pelakuId: userId,
      pelakuRole: 'mahasiswa',
      alasan: alasan || 'Dibatalkan oleh mahasiswa sebelum driver menerima pesanan'
    });

    res.json({ success: true, message: 'Pesanan berhasil dibatalkan dan saldo telah dikembalikan penuh' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 7. Driver progress state (FR-OJK-04, FR-OJK-05, FR-OJK-06, FR-JST-04, FR-JST-05)
router.post('/:id/progress', async (req, res) => {
  try {
    const { driverId, targetStatus, kodeInput, fotoBukti } = req.body;
    const order = await get('SELECT * FROM orders WHERE id = ?', [req.params.id]);

    if (!order) return res.status(404).json({ success: false, message: 'Pesanan tidak ditemukan' });

    // Validate state transitions
    if (order.layanan === 'ojek') {
      if (targetStatus === 'DI_TITIK_JEMPUT') {
        if (order.status !== 'DITERIMA') throw new Error('Status saat ini harus DITERIMA');
      } else if (targetStatus === 'DALAM_PERJALANAN') {
        if (order.status !== 'DI_TITIK_JEMPUT') throw new Error('Driver harus berada di titik jemput terlebih dahulu');
        // Check 4-digit code (FR-OJK-05)
        if (!kodeInput || kodeInput.trim() !== order.kode_unik_4_digit.trim()) {
          return res.status(400).json({
            success: false,
            message: 'Kode unik 4-digit yang dimasukkan tidak cocok dengan kode penumpang! (FR-OJK-05)'
          });
        }
      } else if (targetStatus === 'SAMPAI') {
        if (order.status !== 'DALAM_PERJALANAN') throw new Error('Perjalanan belum dimulai');
      }
    } else {
      // Jastip transitions
      if (targetStatus === 'SUDAH_DIBELI') {
        if (order.status !== 'DITERIMA') throw new Error('Status saat ini harus DITERIMA');
        if (fotoBukti) {
          await run('UPDATE orders SET foto_bukti_beli = ? WHERE id = ?', [fotoBukti, order.id]);
        }
      } else if (targetStatus === 'DALAM_PENGANTARAN') {
        if (order.status !== 'SUDAH_DIBELI') throw new Error('Pesanan belum ditandai sudah dibeli');
      } else if (targetStatus === 'SAMPAI') {
        if (order.status !== 'DALAM_PENGANTARAN') throw new Error('Pesanan belum dalam status pengantaran');
      }
    }

    await run('UPDATE orders SET status = ? WHERE id = ?', [targetStatus, order.id]);

    await logStatusChange({
      orderId: order.id,
      statusAsal: order.status,
      statusTujuan: targetStatus,
      pelakuId: driverId,
      pelakuRole: 'driver',
      alasan: `Perubahan status operasional ke ${targetStatus}`
    });

    const updated = await get('SELECT * FROM orders WHERE id = ?', [order.id]);
    res.json({ success: true, order: updated });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// 8. Student confirms receipt -> Completes payment to driver (FR-OJK-06, FR-JST-05, BR-07)
router.post('/:id/confirm-receipt', async (req, res) => {
  try {
    const { userId } = req.body;
    const order = await get('SELECT * FROM orders WHERE id = ?', [req.params.id]);

    if (!order) return res.status(404).json({ success: false, message: 'Pesanan tidak ditemukan' });
    if (order.status !== 'SAMPAI') {
      return res.status(400).json({
        success: false,
        message: 'Konfirmasi terima hanya dapat dilakukan saat status sudah SAMPAI di tujuan'
      });
    }

    // Calculate driver earnings
    // For Ojek: driver gets full fare (or fare minus fee, here 100% per PRD)
    // For Jastip: driver gets upah_jastip + ongkir
    const driverEarnings = order.layanan === 'ojek'
      ? order.total_harga
      : (order.upah_jastip + order.ongkir);

    await completeOrderPayment(
      order.user_id,
      order.driver_id,
      order.id,
      order.layanan,
      order.total_harga,
      driverEarnings
    );

    await run(`
      UPDATE orders 
      SET status = 'SELESAI', completed_at = CURRENT_TIMESTAMP 
      WHERE id = ?
    `, [order.id]);

    await logStatusChange({
      orderId: order.id,
      statusAsal: 'SAMPAI',
      statusTujuan: 'SELESAI',
      pelakuId: userId,
      pelakuRole: 'mahasiswa',
      alasan: `Mahasiswa mengonfirmasi penerimaan. Saldo driver bertambah Rp${driverEarnings.toLocaleString('id-ID')}`
    });

    const updated = await get('SELECT * FROM orders WHERE id = ?', [order.id]);
    res.json({ success: true, order: updated, message: 'Pesanan berhasil diselesaikan!' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 9. Student rates driver (FR-OJK-07, FR-JST-06, FR-DISC-02)
router.post('/:id/rate', async (req, res) => {
  try {
    const { userId, bintang, ulasan } = req.body;
    const order = await get('SELECT * FROM orders WHERE id = ?', [req.params.id]);

    if (!order) return res.status(404).json({ success: false, message: 'Pesanan tidak ditemukan' });
    if (order.status !== 'SELESAI') {
      return res.status(400).json({ success: false, message: 'Penilaian hanya untuk pesanan yang telah SELESAI' });
    }

    const ratingVal = parseInt(bintang, 10);
    if (isNaN(ratingVal) || ratingVal < 1 || ratingVal > 5) {
      return res.status(400).json({ success: false, message: 'Bintang rating harus antara 1 sampai 5' });
    }

    await run(`
      INSERT INTO reviews (order_id, layanan, driver_id, user_id, bintang, ulasan)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [order.id, order.layanan, order.driver_id, userId, ratingVal, ulasan || '']);

    // Recompute separate rating for driver (FR-DISC-02)
    const stats = await get(`
      SELECT AVG(bintang) as avg_rating, COUNT(*) as cnt
      FROM reviews 
      WHERE driver_id = ? AND layanan = ?
    `, [order.driver_id, order.layanan]);

    const newAvg = Math.round((stats.avg_rating || 5.0) * 10) / 10;

    if (order.layanan === 'ojek') {
      await run('UPDATE driver_profiles SET rating_ojek = ?, count_rating_ojek = ? WHERE id = ?', [newAvg, stats.cnt, order.driver_id]);
    } else {
      await run('UPDATE driver_profiles SET rating_jastip = ?, count_rating_jastip = ? WHERE id = ?', [newAvg, stats.cnt, order.driver_id]);
    }

    res.json({ success: true, message: 'Terima kasih atas ulasan Anda!' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;

