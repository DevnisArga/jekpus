<?php
namespace App\Config;

class Seeder {
    public static function seed() {
        $db = Database::connect();

        // Seed Kabupaten/Kota Lampung (15 data)
        $kabupaten = [
            'Bandar Lampung', 'Lampung Utara', 'Lampung Tengah', 'Lampung Barat',
            'Lampung Selatan', 'Way Kanan', 'Tulang Bawang', 'Pesawaran',
            'Pringsewu', 'Mesuji', 'Tulang Bawang Barat', 'East Lampung',
            'North Lampung', 'South Lampung', 'West Lampung'
        ];

        foreach ($kabupaten as $kab) {
            $stmt = $db->prepare("INSERT IGNORE INTO kabupaten_kota (nama) VALUES (?)");
            $stmt->execute([$kab]);
        }

        // Seed Kategori
        $kategori = [
            ['nama' => 'Pantai', 'deskripsi' => 'Destinasi wisata pantai'],
            ['nama' => 'Gunung', 'deskripsi' => 'Destinasi wisata gunung/hiking'],
            ['nama' => 'Air Terjun', 'deskripsi' => 'Destinasi air terjun'],
            ['nama' => 'Budaya', 'deskripsi' => 'Destinasi wisata budaya'],
            ['nama' => 'Kuliner', 'deskripsi' => 'Destinasi wisata kuliner'],
            ['nama' => 'Sejarah', 'deskripsi' => 'Destinasi wisata sejarah'],
        ];

        foreach ($kategori as $k) {
            $stmt = $db->prepare("INSERT IGNORE INTO kategori (nama, deskripsi) VALUES (?, ?)");
            $stmt->execute([$k['nama'], $k['deskripsi']]);
        }

        // Seed Aktivitas
        $aktivitas = [
            ['nama' => 'Hiking', 'deskripsi' => 'Pendakian gunung'],
            ['nama' => 'Berenang', 'deskripsi' => 'Olahraga air'],
            ['nama' => 'Fotografi', 'deskripsi' => 'Mengambil foto'],
            ['nama' => 'Piknik', 'deskripsi' => 'Rekreasi keluarga'],
            ['nama' => 'Snorkeling', 'deskripsi' => 'Olahraga bawah air'],
            ['nama' => 'Kuliner', 'deskripsi' => 'Mencicipi makanan lokal'],
            ['nama' => 'Camping', 'deskripsi' => 'Berkemah'],
            ['nama' => 'Panjat Tebing', 'deskripsi' => 'Pendakian tebing'],
        ];

        foreach ($aktivitas as $a) {
            $stmt = $db->prepare("INSERT IGNORE INTO aktivitas (nama, deskripsi) VALUES (?, ?)");
            $stmt->execute([$a['nama'], $a['deskripsi']]);
        }

        // Seed Fasilitas
        $fasilitas = [
            ['nama' => 'Parkir', 'deskripsi' => 'Area parkir tersedia'],
            ['nama' => 'Restoran', 'deskripsi' => 'Fasilitas restoran'],
            ['nama' => 'Toilet', 'deskripsi' => 'Toilet/WC'],
            ['nama' => 'Mushola', 'deskripsi' => 'Tempat ibadah'],
            ['nama' => 'Akomodasi', 'deskripsi' => 'Penginapan'],
            ['nama' => 'Pusat Informasi', 'deskripsi' => 'Pusat informasi wisata'],
            ['nama' => 'ATM', 'deskripsi' => 'Mesin ATM'],
            ['nama' => 'Wifi', 'deskripsi' => 'Akses internet'],
            ['nama' => 'Gift Shop', 'deskripsi' => 'Toko souvenir'],
        ];

        foreach ($fasilitas as $f) {
            $stmt = $db->prepare("INSERT IGNORE INTO fasilitas (nama, deskripsi) VALUES (?, ?)");
            $stmt->execute([$f['nama'], $f['deskripsi']]);
        }

        echo "Seed data inserted successfully.\n";
    }
}
