const { run, get, all } = require('../config/db');

async function addLampungZoneAndPoints() {
  console.log('Menambahkan Zona & Titik Kampus Lampung...');

  // 1. Cek apakah Zona Lampung sudah ada
  const existingZone = await get('SELECT id FROM zones WHERE kode = ?', ['ZONA-LMP']);
  let zoneId = existingZone ? existingZone.id : null;

  if (!existingZone) {
    const zResult = await run(
      'INSERT INTO zones (kode, nama, deskripsi, tarif_dasar, tarif_per_km, tarif_min_ojek, upah_min_jastip, jarak_maks_km, center_lat, center_lng, radius_km) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [
        'ZONA-LMP',
        'Zona Kampus Lampung (UNILA & ITERA)',
        'Kawasan akademik Universitas Lampung, ITERA, dan sekitarnya',
        3000, 2000, 5000, 3000, 15.0,
        -5.3653, 105.2444, 12.0
      ]
    );
    zoneId = zResult.id;
    console.log('Zona Lampung berhasil dibuat, ID:', zoneId);
  } else {
    console.log('Zona Lampung sudah ada, ID:', zoneId);
  }

  // 2. Daftar titik strategis Kampus Lampung (UNILA & ITERA & Bandar Lampung)
  const lampungPoints = [
    { nama: 'Gerbang Utama UNILA', tipe: 'jemput_tujuan', lat: -5.3650, lng: 105.2440, deskripsi: 'Drop zone gerbang masuk Unila Jl. Prof. Soemantri' },
    { nama: 'Rektorat & GSG UNILA', tipe: 'jemput_tujuan', lat: -5.3640, lng: 105.2455, deskripsi: 'Plaza depan Rektorat dan Gedung Serba Guna' },
    { nama: 'Fakultas Teknik UNILA', tipe: 'jemput_tujuan', lat: -5.3615, lng: 105.2425, deskripsi: 'Lobi Gedung Kuliah Fakultas Teknik' },
    { nama: 'Perpustakaan Pusat UNILA', tipe: 'jemput_tujuan', lat: -5.3630, lng: 105.2435, deskripsi: 'Depan tangga utama Perpustakaan' },
    { nama: 'Kandang Rusa & Bunderan UNILA', tipe: 'jemput_tujuan', lat: -5.3665, lng: 105.2445, deskripsi: 'Bunderan air mancur dan area santai' },
    { nama: 'Gerbang Utama ITERA', tipe: 'jemput_tujuan', lat: -5.3582, lng: 105.3138, deskripsi: 'Gerbang depan Institut Teknologi Sumatera' },
    { nama: 'Gedung Kuliah Umum (GKU) ITERA', tipe: 'jemput_tujuan', lat: -5.3595, lng: 105.3150, deskripsi: 'Lobi GKU ITERA' },
    { nama: 'Asrama Mahasiswa ITERA', tipe: 'jemput_tujuan', lat: -5.3620, lng: 105.3175, deskripsi: 'Drop point gerbang Asrama TB' },
    { nama: 'Kantin Kampung Baru UNILA', tipe: 'warung', lat: -5.3600, lng: 105.2410, deskripsi: 'Pusat jajanan mahasiswa Kampung Baru' },
    { nama: 'Pujasera ITERA', tipe: 'warung', lat: -5.3610, lng: 105.3160, deskripsi: 'Kantin dan pujasera mahasiswa ITERA' }
  ];

  for (const p of lampungPoints) {
    const exists = await get('SELECT id FROM points WHERE nama = ?', [p.nama]);
    if (!exists) {
      await run(
        'INSERT INTO points (zone_id, nama, tipe, lat, lng, deskripsi, terverifikasi) VALUES (?, ?, ?, ?, ?, ?, 1)',
        [zoneId, p.nama, p.tipe, p.lat, p.lng, p.deskripsi]
      );
      console.log('Titik ditambahkan:', p.nama);
    }
  }

  // 3. Tambahkan beberapa item katalog jastip untuk warung Lampung agar jastip juga bisa ditest di Lampung
  const warungUnila = await get("SELECT id FROM points WHERE nama = 'Kantin Kampung Baru UNILA'");
  const driver1 = await get('SELECT id FROM driver_profiles LIMIT 1');

  if (warungUnila && driver1) {
    const existingItem = await get('SELECT id FROM catalog_items WHERE warung_point_id = ?', [warungUnila.id]);
    if (!existingItem) {
      await run(
        'INSERT INTO catalog_items (driver_id, warung_point_id, nama_item, kategori, deskripsi, harga_beli, upah_jastip, slot_harian, tersedia, foto_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?)',
        [
          driver1.id,
          warungUnila.id,
          'Ayam Geprek Kampung Baru Unila',
          'Makanan',
          'Ayam geprek pedas gurih khas mahasiswa Unila + es teh',
          13000,
          3000,
          15,
          'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=400'
        ]
      );
      console.log('Item jastip Lampung ditambahkan');
    }
  }

  console.log('✅ Semua zona & titik kampus Lampung berhasil dikonfigurasi!');
}

addLampungZoneAndPoints().then(() => process.exit(0)).catch(err => {
  console.error(err);
  process.exit(1);
});
