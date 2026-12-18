const express = require('express');
const router = express.Router();
const { get, all, run } = require('../config/db');

// List verified active drivers (PRD FR-DISC-01, FR-DISC-02, FR-DISC-03, FR-DRV-06)
router.get('/', async (req, res) => {
  try {
    const { layanan } = req.query; // 'ojek' or 'jastip'
    let sql = `
      SELECT 
        dp.*,
        u.nama,
        u.email,
        u.phone,
        u.avatar,
        (
          SELECT COUNT(*) 
          FROM orders o 
          WHERE o.driver_id = dp.id 
            AND o.status IN ('DITERIMA', 'DI_TITIK_JEMPUT', 'DALAM_PERJALANAN', 'SUDAH_DIBELI', 'DALAM_PENGANTARAN')
        ) as active_orders_count
      FROM driver_profiles dp
      JOIN users u ON u.id = dp.user_id
      WHERE dp.status_verifikasi = 'approved'
        AND dp.status_online = 1
    `;
    const params = [];

    if (layanan === 'ojek') {
      sql += ' AND dp.ojek_aktif = 1';
    } else if (layanan === 'jastip') {
      sql += ' AND dp.jastip_aktif = 1';
    }

    sql += ' ORDER BY dp.rating_ojek DESC, dp.rating_jastip DESC';

    const drivers = await all(sql, params);

    // Compute remaining capacity for each driver (FR-CAP-01, FR-DISC-03)
    const formatted = drivers.map(d => {
      const remainingOjek = d.active_orders_count > 0 ? 0 : 1;
      const remainingJastip = Math.max(0, d.kapasitas_maks_jastip - d.active_orders_count);

      let capacityStatus = 'Tersedia';
      if (d.active_orders_count >= d.kapasitas_maks_jastip) {
        capacityStatus = 'Sibuk';
      } else if (d.active_orders_count >= d.kapasitas_maks_jastip - 2) {
        capacityStatus = 'Hampir penuh';
      }

      return {
        ...d,
        sisa_kapasitas_ojek: remainingOjek,
        sisa_kapasitas_jastip: remainingJastip,
        kapasitas_badge: capacityStatus
      };
    });

    res.json({ success: true, drivers: formatted });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get driver detail & catalog
router.get('/:id', async (req, res) => {
  try {
    const driver = await get(`
      SELECT dp.*, u.nama, u.email, u.phone, u.avatar
      FROM driver_profiles dp
      JOIN users u ON u.id = dp.user_id
      WHERE dp.id = ?
    `, [req.params.id]);

    if (!driver) {
      return res.status(404).json({ success: false, message: 'Driver tidak ditemukan' });
    }

    // Mask phone number for student view (FR-AUTH-04)
    const phone = driver.phone || '';
    driver.masked_phone = phone.length > 7
      ? phone.slice(0, 4) + '-****-' + phone.slice(-4)
      : phone;

    // Get catalog
    const catalog = await all(`
      SELECT c.*, p.nama as warung_nama, p.lat as warung_lat, p.lng as warung_lng
      FROM catalog_items c
      JOIN points p ON p.id = c.warung_point_id
      WHERE c.driver_id = ? AND c.tersedia = 1
      ORDER BY c.id ASC
    `, [req.params.id]);

    // Get reviews
    const reviews = await all(`
      SELECT r.*, u.nama as reviewer_nama, u.avatar as reviewer_avatar
      FROM reviews r
      JOIN users u ON u.id = r.user_id
      WHERE r.driver_id = ?
      ORDER BY r.created_at DESC
      LIMIT 10
    `, [req.params.id]);

    res.json({ success: true, driver, catalog, reviews });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Admin get all driver applications (pending, approved, rejected)
router.get('/admin/applications', async (req, res) => {
  try {
    const applications = await all(`
      SELECT 
        dp.*,
        u.nama,
        u.email,
        u.phone,
        u.nim,
        u.fakultas,
        u.avatar as user_avatar
      FROM driver_profiles dp
      JOIN users u ON u.id = dp.user_id
      ORDER BY 
        CASE WHEN dp.status_verifikasi = 'pending' THEN 0 ELSE 1 END,
        dp.id DESC
    `);
    res.json({ success: true, applications });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Driver registration (FR-DRV-01) - allows resubmission if previously rejected
router.post('/register', async (req, res) => {
  try {
    const { userId, plat_nomor, kendaraan, ktm_url, sim_url, stnk_url, foto_url, area_layanan } = req.body;
    
    if (!userId || !plat_nomor || !kendaraan) {
      return res.status(400).json({ success: false, message: 'Data pendaftaran belum lengkap' });
    }

    const existing = await get('SELECT * FROM driver_profiles WHERE user_id = ?', [userId]);
    if (existing) {
      if (existing.status_verifikasi === 'approved') {
        return res.status(400).json({ success: false, message: 'Akun Anda sudah terverifikasi sebagai driver aktif' });
      }
      // Re-apply: update documents and reset status to pending
      await run(`
        UPDATE driver_profiles 
        SET plat_nomor = ?, kendaraan = ?, ktm_url = ?, sim_url = ?, stnk_url = ?, foto_url = ?, 
            area_layanan = ?, status_verifikasi = 'pending', alasan_verifikasi = NULL
        WHERE id = ?
      `, [
        plat_nomor, kendaraan,
        ktm_url || existing.ktm_url || 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=400',
        sim_url || existing.sim_url || 'https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?w=400',
        stnk_url || existing.stnk_url || 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=400',
        foto_url || existing.foto_url || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400',
        area_layanan || 'Seluruh Kampus',
        existing.id
      ]);

      const profile = await get('SELECT * FROM driver_profiles WHERE id = ?', [existing.id]);
      return res.json({ success: true, profile, message: 'Pendaftaran ulang berhasil dikirim, menunggu verifikasi Admin' });
    }

    const result = await run(`
      INSERT INTO driver_profiles (user_id, plat_nomor, kendaraan, ktm_url, sim_url, stnk_url, foto_url, area_layanan, status_verifikasi)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending')
    `, [
      userId, plat_nomor, kendaraan,
      ktm_url || 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=400',
      sim_url || 'https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?w=400',
      stnk_url || 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=400',
      foto_url || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400',
      area_layanan || 'Seluruh Kampus'
    ]);

    const profile = await get('SELECT * FROM driver_profiles WHERE id = ?', [result.id]);
    res.json({ success: true, profile, message: 'Pendaftaran driver berhasil dikirim! Menunggu verifikasi Admin Biro Kampus.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Admin verify driver (FR-DRV-02) - ACC / Reject
router.post('/:id/verify', async (req, res) => {
  try {
    const { status, alasan } = req.body; // status: 'approved' | 'rejected'
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Status tidak valid' });
    }

    const defaultAlasan = status === 'approved' 
      ? 'Dokumen KTM, SIM C, dan STNK telah diverifikasi valid oleh Admin Biro' 
      : (alasan || 'Dokumen belum memenuhi syarat');

    await run('UPDATE driver_profiles SET status_verifikasi = ?, alasan_verifikasi = ?, ojek_aktif = ?, jastip_aktif = ?, status_online = ? WHERE id = ?', [
      status, defaultAlasan, status === 'approved' ? 1 : 0, status === 'approved' ? 1 : 0, status === 'approved' ? 1 : 0, req.params.id
    ]);

    // If approved, update user's role to 'driver'
    const profile = await get('SELECT * FROM driver_profiles WHERE id = ?', [req.params.id]);
    if (profile && status === 'approved') {
      await run("UPDATE users SET role = 'driver' WHERE id = ?", [profile.user_id]);
    }

    res.json({ success: true, driver: profile, message: `Driver berhasil di-${status === 'approved' ? 'ACC / Disetujui' : 'Tolak'}` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Toggle service switches (ojek_aktif, jastip_aktif, status_online) (FR-DRV-03)
router.patch('/:id/toggle', async (req, res) => {
  try {
    const { ojek_aktif, jastip_aktif, status_online, custom_tarif_ojek_km, custom_upah_jastip } = req.body;
    const updates = [];
    const params = [];

    if (ojek_aktif !== undefined) {
      updates.push('ojek_aktif = ?');
      params.push(ojek_aktif ? 1 : 0);
    }
    if (jastip_aktif !== undefined) {
      updates.push('jastip_aktif = ?');
      params.push(jastip_aktif ? 1 : 0);
    }
    if (status_online !== undefined) {
      updates.push('status_online = ?');
      params.push(status_online ? 1 : 0);
    }
    if (custom_tarif_ojek_km !== undefined) {
      updates.push('custom_tarif_ojek_km = ?');
      params.push(custom_tarif_ojek_km);
    }
    if (custom_upah_jastip !== undefined) {
      updates.push('custom_upah_jastip = ?');
      params.push(custom_upah_jastip);
    }

    if (updates.length === 0) {
      return res.status(400).json({ success: false, message: 'Tidak ada data untuk diubah' });
    }

    params.push(req.params.id);
    await run(`UPDATE driver_profiles SET ${updates.join(', ')} WHERE id = ?`, params);

    const driver = await get('SELECT * FROM driver_profiles WHERE id = ?', [req.params.id]);
    res.json({ success: true, driver });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Driver catalog management (FR-DRV-04)
router.get('/:id/catalog', async (req, res) => {
  try {
    const items = await all(`
      SELECT c.*, p.nama as warung_nama
      FROM catalog_items c
      JOIN points p ON p.id = c.warung_point_id
      WHERE c.driver_id = ?
      ORDER BY c.id DESC
    `, [req.params.id]);
    res.json({ success: true, items });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/:id/catalog', async (req, res) => {
  try {
    const { warung_point_id, nama_item, kategori, deskripsi, harga_beli, upah_jastip, slot_harian, foto_url } = req.body;
    
    // Check zone minimum upah (FR-DRV-05)
    const warung = await get('SELECT zone_id FROM points WHERE id = ?', [warung_point_id]);
    if (!warung) return res.status(400).json({ success: false, message: 'Warung tidak valid' });

    const zone = await get('SELECT upah_min_jastip FROM zones WHERE id = ?', [warung.zone_id]);
    if (upah_jastip < (zone?.upah_min_jastip || 3000)) {
      return res.status(400).json({
        success: false,
        message: `Upah jastip tidak boleh di bawah batas minimum zona (Rp${(zone?.upah_min_jastip || 3000).toLocaleString('id-ID')})`
      });
    }

    const result = await run(`
      INSERT INTO catalog_items (driver_id, warung_point_id, nama_item, kategori, deskripsi, harga_beli, upah_jastip, slot_harian, foto_url)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [req.params.id, warung_point_id, nama_item, kategori || 'Makanan', deskripsi || '', harga_beli, upah_jastip, slot_harian || 10, foto_url || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400']);

    const item = await get('SELECT * FROM catalog_items WHERE id = ?', [result.id]);
    res.json({ success: true, item });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Incoming orders for driver dashboard (FR-NTF-01)
router.get('/:id/incoming', async (req, res) => {
  try {
    // Check if any order is waiting for driver response
    const orders = await all(`
      SELECT o.*, u.nama as customer_nama, u.phone as customer_phone,
             p_pickup.nama as pickup_nama, p_dest.nama as destination_nama, p_warung.nama as warung_nama
      FROM orders o
      JOIN users u ON u.id = o.user_id
      JOIN points p_pickup ON p_pickup.id = o.pickup_point_id
      LEFT JOIN points p_dest ON p_dest.id = o.destination_point_id
      LEFT JOIN points p_warung ON p_warung.id = o.warung_point_id
      WHERE o.driver_id = ? AND o.status = 'MENUNGGU_DRIVER'
      ORDER BY o.created_at DESC
    `, [req.params.id]);

    // Active in-progress orders
    const active = await all(`
      SELECT o.*, u.nama as customer_nama, u.phone as customer_phone,
             p_pickup.nama as pickup_nama, p_dest.nama as destination_nama, p_warung.nama as warung_nama
      FROM orders o
      JOIN users u ON u.id = o.user_id
      JOIN points p_pickup ON p_pickup.id = o.pickup_point_id
      LEFT JOIN points p_dest ON p_dest.id = o.destination_point_id
      LEFT JOIN points p_warung ON p_warung.id = o.warung_point_id
      WHERE o.driver_id = ? AND o.status IN ('DITERIMA', 'DI_TITIK_JEMPUT', 'DALAM_PERJALANAN', 'SUDAH_DIBELI', 'DALAM_PENGANTARAN', 'SAMPAI')
      ORDER BY o.created_at DESC
    `, [req.params.id]);

    res.json({ success: true, incoming: orders, active });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;

