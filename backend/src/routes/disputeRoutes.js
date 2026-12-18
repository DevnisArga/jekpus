const express = require('express');
const router = express.Router();
const { get, all, run } = require('../config/db');
const { logStatusChange } = require('../services/auditService');
const { releaseHoldBalance } = require('../services/walletService');

// File dispute (FR-DSP-01)
router.post('/', async (req, res) => {
  try {
    const { orderId, pelaporId, alasan, buktiUrl } = req.body;
    const order = await get('SELECT * FROM orders WHERE id = ?', [orderId]);

    if (!order) return res.status(404).json({ success: false, message: 'Pesanan tidak ditemukan' });
    if (order.status === 'SELESAI') {
      return res.status(400).json({ success: false, message: 'Pesanan yang telah selesai tidak dapat disengketakan' });
    }

    // Freeze order into SENGKETA
    await run(`UPDATE orders SET status = 'SENGKETA' WHERE id = ?`, [orderId]);

    const result = await run(`
      INSERT INTO disputes (order_id, pelapor_id, alasan, bukti_url, status)
      VALUES (?, ?, ?, ?, 'MENUNGGU_KEPUTUSAN')
    `, [orderId, pelaporId, alasan, buktiUrl || null]);

    await logStatusChange({
      orderId,
      statusAsal: order.status,
      statusTujuan: 'SENGKETA',
      pelakuId: pelaporId,
      pelakuRole: 'mahasiswa',
      alasan: `Mahasiswa mengajukan sengketa: ${alasan}. Pesanan dibekukan sampai keputusan Admin.`
    });

    const dispute = await get('SELECT * FROM disputes WHERE id = ?', [result.id]);
    res.json({ success: true, dispute, message: 'Sengketa berhasil diajukan dan pesanan dibekukan untuk peninjauan Admin.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// List disputes (for Admin & Mahasiswa)
router.get('/', async (req, res) => {
  try {
    const { userId } = req.query;
    let sql = `
      SELECT d.*, o.order_number, o.layanan, o.total_harga, o.jarak_km,
             u.nama as pelapor_nama, u.email as pelapor_email, u.phone as pelapor_phone,
             u_drv.nama as driver_nama, u_drv.phone as driver_phone,
             p_pickup.nama as pickup_nama, p_dest.nama as destination_nama,
             p_warung.nama as warung_nama, o.foto_bukti_beli, o.kode_unik_4_digit
      FROM disputes d
      JOIN orders o ON o.id = d.order_id
      JOIN users u ON u.id = d.pelapor_id
      JOIN driver_profiles dp ON dp.id = o.driver_id
      JOIN users u_drv ON u_drv.id = dp.user_id
      JOIN points p_pickup ON p_pickup.id = o.pickup_point_id
      LEFT JOIN points p_dest ON p_dest.id = o.destination_point_id
      LEFT JOIN points p_warung ON p_warung.id = o.warung_point_id
    `;
    const params = [];
    if (userId) {
      sql += ' WHERE d.pelapor_id = ?';
      params.push(userId);
    }
    sql += ' ORDER BY d.id DESC';

    const disputes = await all(sql, params);
    res.json({ success: true, disputes });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Admin resolve dispute (FR-DSP-02, FR-DSP-03)
router.post('/:id/resolve', async (req, res) => {
  try {
    const { adminId, keputusan, alasanAdmin, nominalRefund } = req.body;
    // keputusan: 'REFUND_PENUH' | 'REFUND_SEBAGIAN' | 'DITERUSKAN' | 'DITOLAK'

    const dispute = await get('SELECT * FROM disputes WHERE id = ?', [req.params.id]);
    if (!dispute) return res.status(404).json({ success: false, message: 'Data sengketa tidak ditemukan' });

    const order = await get('SELECT * FROM orders WHERE id = ?', [dispute.order_id]);
    if (!order) return res.status(404).json({ success: false, message: 'Pesanan tidak ditemukan' });

    let finalRefund = 0;
    if (keputusan === 'REFUND_PENUH') {
      finalRefund = order.total_harga;
      await releaseHoldBalance(order.user_id, order.id, finalRefund, `Refund Penuh Sengketa #${dispute.id}: ${alasanAdmin}`);
    } else if (keputusan === 'REFUND_SEBAGIAN') {
      finalRefund = nominalRefund || Math.round(order.total_harga / 2);
      await releaseHoldBalance(order.user_id, order.id, finalRefund, `Refund Sebagian Sengketa #${dispute.id}: ${alasanAdmin}`);
      // Remaining goes to driver if any
      const driverPart = Math.max(0, order.total_harga - finalRefund);
      if (driverPart > 0) {
        // Driver gets remaining
        const dp = await get('SELECT user_id FROM driver_profiles WHERE id = ?', [order.driver_id]);
        if (dp) {
          const drvUser = await get('SELECT saldo FROM users WHERE id = ?', [dp.user_id]);
          await run('UPDATE users SET saldo = ? WHERE id = ?', [drvUser.saldo + driverPart, dp.user_id]);
          await run(`
            INSERT INTO wallet_transactions (user_id, order_id, tipe, nominal, saldo_sebelum, saldo_sesudah, keterangan)
            VALUES (?, ?, 'PENDAPATAN', ?, ?, ?, ?)
          `, [dp.user_id, order.id, driverPart, drvUser.saldo, drvUser.saldo + driverPart, `Penyelesaian sengketa sebagian #${dispute.id}`]);
        }
      }
      // Release held balance in student user
      const user = await get('SELECT saldo_ditahan FROM users WHERE id = ?', [order.user_id]);
      if (user) {
        await run('UPDATE users SET saldo_ditahan = ? WHERE id = ?', [Math.max(0, user.saldo_ditahan - (order.total_harga - finalRefund)), order.user_id]);
      }
    } else if (keputusan === 'DITERUSKAN') {
      // Driver gets earnings, student pays full
      const driverEarnings = order.layanan === 'ojek' ? order.total_harga : (order.upah_jastip + order.ongkir);
      const dp = await get('SELECT user_id FROM driver_profiles WHERE id = ?', [order.driver_id]);
      if (dp) {
        const drvUser = await get('SELECT saldo FROM users WHERE id = ?', [dp.user_id]);
        await run('UPDATE users SET saldo = ? WHERE id = ?', [drvUser.saldo + driverEarnings, dp.user_id]);
      }
      const user = await get('SELECT saldo_ditahan FROM users WHERE id = ?', [order.user_id]);
      if (user) {
        await run('UPDATE users SET saldo_ditahan = ? WHERE id = ?', [Math.max(0, user.saldo_ditahan - order.total_harga), order.user_id]);
      }
    }

    // Update dispute record permanently (FR-DSP-03)
    await run(`
      UPDATE disputes
      SET status = ?, nominal_refund = ?, keputusan_admin = ?, alasan_admin = ?, diputuskan_oleh = ?, diputuskan_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [keputusan, finalRefund, keputusan, alasanAdmin, adminId, dispute.id]);

    // Update order status
    const newOrderStatus = keputusan === 'REFUND_PENUH' ? 'BATAL' : 'SELESAI';
    await run('UPDATE orders SET status = ? WHERE id = ?', [newOrderStatus, order.id]);

    await logStatusChange({
      orderId: order.id,
      statusAsal: 'SENGKETA',
      statusTujuan: newOrderStatus,
      pelakuId: adminId,
      pelakuRole: 'admin',
      alasan: `Keputusan Sengketa oleh Admin: ${keputusan}. Alasan: ${alasanAdmin}. Nominal refund: Rp${finalRefund.toLocaleString('id-ID')}`
    });

    res.json({ success: true, message: `Sengketa berhasil diselesaikan dengan keputusan ${keputusan}` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;

