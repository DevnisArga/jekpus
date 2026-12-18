const express = require('express');
const router = express.Router();
const { get, all } = require('../config/db');

// PRD Section 10 - Analytical & Management Reports

// 1. Driver Ranking (Peringkat driver tercepat & rating terbaik)
router.get('/driver-ranking', async (req, res) => {
  try {
    const data = await all(`
      SELECT 
        dp.id as driver_id,
        u.nama,
        u.avatar,
        dp.kendaraan,
        dp.plat_nomor,
        dp.rating_ojek,
        dp.rating_jastip,
        dp.catatan_gagal_antar,
        COUNT(CASE WHEN o.status = 'SELESAI' THEN 1 END) as total_selesai,
        COUNT(CASE WHEN o.status = 'BATAL' THEN 1 END) as total_batal,
        ROUND(AVG(CASE WHEN o.status = 'SELESAI' THEN TIMESTAMPDIFF(MINUTE, o.created_at, o.completed_at) END), 1) as avg_durasi_menit
      FROM driver_profiles dp
      JOIN users u ON u.id = dp.user_id
      LEFT JOIN orders o ON o.driver_id = dp.id
      WHERE dp.status_verifikasi = 'approved'
      GROUP BY dp.id, u.nama, u.avatar, dp.kendaraan, dp.plat_nomor, dp.rating_ojek, dp.rating_jastip, dp.catatan_gagal_antar
      ORDER BY (dp.rating_ojek + dp.rating_jastip) / 2 DESC, total_selesai DESC
    `);
    res.json({ success: true, report: data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 2. Hourly Ojek Trend (Tren pesanan ojek per jam ramai)
router.get('/hourly-trend', async (req, res) => {
  try {
    const data = await all(`
      SELECT 
        DATE_FORMAT(created_at, '%H') as jam,
        layanan,
        COUNT(*) as total_pesanan,
        SUM(CASE WHEN status = 'SELESAI' THEN total_harga ELSE 0 END) as total_nilai
      FROM orders
      GROUP BY jam, layanan
      ORDER BY jam ASC
    `);
    res.json({ success: true, report: data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 3. Jastip Popular Items (Item jastip paling sering dititip)
router.get('/popular-jastip', async (req, res) => {
  try {
    const data = await all(`
      SELECT 
        oi.nama_item,
        SUM(oi.jumlah) as total_terjual,
        SUM(oi.harga_beli * oi.jumlah) as total_nominal_beli,
        SUM(oi.upah_jastip * oi.jumlah) as total_upah,
        p.nama as warung_nama
      FROM order_items oi
      JOIN orders o ON o.id = oi.order_id
      LEFT JOIN points p ON p.id = o.warung_point_id
      WHERE o.status = 'SELESAI'
      GROUP BY oi.nama_item, p.nama
      ORDER BY total_terjual DESC
    `);
    res.json({ success: true, report: data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 4. Zone Demand Breakdown (Rekap per zona terbanyak dilayani)
router.get('/zone-recap', async (req, res) => {
  try {
    const data = await all(`
      SELECT 
        z.id as zone_id,
        z.kode,
        z.nama as zone_nama,
        COUNT(o.id) as total_pesanan,
        COUNT(CASE WHEN o.layanan = 'ojek' THEN 1 END) as pesanan_ojek,
        COUNT(CASE WHEN o.layanan = 'jastip' THEN 1 END) as pesanan_jastip,
        SUM(CASE WHEN o.status = 'SELESAI' THEN o.total_harga ELSE 0 END) as total_omzet
      FROM zones z
      LEFT JOIN points p ON p.zone_id = z.id
      LEFT JOIN orders o ON (o.pickup_point_id = p.id OR o.destination_point_id = p.id OR o.warung_point_id = p.id)
      GROUP BY z.id, z.kode, z.nama
      ORDER BY total_pesanan DESC
    `);
    res.json({ success: true, report: data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 5. Driver Revenue by Service (Rekap pendapatan per layanan ojek vs jastip)
router.get('/revenue-by-service', async (req, res) => {
  try {
    const { driverId } = req.query;
    let sql = `
      SELECT 
        o.layanan,
        COUNT(*) as total_transaksi,
        SUM(CASE WHEN o.layanan = 'ojek' THEN o.total_harga ELSE (o.upah_jastip + o.ongkir) END) as total_pendapatan_driver,
        SUM(o.total_harga) as total_volume_transaksi
      FROM orders o
      WHERE o.status = 'SELESAI'
    `;
    const params = [];
    if (driverId) {
      sql += ' AND o.driver_id = ?';
      params.push(driverId);
    }
    sql += ' GROUP BY o.layanan';

    const data = await all(sql, params);
    res.json({ success: true, report: data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 6. Cancellation Analytics (Analitik pembatalan & alasan)
router.get('/cancellation-analytics', async (req, res) => {
  try {
    const data = await all(`
      SELECT 
        o.id,
        o.order_number,
        o.layanan,
        o.total_harga,
        u.nama as customer_nama,
        u_drv.nama as driver_nama,
        l.pelaku_role as pembatal_role,
        l.alasan as alasan_pembatalan,
        l.created_at as cancelled_at
      FROM orders o
      JOIN order_status_logs l ON l.order_id = o.id AND l.status_tujuan = 'BATAL'
      JOIN users u ON u.id = o.user_id
      JOIN driver_profiles dp ON dp.id = o.driver_id
      JOIN users u_drv ON u_drv.id = dp.user_id
      ORDER BY l.created_at DESC
    `);
    res.json({ success: true, report: data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;

