<?php
namespace App\Config;

class Migration {
    public static function run() {
        $db = Database::connect();

        $db->exec("
        CREATE TABLE IF NOT EXISTS kabupaten_kota (
            id INT PRIMARY KEY AUTO_INCREMENT,
            nama VARCHAR(100) NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS pengguna (
            id INT PRIMARY KEY AUTO_INCREMENT,
            nama VARCHAR(100) NOT NULL,
            email VARCHAR(100) UNIQUE NOT NULL,
            password_hash VARCHAR(255) NOT NULL,
            role ENUM('user', 'admin') DEFAULT 'user',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS kategori (
            id INT PRIMARY KEY AUTO_INCREMENT,
            nama VARCHAR(100) NOT NULL UNIQUE,
            deskripsi TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS aktivitas (
            id INT PRIMARY KEY AUTO_INCREMENT,
            nama VARCHAR(100) NOT NULL UNIQUE,
            deskripsi TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS fasilitas (
            id INT PRIMARY KEY AUTO_INCREMENT,
            nama VARCHAR(100) NOT NULL UNIQUE,
            deskripsi TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS destinasi (
            id INT PRIMARY KEY AUTO_INCREMENT,
            nama VARCHAR(150) NOT NULL,
            deskripsi TEXT,
            lokasi VARCHAR(255),
            kabupaten_kota_id INT NOT NULL,
            latitude DECIMAL(10, 8),
            longitude DECIMAL(11, 8),
            harga_min INT,
            harga_max INT,
            jam_buka TIME,
            jam_tutup TIME,
            rating DECIMAL(3, 2) DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            FOREIGN KEY (kabupaten_kota_id) REFERENCES kabupaten_kota(id) ON DELETE RESTRICT
        );

        CREATE TABLE IF NOT EXISTS destinasi_kategori (
            destinasi_id INT NOT NULL,
            kategori_id INT NOT NULL,
            PRIMARY KEY (destinasi_id, kategori_id),
            FOREIGN KEY (destinasi_id) REFERENCES destinasi(id) ON DELETE CASCADE,
            FOREIGN KEY (kategori_id) REFERENCES kategori(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS destinasi_aktivitas (
            destinasi_id INT NOT NULL,
            aktivitas_id INT NOT NULL,
            PRIMARY KEY (destinasi_id, aktivitas_id),
            FOREIGN KEY (destinasi_id) REFERENCES destinasi(id) ON DELETE CASCADE,
            FOREIGN KEY (aktivitas_id) REFERENCES aktivitas(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS destinasi_fasilitas (
            destinasi_id INT NOT NULL,
            fasilitas_id INT NOT NULL,
            PRIMARY KEY (destinasi_id, fasilitas_id),
            FOREIGN KEY (destinasi_id) REFERENCES destinasi(id) ON DELETE CASCADE,
            FOREIGN KEY (fasilitas_id) REFERENCES fasilitas(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS gambar_destinasi (
            id INT PRIMARY KEY AUTO_INCREMENT,
            destinasi_id INT NOT NULL,
            url VARCHAR(255) NOT NULL,
            judul VARCHAR(100),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (destinasi_id) REFERENCES destinasi(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS preferensi_pengguna (
            id INT PRIMARY KEY AUTO_INCREMENT,
            pengguna_id INT NOT NULL UNIQUE,
            kategori_ids JSON,
            aktivitas_ids JSON,
            fasilitas_ids JSON,
            kabupaten_kota_ids JSON,
            durasi_min INT,
            durasi_max INT,
            anggaran_min INT,
            anggaran_max INT,
            suasana VARCHAR(100),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            FOREIGN KEY (pengguna_id) REFERENCES pengguna(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS ulasan (
            id INT PRIMARY KEY AUTO_INCREMENT,
            pengguna_id INT NOT NULL,
            destinasi_id INT NOT NULL,
            rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
            isi_ulasan TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            UNIQUE KEY unique_review (pengguna_id, destinasi_id),
            FOREIGN KEY (pengguna_id) REFERENCES pengguna(id) ON DELETE CASCADE,
            FOREIGN KEY (destinasi_id) REFERENCES destinasi(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS aturan_rekomendasi (
            id INT PRIMARY KEY AUTO_INCREMENT,
            nama_aturan VARCHAR(100) NOT NULL,
            kondisi JSON NOT NULL,
            hasil JSON NOT NULL,
            bobot INT DEFAULT 1,
            aktif BOOLEAN DEFAULT true,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS fakta_destinasi (
            id INT PRIMARY KEY AUTO_INCREMENT,
            destinasi_id INT NOT NULL,
            atribut VARCHAR(100) NOT NULL,
            nilai VARCHAR(255) NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (destinasi_id) REFERENCES destinasi(id) ON DELETE CASCADE
        );

        CREATE TABLE IF NOT EXISTS riwayat_rekomendasi (
            id INT PRIMARY KEY AUTO_INCREMENT,
            pengguna_id INT NOT NULL,
            preferensi_snapshot JSON,
            hasil_ranking JSON,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (pengguna_id) REFERENCES pengguna(id) ON DELETE CASCADE,
            INDEX idx_pengguna_tanggal (pengguna_id, created_at)
        );

        CREATE INDEX idx_destinasi_kota ON destinasi(kabupaten_kota_id);
        CREATE INDEX idx_destinasi_rating ON destinasi(rating);
        CREATE INDEX idx_ulasan_destinasi ON ulasan(destinasi_id);
        ");

        echo "Database migration completed.\n";
    }
}
