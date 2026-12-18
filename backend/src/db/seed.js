const fs = require('fs');
const path = require('path');
const { db, exec, run, get } = require('../config/db');

async function seed() {
  console.log('Seeding database...');
  const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf-8');
  await exec(schemaSql);

  // Check if data already exists
  const existingUsers = await get('SELECT COUNT(*) as count FROM users');
  if (existingUsers && existingUsers.count > 0) {
    console.log('Database already contains data, skipping seed.');
    return;
  }

  // 1. Zones
  await run(`
    INSERT INTO zones (id, kode, nama, deskripsi, tarif_dasar, tarif_per_km, tarif_min_ojek, upah_min_jastip, jarak_maks_km, center_lat, center_lng, radius_km)
    VALUES 
    (1, 'ZONA-A', 'Zona Kampus Pusat & GKU', 'Area perkuliahan utama, Rektorat, Perpustakaan, dan Labtek', 3000, 2000, 5000, 3000, 3.5, -6.8915, 107.6106, 2.0),
    (2, 'ZONA-B', 'Zona Asrama & Olahraga', 'Kawasan asrama mahasiswa, sarana olahraga, dan fasilitas hunian', 3500, 2200, 5500, 3000, 4.0, -6.8945, 107.6145, 2.5),
    (3, 'ZONA-C', 'Zona Kuliner & Gerbang Selatan', 'Kantin pusat, pusat jajanan, kos-kosan sekitar, dan akses gerbang', 3000, 2000, 5000, 3000, 3.5, -6.8890, 107.6080, 2.0)
  `);

  // 2. Points
  await run(`
    INSERT INTO points (id, zone_id, nama, tipe, lat, lng, deskripsi, terverifikasi)
    VALUES
    (1, 1, 'Gerbang Utama Depan', 'jemput_tujuan', -6.8910, 107.6100, 'Drop zone dekat pos satpam gerbang depan', 1),
    (2, 1, 'Gedung Kuliah Bersama (GKU) Barat', 'jemput_tujuan', -6.8920, 107.6110, 'Lobi lantai 1 dekat ATM center', 1),
    (3, 1, 'Perpustakaan Pusat', 'jemput_tujuan', -6.8915, 107.6118, 'Plaza depan tangga perpustakaan', 1),
    (4, 2, 'Asrama Mahasiswa Gedung A (Putra)', 'jemput_tujuan', -6.8940, 107.6140, 'Lobi parkir asrama putra', 1),
    (5, 2, 'Asrama Mahasiswa Gedung B (Putri)', 'jemput_tujuan', -6.8950, 107.6150, 'Gerbang penjagaan asrama putri', 1),
    (6, 3, 'Kantin Pusat / Foodcourt Utama', 'warung_sumber', -6.8895, 107.6085, 'Sentra kuliner kampus aneka tenant', 1),
    (7, 3, 'Ayam Geprek Baraya Kampus', 'warung_sumber', -6.8885, 107.6075, 'Warung geprek favorit mahasiswa murah & pedas', 1),
    (8, 3, 'Kopi Mahasiswa & Toast Corner', 'warung_sumber', -6.8890, 107.6090, 'Kopi kekinian dan aneka roti panggang', 1),
    (9, 3, 'Warteg Berkah Bahari Kampus', 'warung_sumber', -6.8880, 107.6070, 'Menu rumahan lengkap hemat', 1)
  `);

  // 3. Users
  const defaultHash = '06ecf5810f05409a9d9256572714de45:1b3d7873c6db282d4becf01f8399eadd83cd2a0e4fdc964607db8d37ba390ed974b8ac9b12cddcfd28079e3c30454471090efa2997b66486200773351b73a180';

  // Admin
  await run(`
    INSERT INTO users (id, email, nama, nim, fakultas, phone, avatar, role, saldo, saldo_ditahan, password_hash)
    VALUES
    (1, 'admin@kampus.ac.id', 'Admin KampusJek', 'ADM001', 'Biro Pengelola Kampus', '081122334455', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150', 'admin', 500000, 0, '${defaultHash}')
  `);

  // Mahasiswa (Regular Users)
  await run(`
    INSERT INTO users (id, email, nama, nim, fakultas, phone, avatar, role, saldo, saldo_ditahan, titik_pribadi_id, password_hash)
    VALUES
    (2, 'budi.santoso@kampus.ac.id', 'Budi Santoso', '13521045', 'STEI ITB', '081298765432', 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150', 'mahasiswa', 120000, 0, 4, '${defaultHash}'),
    (3, 'siti.aminah@kampus.ac.id', 'Siti Aminah', '13521088', 'SBM', '081345678901', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150', 'mahasiswa', 65000, 0, 5, '${defaultHash}')
  `);

  // Drivers (Students who are approved drivers)
  await run(`
    INSERT INTO users (id, email, nama, nim, fakultas, phone, avatar, role, saldo, saldo_ditahan, password_hash)
    VALUES
    (4, 'ilham.ramadhan@kampus.ac.id', 'Ilham Ramadhan', '13620012', 'FTMD', '081234567891', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150', 'driver', 78000, 0, '${defaultHash}'),
    (5, 'dimas.arya@kampus.ac.id', 'Dimas Arya Pratama', '13220044', 'STEI', '081234567892', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150', 'driver', 115000, 0, '${defaultHash}'),
    (6, 'reza.firmansyah@kampus.ac.id', 'Reza Firmansyah', '12821033', 'FITB', '081234567893', 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150', 'mahasiswa', 50000, 0, '${defaultHash}')
  `);

  // 4. Driver Profiles
  await run(`
    INSERT INTO driver_profiles (id, user_id, plat_nomor, kendaraan, status_verifikasi, alasan_verifikasi, ojek_aktif, jastip_aktif, status_online, jam_aktif_mulai, jam_aktif_selesai, area_layanan, rating_ojek, count_rating_ojek, rating_jastip, count_rating_jastip, kapasitas_maks_ojek, kapasitas_maks_jastip, catatan_gagal_antar)
    VALUES
    (1, 4, 'D 4521 ABC', 'Honda Vario 125 Hitam (Helm KampusJek)', 'approved', 'Dokumen KTM, SIM C, dan STNK valid', 1, 1, 1, '07:30', '21:00', 'Seluruh Kampus & Asrama', 4.9, 28, 4.8, 15, 1, 5, 0),
    (2, 5, 'D 1899 XYZ', 'Yamaha NMAX Biru Doff', 'approved', 'Dokumen terverifikasi resmi oleh Biro Kemahasiswaan', 1, 1, 1, '08:00', '20:30', 'Seluruh Kampus', 4.8, 19, 5.0, 22, 1, 6, 0),
    (3, 6, 'D 3341 KLM', 'Honda Scoopy Merah', 'pending', 'Menunggu peninjauan berkas SIM C oleh Admin', 0, 0, 0, '09:00', '18:00', 'Area GKU & Rektorat', 5.0, 0, 5.0, 0, 1, 4, 0)
  `);

  // 5. Catalog Items (Driver Jastip offerings)
  await run(`
    INSERT INTO catalog_items (id, driver_id, warung_point_id, nama_item, kategori, deskripsi, harga_beli, upah_jastip, slot_harian, slot_terpakai, foto_url, tersedia)
    VALUES
    (1, 1, 7, 'Ayam Geprek Sambal Korek + Nasi', 'Makanan', 'Ayam krispi gurih dengan sambal bawang segar level 1-5', 18000, 3000, 10, 2, 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=400', 1),
    (2, 1, 7, 'Ayam Geprek Keju Mozarella', 'Makanan', 'Ayam geprek berbalut keju lumer istimewa', 23000, 3500, 8, 1, 'https://images.unsplash.com/photo-1562967914-608f82629710?w=400', 1),
    (3, 1, 8, 'Es Kopi Susu Aren Kampus', 'Minuman', 'Espresso double shot dengan susu segar dan gula aren asli', 14000, 3000, 15, 3, 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=400', 1),
    (4, 2, 6, 'Nasi Goreng Spesial Babat/Ayam', 'Makanan', 'Nasi goreng gurih khas kantin tengah lengkap telur ceplok', 16000, 3000, 12, 1, 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=400', 1),
    (5, 2, 9, 'Paket Nasi Warteg Bahari (Ayam + 2 Sayur)', 'Makanan', 'Nasi putih pulen, ayam goreng rempah, orek tempe, tumis buncis', 17000, 3000, 20, 4, 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400', 1),
    (6, 2, 8, 'Croissant Coklat Keju Panggang', 'Snack', 'Roti pastry renyah hangat fresh oven', 15000, 3000, 10, 0, 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400', 1)
  `);

  // 6. Sample completed Orders for rich history, ratings, and audit trail
  await run(`
    INSERT INTO orders (id, order_number, layanan, user_id, driver_id, status, pickup_point_id, destination_point_id, warung_point_id, jarak_km, tarif_dasar, tarif_jarak, harga_beli, upah_jastip, ongkir, total_harga, kode_unik_4_digit, foto_bukti_beli, catatan, completed_at, created_at)
    VALUES
    (1, 'KJ-OJK-20261105-001', 'ojek', 2, 1, 'SELESAI', 1, 2, NULL, 1.2, 3000, 2400, 0, 0, 0, 5400, '4821', NULL, 'Tolong bawa helm ukuran L ya kak', datetime('now', '-1 day'), datetime('now', '-1 day', '-30 minutes')),
    (2, 'KJ-JST-20261105-002', 'jastip', 2, 2, 'SELESAI', 4, NULL, 7, 1.5, 3000, 3000, 18000, 3000, 6000, 27000, NULL, 'https://images.unsplash.com/photo-1554415707-9e49fe08854d?w=300', 'Sambal dipisah ya mas', datetime('now', '-6 hours'), datetime('now', '-7 hours'))
  `);

  // 7. Order Items for past jastip
  await run(`
    INSERT INTO order_items (order_id, catalog_item_id, nama_item, harga_beli, upah_jastip, jumlah, catatan)
    VALUES (2, 1, 'Ayam Geprek Sambal Korek + Nasi', 18000, 3000, 1, 'Sambal dipisah')
  `);

  // 8. Order Status Logs for Order #1
  await run(`
    INSERT INTO order_status_logs (order_id, status_asal, status_tujuan, pelaku_id, pelaku_role, alasan, created_at)
    VALUES
    (1, 'DRAF', 'MENUNGGU_DRIVER', 2, 'mahasiswa', 'Pesanan dibuat mahasiswa, saldo ditahan Rp5.400', datetime('now', '-1 day', '-30 minutes')),
    (1, 'MENUNGGU_DRIVER', 'DITERIMA', 4, 'driver', 'Driver menerima pesanan dalam 45 detik', datetime('now', '-1 day', '-29 minutes')),
    (1, 'DITERIMA', 'DI_TITIK_JEMPUT', 4, 'driver', 'Driver sampai di Gerbang Utama', datetime('now', '-1 day', '-20 minutes')),
    (1, 'DI_TITIK_JEMPUT', 'DALAM_PERJALANAN', 2, 'mahasiswa', 'Validasi kode 4-digit berhasil: 4821', datetime('now', '-1 day', '-15 minutes')),
    (1, 'DALAM_PERJALANAN', 'SAMPAI', 4, 'driver', 'Driver tiba di GKU Barat', datetime('now', '-1 day', '-5 minutes')),
    (1, 'SAMPAI', 'SELESAI', 2, 'mahasiswa', 'Konfirmasi terima penumpang, saldo driver ditransfer Rp5.400', datetime('now', '-1 day'))
  `);

  // 9. Reviews for past orders
  await run(`
    INSERT INTO reviews (order_id, layanan, driver_id, user_id, bintang, ulasan)
    VALUES
    (1, 'ojek', 1, 2, 5, 'Sangat cepat dan ramah! Helm bersih dan wangi.'),
    (2, 'jastip', 2, 2, 5, 'Makanan masih hangat dan sambal terpisah rapi. Terima kasih mas!')
  `);

  // 10. Sample active order (MENUNGGU_DRIVER or DITERIMA for live testing demo)
  const code4 = Math.floor(1000 + Math.random() * 9000).toString();
  await run(`
    INSERT INTO orders (id, order_number, layanan, user_id, driver_id, status, pickup_point_id, destination_point_id, warung_point_id, jarak_km, tarif_dasar, tarif_jarak, harga_beli, upah_jastip, ongkir, total_harga, kode_unik_4_digit, expired_at, created_at)
    VALUES
    (3, 'KJ-OJK-20261106-003', 'ojek', 3, 1, 'DITERIMA', 3, 5, NULL, 1.8, 3000, 3600, 0, 0, 0, 6600, '${code4}', datetime('now', '+2 minutes'), datetime('now', '-3 minutes'))
  `);

  await run(`
    INSERT INTO order_status_logs (order_id, status_asal, status_tujuan, pelaku_id, pelaku_role, alasan, created_at)
    VALUES
    (3, 'DRAF', 'MENUNGGU_DRIVER', 3, 'mahasiswa', 'Pesanan dibuat dari Perpustakaan Pusat ke Asrama Gedung B', datetime('now', '-3 minutes')),
    (3, 'MENUNGGU_DRIVER', 'DITERIMA', 4, 'driver', 'Driver menerima order perjalanan', datetime('now', '-2 minutes'))
  `);

  console.log('Database seeded successfully with users, zones, points, drivers, catalog, and active orders!');
}

module.exports = { seed };

if (require.main === module) {
  seed().then(() => {
    console.log('Seed execution completed.');
    process.exit(0);
  }).catch((err) => {
    console.error('Seed error:', err);
    process.exit(1);
  });
}

