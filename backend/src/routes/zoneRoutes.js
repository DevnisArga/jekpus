const express = require('express');
const router = express.Router();
const { get, all, run } = require('../config/db');
const { getDistanceFromLatLonInKm, isPointInZone } = require('../services/geoService');

// Get all zones
router.get('/zones', async (req, res) => {
  try {
    const zones = await all('SELECT * FROM zones ORDER BY id ASC');
    res.json({ success: true, zones });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Admin create / edit zone (FR-ZONE-01)
router.post('/zones', async (req, res) => {
  try {
    const { kode, nama, deskripsi, tarif_dasar, tarif_per_km, tarif_min_ojek, upah_min_jastip, jarak_maks_km, center_lat, center_lng, radius_km } = req.body;
    
    const result = await run(`
      INSERT INTO zones (kode, nama, deskripsi, tarif_dasar, tarif_per_km, tarif_min_ojek, upah_min_jastip, jarak_maks_km, center_lat, center_lng, radius_km)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [kode, nama, deskripsi, tarif_dasar, tarif_per_km, tarif_min_ojek, upah_min_jastip, jarak_maks_km, center_lat, center_lng, radius_km || 2.5]);

    const created = await get('SELECT * FROM zones WHERE id = ?', [result.id]);
    res.json({ success: true, zone: created });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Get points (jemput_tujuan or warung_sumber)
router.get('/points', async (req, res) => {
  try {
    const { tipe, zoneId } = req.query;
    let sql = `
      SELECT p.*, z.nama as zone_nama, z.tarif_dasar, z.tarif_per_km
      FROM points p
      LEFT JOIN zones z ON z.id = p.zone_id
      WHERE p.terverifikasi = 1
    `;
    const params = [];

    if (tipe) {
      sql += ' AND p.tipe = ?';
      params.push(tipe);
    }
    if (zoneId) {
      sql += ' AND p.zone_id = ?';
      params.push(zoneId);
    }

    sql += ' ORDER BY p.id ASC';
    const points = await all(sql, params);
    res.json({ success: true, points });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Create point (Mahasiswa marking personal point or Admin verified point) (FR-ZONE-02, FR-ZONE-03, FR-ZONE-04)
router.post('/points', async (req, res) => {
  try {
    const { nama, tipe, lat, lng, deskripsi, zone_id, userId, terverifikasi } = req.body;

    if (!nama || !lat || !lng) {
      return res.status(400).json({ success: false, message: 'Nama dan koordinat titik harus diisi' });
    }

    // Check service area boundary
    const zones = await all('SELECT * FROM zones');
    let matchedZone = null;
    let minDistance = 9999;

    for (const z of zones) {
      const dist = getDistanceFromLatLonInKm(lat, lng, z.center_lat, z.center_lng);
      if (dist <= z.radius_km && dist < minDistance) {
        matchedZone = z;
        minDistance = dist;
      }
    }

    if (!matchedZone) {
      return res.status(400).json({
        success: false,
        message: 'Titik berada di luar area layanan kampus (BR-01). Silakan pilih titik di dalam zona kampus.'
      });
    }

    const assignedZoneId = zone_id || matchedZone.id;
    const isVerified = terverifikasi !== undefined ? terverifikasi : (userId ? 0 : 1);

    const result = await run(`
      INSERT INTO points (zone_id, nama, tipe, lat, lng, deskripsi, terverifikasi, created_by_user_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [assignedZoneId, nama, tipe || 'jemput_tujuan', lat, lng, deskripsi || null, isVerified, userId || null]);

    const created = await get('SELECT * FROM points WHERE id = ?', [result.id]);

    // If student marked as personal spot, update user's titik_pribadi_id
    if (userId) {
      await run('UPDATE users SET titik_pribadi_id = ? WHERE id = ?', [created.id, userId]);
    }

    res.json({ success: true, point: created });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;

