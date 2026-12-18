const express = require('express');
const router = express.Router();
const { all } = require('../config/db');

// Tamper-proof, Append-only Audit Trail viewer (FR-AUD-01, FR-AUD-02)
router.get('/', async (req, res) => {
  try {
    const { orderId } = req.query;
    let sql = `
      SELECT 
        l.id,
        l.order_id,
        o.order_number,
        o.layanan,
        l.status_asal,
        l.status_tujuan,
        l.pelaku_id,
        l.pelaku_role,
        l.alasan,
        l.data_tambahan,
        l.created_at,
        u.nama as pelaku_nama
      FROM order_status_logs l
      JOIN orders o ON o.id = l.order_id
      LEFT JOIN users u ON u.id = l.pelaku_id
    `;
    const params = [];
    if (orderId) {
      sql += ' WHERE l.order_id = ?';
      params.push(orderId);
    }
    sql += ' ORDER BY l.id DESC LIMIT 100';

    const logs = await all(sql, params);
    res.json({ success: true, logs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;

