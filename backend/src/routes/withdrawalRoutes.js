const express = require('express');
const router = express.Router();
const { get, all, run } = require('../config/db');

// Driver requests withdrawal (FR-WDR-01)
router.post('/', async (req, res) => {
  try {
    const { driverId, userId, nominal, bankNama, nomorRekening, namaRekening } = req.body;
    
    if (!nominal || nominal < 10000) {
      return res.status(400).json({ success: false, message: 'Nominal penarikan minimal Rp10.000' });
    }

    const user = await get('SELECT saldo FROM users WHERE id = ?', [userId]);
    if (!user || user.saldo < nominal) {
      return res.status(400).json({
        success: false,
        message: `Saldo Anda tidak mencukupi (Tersedia: Rp${Math.floor(user?.saldo || 0).toLocaleString('id-ID')})`
      });
    }

    // Deduct driver balance and record withdrawal request
    const newSaldo = user.saldo - nominal;
    await run('UPDATE users SET saldo = ? WHERE id = ?', [newSaldo, userId]);

    const result = await run(`
      INSERT INTO withdrawals (driver_id, user_id, nominal, bank_nama, nomor_rekening, nama_rekening, status)
      VALUES (?, ?, ?, ?, ?, ?, 'PENDING')
    `, [driverId, userId, nominal, bankNama, nomorRekening, namaRekening]);

    await run(`
      INSERT INTO wallet_transactions (user_id, order_id, tipe, nominal, saldo_sebelum, saldo_sesudah, keterangan)
      VALUES (?, NULL, 'PENARIKAN', ?, ?, ?, ?)
    `, [userId, nominal, user.saldo, newSaldo, `Pengajuan penarikan dana ke ${bankNama} ${nomorRekening}`]);

    const withdrawal = await get('SELECT * FROM withdrawals WHERE id = ?', [result.id]);
    res.json({ success: true, withdrawal, message: 'Permintaan penarikan berhasil diajukan, menunggu persetujuan Admin' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// List withdrawals
router.get('/', async (req, res) => {
  try {
    const { driverId, status } = req.query;
    let sql = `
      SELECT w.*, u.nama as driver_nama, u.email as driver_email, u.phone as driver_phone
      FROM withdrawals w
      JOIN users u ON u.id = w.user_id
      WHERE 1=1
    `;
    const params = [];
    if (driverId) {
      sql += ' AND w.driver_id = ?';
      params.push(driverId);
    }
    if (status) {
      sql += ' AND w.status = ?';
      params.push(status);
    }
    sql += ' ORDER BY w.id DESC';

    const withdrawals = await all(sql, params);
    res.json({ success: true, withdrawals });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Admin approve or reject withdrawal (FR-WDR-02)
router.post('/:id/process', async (req, res) => {
  try {
    const { adminId, status, alasanAdmin } = req.body; // 'APPROVED' | 'REJECTED'
    
    if (!['APPROVED', 'REJECTED'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Status tidak valid' });
    }
    if (status === 'REJECTED' && !alasanAdmin) {
      return res.status(400).json({ success: false, message: 'Penolakan wajib menyertakan alasan (FR-WDR-02)' });
    }

    const withdrawal = await get('SELECT * FROM withdrawals WHERE id = ?', [req.params.id]);
    if (!withdrawal) return res.status(404).json({ success: false, message: 'Data penarikan tidak ditemukan' });
    if (withdrawal.status !== 'PENDING') {
      return res.status(400).json({ success: false, message: `Permintaan sudah berstatus ${withdrawal.status}` });
    }

    if (status === 'REJECTED') {
      // Refund balance back to driver
      const user = await get('SELECT saldo FROM users WHERE id = ?', [withdrawal.user_id]);
      const newSaldo = user.saldo + withdrawal.nominal;
      await run('UPDATE users SET saldo = ? WHERE id = ?', [newSaldo, withdrawal.user_id]);
      await run(`
        INSERT INTO wallet_transactions (user_id, order_id, tipe, nominal, saldo_sebelum, saldo_sesudah, keterangan)
        VALUES (?, NULL, 'REFUND', ?, ?, ?, ?)
      `, [withdrawal.user_id, withdrawal.nominal, user.saldo, newSaldo, `Pengembalian dana penarikan ditolak: ${alasanAdmin}`]);
    }

    await run(`
      UPDATE withdrawals
      SET status = ?, alasan_admin = ?, processed_by = ?, processed_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [status, alasanAdmin || 'Penarikan disetujui dan ditransfer', adminId, req.params.id]);

    res.json({ success: true, message: `Penarikan berhasil ${status === 'APPROVED' ? 'disetujui' : 'ditolak'}` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;

