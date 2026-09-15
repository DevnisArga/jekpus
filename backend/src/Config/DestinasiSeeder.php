<?php
namespace App\Config;

class DestinasiSeeder {
    public static function seed() {
        $db = Database::connect();

        $destinasi = [
            [
                'nama' => 'Pantai Teluk Kiluan',
                'deskripsi' => 'Pantai dengan panorama alam yang indah, cocok untuk diving dan snorkeling',
                'lokasi' => 'Desa Kiluan, Lampung Barat',
                'kabupaten_kota_id' => 4,
                'latitude' => -5.3514,
                'longitude' => 104.6631,
                'harga_min' => 25000,
                'harga_max' => 100000,
                'jam_buka' => '06:00',
                'jam_tutup' => '18:00',
                'kategori_ids' => [1, 5],
                'aktivitas_ids' => [2, 3, 5],
                'fasilitas_ids' => [1, 2, 3, 4, 6]
            ],
            [
                'nama' => 'Taman Nasional Way Kambas',
                'deskripsi' => 'Cagar alam dengan satwa langka termasuk gajah Sumatera',
                'lokasi' => 'Labuhan Ratu, Lampung Timur',
                'kabupaten_kota_id' => 2,
                'latitude' => -5.3500,
                'longitude' => 105.2000,
                'harga_min' => 30000,
                'harga_max' => 150000,
                'jam_buka' => '07:00',
                'jam_tutup' => '17:00',
                'kategori_ids' => [4],
                'aktivitas_ids' => [3, 4, 7],
                'fasilitas_ids' => [1, 3, 4, 6, 8]
            ],
            [
                'nama' => 'Air Terjun Curug Malela',
                'deskripsi' => 'Air terjun berlapis di tengah hutan, sempurna untuk hiking',
                'lokasi' => 'Lampung Barat',
                'kabupaten_kota_id' => 4,
                'latitude' => -5.2800,
                'longitude' => 104.4500,
                'harga_min' => 10000,
                'harga_max' => 50000,
                'jam_buka' => '06:00',
                'jam_tutup' => '17:00',
                'kategori_ids' => [3],
                'aktivitas_ids' => [1, 3, 4],
                'fasilitas_ids' => [1, 3, 4]
            ],
            [
                'nama' => 'Danau Ranau',
                'deskripsi' => 'Danau terbesar di Lampung dengan pemandangan pegunungan',
                'lokasi' => 'Way Kanan',
                'kabupaten_kota_id' => 5,
                'latitude' => -5.0500,
                'longitude' => 103.8500,
                'harga_min' => 20000,
                'harga_max' => 80000,
                'jam_buka' => '06:00',
                'jam_tutup' => '18:00',
                'kategori_ids' => [1, 2],
                'aktivitas_ids' => [2, 4, 7],
                'fasilitas_ids' => [1, 2, 3, 4, 5, 6]
            ],
            [
                'nama' => 'Candi Negara',
                'deskripsi' => 'Situs bersejarah peninggalan kerajaan Srivijaya',
                'lokasi' => 'Lampung Tengah',
                'kabupaten_kota_id' => 3,
                'latitude' => -5.3000,
                'longitude' => 104.8500,
                'harga_min' => 15000,
                'harga_max' => 50000,
                'jam_buka' => '08:00',
                'jam_tutup' => '17:00',
                'kategori_ids' => [6, 4],
                'aktivitas_ids' => [3, 6],
                'fasilitas_ids' => [3, 4, 6, 9]
            ],
            [
                'nama' => 'Pantai Lampung (Pasir Putih)',
                'deskripsi' => 'Pantai dengan pasir putih lembut, ideal untuk keluarga',
                'lokasi' => 'Bandar Lampung',
                'kabupaten_kota_id' => 1,
                'latitude' => -5.4300,
                'longitude' => 105.2600,
                'harga_min' => 0,
                'harga_max' => 50000,
                'jam_buka' => '06:00',
                'jam_tutup' => '19:00',
                'kategori_ids' => [1],
                'aktivitas_ids' => [2, 3, 4],
                'fasilitas_ids' => [1, 2, 3, 4, 7, 8]
            ],
            [
                'nama' => 'Gunung Raya',
                'deskripsi' => 'Gunung dengan ketinggian 1905m, trek hiking menantang',
                'lokasi' => 'Lampung Tengah',
                'kabupaten_kota_id' => 3,
                'latitude' => -5.1200,
                'longitude' => 104.7800,
                'harga_min' => 50000,
                'harga_max' => 200000,
                'jam_buka' => '05:00',
                'jam_tutup' => '16:00',
                'kategori_ids' => [2],
                'aktivitas_ids' => [1, 3, 8],
                'fasilitas_ids' => [1, 3, 4, 6]
            ],
            [
                'nama' => 'Museum Lampung',
                'deskripsi' => 'Museum budaya dan sejarah Lampung, menyimpan benda bersejarah',
                'lokasi' => 'Bandar Lampung',
                'kabupaten_kota_id' => 1,
                'latitude' => -5.4250,
                'longitude' => 105.2500,
                'harga_min' => 25000,
                'harga_max' => 25000,
                'jam_buka' => '09:00',
                'jam_tutup' => '17:00',
                'kategori_ids' => [4, 6],
                'aktivitas_ids' => [3, 6],
                'fasilitas_ids' => [3, 4, 6, 8]
            ],
            [
                'nama' => 'Pulau Pahawang',
                'deskripsi' => 'Pulau cantik dengan pantai berpasir, spot diving terbaik',
                'lokasi' => 'Pesawaran',
                'kabupaten_kota_id' => 8,
                'latitude' => -5.5500,
                'longitude' => 105.3200,
                'harga_min' => 100000,
                'harga_max' => 300000,
                'jam_buka' => '06:00',
                'jam_tutup' => '18:00',
                'kategori_ids' => [1],
                'aktivitas_ids' => [2, 5, 3],
                'fasilitas_ids' => [1, 2, 3, 4, 5]
            ],
            [
                'nama' => 'Krakatau',
                'deskripsi' => 'Gunung berapi aktif dengan pemandangan spektakuler dari laut',
                'lokasi' => 'Selat Sunda',
                'kabupaten_kota_id' => 4,
                'latitude' => -6.1021,
                'longitude' => 105.4231,
                'harga_min' => 500000,
                'harga_max' => 1000000,
                'jam_buka' => '07:00',
                'jam_tutup' => '15:00',
                'kategori_ids' => [2],
                'aktivitas_ids' => [1, 3, 5],
                'fasilitas_ids' => [1, 2, 3, 4]
            ]
        ];

        foreach ($destinasi as $d) {
            $kategori_ids = $d['kategori_ids'];
            $aktivitas_ids = $d['aktivitas_ids'];
            $fasilitas_ids = $d['fasilitas_ids'];

            unset($d['kategori_ids'], $d['aktivitas_ids'], $d['fasilitas_ids']);

            $stmt = $db->prepare("INSERT INTO destinasi (nama, deskripsi, lokasi, kabupaten_kota_id, latitude, longitude, harga_min, harga_max, jam_buka, jam_tutup) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
            $stmt->execute(array_values($d));
            $destinasi_id = $db->lastInsertId();

            foreach ($kategori_ids as $k_id) {
                $stmt = $db->prepare("INSERT INTO destinasi_kategori (destinasi_id, kategori_id) VALUES (?, ?)");
                $stmt->execute([$destinasi_id, $k_id]);
            }

            foreach ($aktivitas_ids as $a_id) {
                $stmt = $db->prepare("INSERT INTO destinasi_aktivitas (destinasi_id, aktivitas_id) VALUES (?, ?)");
                $stmt->execute([$destinasi_id, $a_id]);
            }

            foreach ($fasilitas_ids as $f_id) {
                $stmt = $db->prepare("INSERT INTO destinasi_fasilitas (destinasi_id, fasilitas_id) VALUES (?, ?)");
                $stmt->execute([$destinasi_id, $f_id]);
            }
        }

        echo "Destinasi seed data inserted successfully.\n";
    }
}
