-- ========================================================
-- PusJek Database Dump for MySQL Workbench
-- Generated for: Projek Basis Data
-- Target Database: MySQL 8.0+ / MariaDB
-- ========================================================

CREATE DATABASE IF NOT EXISTS `pusjek` 
  DEFAULT CHARACTER SET utf8mb4 
  COLLATE utf8mb4_unicode_ci;

USE `pusjek`;

SET FOREIGN_KEY_CHECKS = 0;

-- --------------------------------------------------------
-- Table structure for `users`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `email` VARCHAR(191) NOT NULL UNIQUE,
  `nama` VARCHAR(255) NOT NULL,
  `nim` VARCHAR(50) NULL,
  `fakultas` VARCHAR(100) NULL,
  `phone` VARCHAR(50) NOT NULL,
  `avatar` VARCHAR(500) NULL,
  `role` ENUM('mahasiswa', 'driver', 'admin') NOT NULL DEFAULT 'mahasiswa',
  `saldo` DECIMAL(12,2) NOT NULL DEFAULT 50000.00,
  `saldo_ditahan` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `titik_pribadi_id` INT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Table structure for `zones`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `zones`;
CREATE TABLE `zones` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `kode` VARCHAR(50) NOT NULL UNIQUE,
  `nama` VARCHAR(255) NOT NULL,
  `deskripsi` TEXT NULL,
  `tarif_dasar` DECIMAL(10,2) NOT NULL DEFAULT 3000.00,
  `tarif_per_km` DECIMAL(10,2) NOT NULL DEFAULT 2000.00,
  `tarif_min_ojek` DECIMAL(10,2) NOT NULL DEFAULT 5000.00,
  `upah_min_jastip` DECIMAL(10,2) NOT NULL DEFAULT 3000.00,
  `jarak_maks_km` DECIMAL(5,2) NOT NULL DEFAULT 4.00,
  `center_lat` DECIMAL(10,6) NOT NULL,
  `center_lng` DECIMAL(10,6) NOT NULL,
  `radius_km` DECIMAL(5,2) NOT NULL DEFAULT 2.50,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Table structure for `points`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `points`;
CREATE TABLE `points` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `zone_id` INT NULL,
  `nama` VARCHAR(255) NOT NULL,
  `tipe` ENUM('jemput_tujuan', 'warung_sumber') NOT NULL DEFAULT 'jemput_tujuan',
  `lat` DECIMAL(10,6) NOT NULL,
  `lng` DECIMAL(10,6) NOT NULL,
  `deskripsi` TEXT NULL,
  `terverifikasi` TINYINT(1) NOT NULL DEFAULT 1,
  `created_by_user_id` INT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_points_zone` FOREIGN KEY (`zone_id`) REFERENCES `zones` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_points_user` FOREIGN KEY (`created_by_user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Add foreign key from users.titik_pribadi_id to points.id
ALTER TABLE `users`
  ADD CONSTRAINT `fk_users_titik_pribadi` 
  FOREIGN KEY (`titik_pribadi_id`) REFERENCES `points` (`id`) ON DELETE SET NULL;

-- --------------------------------------------------------
-- Table structure for `driver_profiles`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `driver_profiles`;
CREATE TABLE `driver_profiles` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL UNIQUE,
  `ktm_url` VARCHAR(500) NULL,
  `sim_url` VARCHAR(500) NULL,
  `stnk_url` VARCHAR(500) NULL,
  `foto_url` VARCHAR(500) NULL,
  `plat_nomor` VARCHAR(50) NULL,
  `kendaraan` VARCHAR(100) DEFAULT 'Honda Beat',
  `status_verifikasi` ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'approved',
  `alasan_verifikasi` TEXT NULL,
  `ojek_aktif` TINYINT(1) NOT NULL DEFAULT 1,
  `jastip_aktif` TINYINT(1) NOT NULL DEFAULT 1,
  `status_online` TINYINT(1) NOT NULL DEFAULT 1,
  `jam_aktif_mulai` VARCHAR(20) DEFAULT '07:00',
  `jam_aktif_selesai` VARCHAR(20) DEFAULT '21:00',
  `area_layanan` VARCHAR(255) DEFAULT 'Seluruh Kampus',
  `custom_tarif_ojek_km` DECIMAL(10,2) NULL,
  `custom_upah_jastip` DECIMAL(10,2) NULL,
  `rating_ojek` DECIMAL(3,2) DEFAULT 5.00,
  `count_rating_ojek` INT DEFAULT 1,
  `rating_jastip` DECIMAL(3,2) DEFAULT 5.00,
  `count_rating_jastip` INT DEFAULT 1,
  `kapasitas_maks_ojek` INT DEFAULT 1,
  `kapasitas_maks_jastip` INT DEFAULT 5,
  `catatan_gagal_antar` INT DEFAULT 0,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_driver_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Table structure for `catalog_items`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `catalog_items`;
CREATE TABLE `catalog_items` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `driver_id` INT NOT NULL,
  `warung_point_id` INT NOT NULL,
  `nama_item` VARCHAR(255) NOT NULL,
  `kategori` VARCHAR(100) DEFAULT 'Makanan',
  `deskripsi` TEXT NULL,
  `harga_beli` DECIMAL(10,2) NOT NULL,
  `upah_jastip` DECIMAL(10,2) NOT NULL DEFAULT 3000.00,
  `slot_harian` INT NOT NULL DEFAULT 10,
  `slot_terpakai` INT NOT NULL DEFAULT 0,
  `foto_url` VARCHAR(500) NULL,
  `tersedia` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_catalog_driver` FOREIGN KEY (`driver_id`) REFERENCES `driver_profiles` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_catalog_warung` FOREIGN KEY (`warung_point_id`) REFERENCES `points` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Table structure for `orders`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `orders`;
CREATE TABLE `orders` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `order_number` VARCHAR(100) NOT NULL UNIQUE,
  `layanan` ENUM('ojek', 'jastip') NOT NULL,
  `user_id` INT NOT NULL,
  `driver_id` INT NOT NULL,
  `status` ENUM('DRAF', 'MENUNGGU_DRIVER', 'DITERIMA', 'DI_TITIK_JEMPUT', 'DALAM_PERJALANAN', 'SUDAH_DIBELI', 'DALAM_PENGANTARAN', 'SAMPAI', 'SELESAI', 'BATAL', 'SENGKETA') NOT NULL DEFAULT 'MENUNGGU_DRIVER',
  `pickup_point_id` INT NOT NULL,
  `destination_point_id` INT NULL,
  `warung_point_id` INT NULL,
  `jarak_km` DECIMAL(6,2) NOT NULL,
  `tarif_dasar` DECIMAL(10,2) NOT NULL,
  `tarif_jarak` DECIMAL(10,2) NOT NULL,
  `harga_beli` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `upah_jastip` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `ongkir` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  `total_harga` DECIMAL(12,2) NOT NULL,
  `kode_unik_4_digit` VARCHAR(10) NULL,
  `foto_bukti_beli` VARCHAR(500) NULL,
  `catatan` TEXT NULL,
  `expired_at` DATETIME NULL,
  `accepted_at` DATETIME NULL,
  `completed_at` DATETIME NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_orders_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_orders_driver` FOREIGN KEY (`driver_id`) REFERENCES `driver_profiles` (`id`),
  CONSTRAINT `fk_orders_pickup` FOREIGN KEY (`pickup_point_id`) REFERENCES `points` (`id`),
  CONSTRAINT `fk_orders_dest` FOREIGN KEY (`destination_point_id`) REFERENCES `points` (`id`),
  CONSTRAINT `fk_orders_warung` FOREIGN KEY (`warung_point_id`) REFERENCES `points` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Table structure for `order_items`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `order_items`;
CREATE TABLE `order_items` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `order_id` INT NOT NULL,
  `catalog_item_id` INT NULL,
  `nama_item` VARCHAR(255) NOT NULL,
  `harga_beli` DECIMAL(10,2) NOT NULL,
  `upah_jastip` DECIMAL(10,2) NOT NULL,
  `jumlah` INT NOT NULL DEFAULT 1,
  `catatan` TEXT NULL,
  CONSTRAINT `fk_order_items_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_order_items_catalog` FOREIGN KEY (`catalog_item_id`) REFERENCES `catalog_items` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Table structure for `order_status_logs` (Audit Trail)
-- --------------------------------------------------------
DROP TABLE IF EXISTS `order_status_logs`;
CREATE TABLE `order_status_logs` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `order_id` INT NOT NULL,
  `status_asal` VARCHAR(50) NULL,
  `status_tujuan` VARCHAR(50) NOT NULL,
  `pelaku_id` INT NULL,
  `pelaku_role` VARCHAR(50) NULL,
  `alasan` TEXT NULL,
  `data_tambahan` JSON NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_logs_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_logs_pelaku` FOREIGN KEY (`pelaku_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Table structure for `wallet_transactions`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `wallet_transactions`;
CREATE TABLE `wallet_transactions` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL,
  `order_id` INT NULL,
  `tipe` ENUM('TOPUP', 'TAHAN', 'LEPAS', 'REFUND', 'PENDAPATAN', 'PENARIKAN') NOT NULL,
  `nominal` DECIMAL(12,2) NOT NULL,
  `saldo_sebelum` DECIMAL(12,2) NOT NULL,
  `saldo_sesudah` DECIMAL(12,2) NOT NULL,
  `keterangan` TEXT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_wallet_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_wallet_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Table structure for `disputes`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `disputes`;
CREATE TABLE `disputes` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `order_id` INT NOT NULL UNIQUE,
  `pelapor_id` INT NOT NULL,
  `alasan` TEXT NOT NULL,
  `bukti_url` VARCHAR(500) NULL,
  `status` ENUM('MENUNGGU_KEPUTUSAN', 'REFUND_PENUH', 'REFUND_SEBAGIAN', 'DITERUSKAN', 'DITOLAK') NOT NULL DEFAULT 'MENUNGGU_KEPUTUSAN',
  `nominal_refund` DECIMAL(12,2) DEFAULT 0.00,
  `keputusan_admin` TEXT NULL,
  `alasan_admin` TEXT NULL,
  `diputuskan_oleh` INT NULL,
  `diputuskan_at` DATETIME NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_dispute_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`),
  CONSTRAINT `fk_dispute_pelapor` FOREIGN KEY (`pelapor_id`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_dispute_admin` FOREIGN KEY (`diputuskan_oleh`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Table structure for `withdrawals`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `withdrawals`;
CREATE TABLE `withdrawals` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `driver_id` INT NOT NULL,
  `user_id` INT NOT NULL,
  `nominal` DECIMAL(12,2) NOT NULL,
  `bank_nama` VARCHAR(100) NOT NULL,
  `nomor_rekening` VARCHAR(100) NOT NULL,
  `nama_rekening` VARCHAR(150) NOT NULL,
  `status` ENUM('PENDING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
  `alasan_admin` TEXT NULL,
  `processed_by` INT NULL,
  `processed_at` DATETIME NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_withdraw_driver` FOREIGN KEY (`driver_id`) REFERENCES `driver_profiles` (`id`),
  CONSTRAINT `fk_withdraw_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_withdraw_admin` FOREIGN KEY (`processed_by`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Table structure for `reviews`
-- --------------------------------------------------------
DROP TABLE IF EXISTS `reviews`;
CREATE TABLE `reviews` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `order_id` INT NOT NULL UNIQUE,
  `layanan` ENUM('ojek', 'jastip') NOT NULL,
  `driver_id` INT NOT NULL,
  `user_id` INT NOT NULL,
  `bintang` INT NOT NULL CHECK (`bintang` >= 1 AND `bintang` <= 5),
  `ulasan` TEXT NULL,
  `created_at` DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_reviews_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`),
  CONSTRAINT `fk_reviews_driver` FOREIGN KEY (`driver_id`) REFERENCES `driver_profiles` (`id`),
  CONSTRAINT `fk_reviews_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

SET FOREIGN_KEY_CHECKS = 1;

-- ========================================================
-- DUMP DATA ROWS (SEED DATA)
-- ========================================================

SET FOREIGN_KEY_CHECKS = 0;

-- Dumping data for table `zones` (3 rows)
INSERT INTO `zones` (`id`, `kode`, `nama`, `deskripsi`, `tarif_dasar`, `tarif_per_km`, `tarif_min_ojek`, `upah_min_jastip`, `jarak_maks_km`, `center_lat`, `center_lng`, `radius_km`, `created_at`) VALUES
(1, 'ZONA-A', 'Zona Kampus Pusat & GKU', 'Area perkuliahan utama, Rektorat, Perpustakaan, dan Labtek', 3000, 2000, 5000, 3000, 3.5, -6.8915, 107.6106, 2, '2026-11-06 02:01:36'),
(2, 'ZONA-B', 'Zona Asrama & Olahraga', 'Kawasan asrama mahasiswa, sarana olahraga, dan fasilitas hunian', 3500, 2200, 5500, 3000, 4, -6.8945, 107.6145, 2.5, '2026-11-06 02:01:36'),
(3, 'ZONA-C', 'Zona Kuliner & Gerbang Selatan', 'Kantin pusat, pusat jajanan, kos-kosan sekitar, dan akses gerbang', 3000, 2000, 5000, 3000, 3.5, -6.889, 107.608, 2, '2026-11-06 02:01:36');

-- Dumping data for table `points` (9 rows)
INSERT INTO `points` (`id`, `zone_id`, `nama`, `tipe`, `lat`, `lng`, `deskripsi`, `terverifikasi`, `created_by_user_id`, `created_at`) VALUES
(1, 1, 'Gerbang Utama Depan', 'jemput_tujuan', -6.891, 107.61, 'Drop zone dekat pos satpam gerbang depan', 1, NULL, '2026-11-06 02:01:36'),
(2, 1, 'Gedung Kuliah Bersama (GKU) Barat', 'jemput_tujuan', -6.892, 107.611, 'Lobi lantai 1 dekat ATM center', 1, NULL, '2026-11-06 02:01:36'),
(3, 1, 'Perpustakaan Pusat', 'jemput_tujuan', -6.8915, 107.6118, 'Plaza depan tangga perpustakaan', 1, NULL, '2026-11-06 02:01:36'),
(4, 2, 'Asrama Mahasiswa Gedung A (Putra)', 'jemput_tujuan', -6.894, 107.614, 'Lobi parkir asrama putra', 1, NULL, '2026-11-06 02:01:36'),
(5, 2, 'Asrama Mahasiswa Gedung B (Putri)', 'jemput_tujuan', -6.895, 107.615, 'Gerbang penjagaan asrama putri', 1, NULL, '2026-11-06 02:01:36'),
(6, 3, 'Kantin Pusat / Foodcourt Utama', 'warung_sumber', -6.8895, 107.6085, 'Sentra kuliner kampus aneka tenant', 1, NULL, '2026-11-06 02:01:36'),
(7, 3, 'Ayam Geprek Baraya Kampus', 'warung_sumber', -6.8885, 107.6075, 'Warung geprek favorit mahasiswa murah & pedas', 1, NULL, '2026-11-06 02:01:36'),
(8, 3, 'Kopi Mahasiswa & Toast Corner', 'warung_sumber', -6.889, 107.609, 'Kopi kekinian dan aneka roti panggang', 1, NULL, '2026-11-06 02:01:36'),
(9, 3, 'Warteg Berkah Bahari Kampus', 'warung_sumber', -6.888, 107.607, 'Menu rumahan lengkap hemat', 1, NULL, '2026-11-06 02:01:36');

-- Dumping data for table `users` (8 rows)
INSERT INTO `users` (`id`, `email`, `nama`, `nim`, `fakultas`, `phone`, `avatar`, `role`, `saldo`, `saldo_ditahan`, `titik_pribadi_id`, `created_at`, `password_hash`) VALUES
(1, 'admin@kampus.ac.id', 'Admin KampusJek', 'ADM001', 'Biro Pengelola Kampus', '081122334455', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150', 'admin', 500000, 0, NULL, '2026-11-06 02:01:36', 'd8d8572a2ee399c1db36bae3c15eeb85:b0017ca91180c603f08d6c8f9b46ad3ed4476ff82255a35399df40d63ce1b633b741eff65723cad1330611323db0e1cae271064d527a73c9037ba4ad818f0b33'),
(2, 'budi.santoso@kampus.ac.id', 'Budi Santoso', '13521045', 'STEI ITB', '081298765432', 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150', 'driver', 120000, 0, 4, '2026-11-06 02:01:36', 'd8d8572a2ee399c1db36bae3c15eeb85:b0017ca91180c603f08d6c8f9b46ad3ed4476ff82255a35399df40d63ce1b633b741eff65723cad1330611323db0e1cae271064d527a73c9037ba4ad818f0b33'),
(3, 'siti.aminah@kampus.ac.id', 'Siti Aminah', '13521088', 'SBM', '081345678901', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150', 'mahasiswa', 65000, 0, 5, '2026-11-06 02:01:36', 'd8d8572a2ee399c1db36bae3c15eeb85:b0017ca91180c603f08d6c8f9b46ad3ed4476ff82255a35399df40d63ce1b633b741eff65723cad1330611323db0e1cae271064d527a73c9037ba4ad818f0b33'),
(4, 'ilham.ramadhan@kampus.ac.id', 'Ilham Ramadhan', '13620012', 'FTMD', '081234567891', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150', 'driver', 78000, 0, NULL, '2026-11-06 02:01:36', 'd8d8572a2ee399c1db36bae3c15eeb85:b0017ca91180c603f08d6c8f9b46ad3ed4476ff82255a35399df40d63ce1b633b741eff65723cad1330611323db0e1cae271064d527a73c9037ba4ad818f0b33'),
(5, 'dimas.arya@kampus.ac.id', 'Dimas Arya Pratama', '13220044', 'STEI', '081234567892', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150', 'driver', 115000, 0, NULL, '2026-11-06 02:01:36', 'd8d8572a2ee399c1db36bae3c15eeb85:b0017ca91180c603f08d6c8f9b46ad3ed4476ff82255a35399df40d63ce1b633b741eff65723cad1330611323db0e1cae271064d527a73c9037ba4ad818f0b33'),
(6, 'reza.firmansyah@kampus.ac.id', 'Reza Firmansyah', '12821033', 'FITB', '081234567893', 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150', 'mahasiswa', 50000, 0, NULL, '2026-11-06 02:01:36', 'd8d8572a2ee399c1db36bae3c15eeb85:b0017ca91180c603f08d6c8f9b46ad3ed4476ff82255a35399df40d63ce1b633b741eff65723cad1330611323db0e1cae271064d527a73c9037ba4ad818f0b33'),
(7, 'fatir@gmail.com', 'fatir kausar', NULL, NULL, '085623145214', NULL, 'mahasiswa', 50000, 0, NULL, '2026-11-15 01:32:16', '3f66cf6683a59d9314e655dc4da02858:90c2ec150f8cefc743866d6be9b5c98e2706bda4417952ee52be734cc3f8014d03ddb17de0783f913c0ef3508e680bb53c37964f981fb59d665f576cf7441426'),
(8, 'mahasiswa.baru3277@gmail.com', 'Mahasiswa Baru 3277', NULL, NULL, '0812327700', NULL, 'mahasiswa', 50000, 0, NULL, '2026-11-15 03:07:42', '1ab6e6535c4248dfc3c3e8ef00f9e750:b75585817b55e1ba07ad39878dda29ee84051f29ba1ac1a148572c85e59f7851d0ea025afe5d654afca25f1f47670a80ef9ec997c813bb18d404413381f2254f');

-- Dumping data for table `driver_profiles` (4 rows)
INSERT INTO `driver_profiles` (`id`, `user_id`, `ktm_url`, `sim_url`, `stnk_url`, `foto_url`, `plat_nomor`, `kendaraan`, `status_verifikasi`, `alasan_verifikasi`, `ojek_aktif`, `jastip_aktif`, `status_online`, `jam_aktif_mulai`, `jam_aktif_selesai`, `area_layanan`, `custom_tarif_ojek_km`, `custom_upah_jastip`, `rating_ojek`, `count_rating_ojek`, `rating_jastip`, `count_rating_jastip`, `kapasitas_maks_ojek`, `kapasitas_maks_jastip`, `catatan_gagal_antar`, `created_at`) VALUES
(1, 4, NULL, NULL, NULL, NULL, 'D 4521 ABC', 'Honda Vario 125 Hitam (Helm KampusJek)', 'approved', 'Dokumen KTM, SIM C, dan STNK valid', 1, 1, 1, '07:30', '21:00', 'Seluruh Kampus & Asrama', NULL, NULL, 4.9, 28, 4.8, 15, 1, 5, 0, '2026-11-06 02:01:36'),
(2, 5, NULL, NULL, NULL, NULL, 'D 1899 XYZ', 'Yamaha NMAX Biru Doff', 'approved', 'Dokumen terverifikasi resmi oleh Biro Kemahasiswaan', 1, 1, 1, '08:00', '20:30', 'Seluruh Kampus', NULL, NULL, 4.8, 19, 5, 22, 1, 6, 0, '2026-11-06 02:01:36'),
(3, 6, NULL, NULL, NULL, NULL, 'D 3341 KLM', 'Honda Scoopy Merah', 'rejected', 'Dokumen tidak valid', 0, 0, 0, '09:00', '18:00', 'Area GKU & Rektorat', NULL, NULL, 5, 0, 5, 0, 1, 4, 0, '2026-11-06 02:01:36'),
(4, 2, 'https://images.unsplash.com/photo-1544717305-2782549b5136?w=400', 'https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?w=400', 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=400', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400', 'D 4321 KMP', 'Yamaha Fazzio Hybrid', 'approved', 'Dokumen KTM, SIM C, dan STNK telah diverifikasi valid oleh Admin Biro', 1, 1, 1, '07:00', '21:00', 'Ganesha & ITB Jatinangor', NULL, NULL, 5, 1, 5, 1, 1, 5, 0, '2026-11-06 02:35:08');

-- Dumping data for table `catalog_items` (6 rows)
INSERT INTO `catalog_items` (`id`, `driver_id`, `warung_point_id`, `nama_item`, `kategori`, `deskripsi`, `harga_beli`, `upah_jastip`, `slot_harian`, `slot_terpakai`, `foto_url`, `tersedia`, `created_at`) VALUES
(1, 1, 7, 'Ayam Geprek Sambal Korek + Nasi', 'Makanan', 'Ayam krispi gurih dengan sambal bawang segar level 1-5', 18000, 3000, 10, 2, 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?w=400', 1, '2026-11-06 02:01:36'),
(2, 1, 7, 'Ayam Geprek Keju Mozarella', 'Makanan', 'Ayam geprek berbalut keju lumer istimewa', 23000, 3500, 8, 1, 'https://images.unsplash.com/photo-1562967914-608f82629710?w=400', 1, '2026-11-06 02:01:36'),
(3, 1, 8, 'Es Kopi Susu Aren Kampus', 'Minuman', 'Espresso double shot dengan susu segar dan gula aren asli', 14000, 3000, 15, 3, 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=400', 1, '2026-11-06 02:01:36'),
(4, 2, 6, 'Nasi Goreng Spesial Babat/Ayam', 'Makanan', 'Nasi goreng gurih khas kantin tengah lengkap telur ceplok', 16000, 3000, 12, 1, 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=400', 1, '2026-11-06 02:01:36'),
(5, 2, 9, 'Paket Nasi Warteg Bahari (Ayam + 2 Sayur)', 'Makanan', 'Nasi putih pulen, ayam goreng rempah, orek tempe, tumis buncis', 17000, 3000, 20, 4, 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400', 1, '2026-11-06 02:01:36'),
(6, 2, 8, 'Croissant Coklat Keju Panggang', 'Snack', 'Roti pastry renyah hangat fresh oven', 15000, 3000, 10, 0, 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400', 1, '2026-11-06 02:01:36');

-- Dumping data for table `orders` (3 rows)
INSERT INTO `orders` (`id`, `order_number`, `layanan`, `user_id`, `driver_id`, `status`, `pickup_point_id`, `destination_point_id`, `warung_point_id`, `jarak_km`, `tarif_dasar`, `tarif_jarak`, `harga_beli`, `upah_jastip`, `ongkir`, `total_harga`, `kode_unik_4_digit`, `foto_bukti_beli`, `catatan`, `expired_at`, `accepted_at`, `completed_at`, `created_at`) VALUES
(1, 'KJ-OJK-20261105-001', 'ojek', 2, 1, 'SELESAI', 1, 2, NULL, 1.2, 3000, 2400, 0, 0, 0, 5400, '4821', NULL, 'Tolong bawa helm ukuran L ya kak', NULL, NULL, '2026-11-05 02:01:36', '2026-11-05 01:31:36'),
(2, 'KJ-JST-20261105-002', 'jastip', 2, 2, 'SELESAI', 4, NULL, 7, 1.5, 3000, 3000, 18000, 3000, 6000, 27000, NULL, 'https://images.unsplash.com/photo-1554415707-9e49fe08854d?w=300', 'Sambal dipisah ya mas', NULL, NULL, '2026-11-05 20:01:36', '2026-11-05 19:01:36'),
(3, 'KJ-OJK-20261106-003', 'ojek', 3, 1, 'DITERIMA', 3, 5, NULL, 1.8, 3000, 3600, 0, 0, 0, 6600, '3700', NULL, NULL, '2026-11-06 02:03:36', NULL, NULL, '2026-11-06 01:58:36');

-- Dumping data for table `order_items` (1 rows)
INSERT INTO `order_items` (`id`, `order_id`, `catalog_item_id`, `nama_item`, `harga_beli`, `upah_jastip`, `jumlah`, `catatan`) VALUES
(1, 2, 1, 'Ayam Geprek Sambal Korek + Nasi', 18000, 3000, 1, 'Sambal dipisah');

-- Dumping data for table `order_status_logs` (8 rows)
INSERT INTO `order_status_logs` (`id`, `order_id`, `status_asal`, `status_tujuan`, `pelaku_id`, `pelaku_role`, `alasan`, `data_tambahan`, `created_at`) VALUES
(1, 1, 'DRAF', 'MENUNGGU_DRIVER', 2, 'mahasiswa', 'Pesanan dibuat mahasiswa, saldo ditahan Rp5.400', NULL, '2026-11-05 01:31:36'),
(2, 1, 'MENUNGGU_DRIVER', 'DITERIMA', 4, 'driver', 'Driver menerima pesanan dalam 45 detik', NULL, '2026-11-05 01:32:36'),
(3, 1, 'DITERIMA', 'DI_TITIK_JEMPUT', 4, 'driver', 'Driver sampai di Gerbang Utama', NULL, '2026-11-05 01:41:36'),
(4, 1, 'DI_TITIK_JEMPUT', 'DALAM_PERJALANAN', 2, 'mahasiswa', 'Validasi kode 4-digit berhasil: 4821', NULL, '2026-11-05 01:46:36'),
(5, 1, 'DALAM_PERJALANAN', 'SAMPAI', 4, 'driver', 'Driver tiba di GKU Barat', NULL, '2026-11-05 01:56:36'),
(6, 1, 'SAMPAI', 'SELESAI', 2, 'mahasiswa', 'Konfirmasi terima penumpang, saldo driver ditransfer Rp5.400', NULL, '2026-11-05 02:01:36'),
(7, 3, 'DRAF', 'MENUNGGU_DRIVER', 3, 'mahasiswa', 'Pesanan dibuat dari Perpustakaan Pusat ke Asrama Gedung B', NULL, '2026-11-06 01:58:36'),
(8, 3, 'MENUNGGU_DRIVER', 'DITERIMA', 4, 'driver', 'Driver menerima order perjalanan', NULL, '2026-11-06 01:59:36');

-- Dumping data for table `reviews` (2 rows)
INSERT INTO `reviews` (`id`, `order_id`, `layanan`, `driver_id`, `user_id`, `bintang`, `ulasan`, `created_at`) VALUES
(1, 1, 'ojek', 1, 2, 5, 'Sangat cepat dan ramah! Helm bersih dan wangi.', '2026-11-06 02:01:36'),
(2, 2, 'jastip', 2, 2, 5, 'Makanan masih hangat dan sambal terpisah rapi. Terima kasih mas!', '2026-11-06 02:01:36');

SET FOREIGN_KEY_CHECKS = 1;

-- ========================================================
-- End of MySQL Workbench Dump
-- ========================================================
