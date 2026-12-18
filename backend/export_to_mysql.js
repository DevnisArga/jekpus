// Script to dump SQLite database to MySQL Workbench compatible SQL dump
const fs = require('fs');
const path = require('path');
const { all } = require('./src/config/db');

async function exportToMySQL() {
  console.log('Generating MySQL Workbench export dump...');

  let sql = `-- ========================================================
-- PusJek Database Dump for MySQL Workbench
-- Generated for: Projek Basis Data
-- Target Database: MySQL 8.0+ / MariaDB
-- ========================================================

CREATE DATABASE IF NOT EXISTS \`pusjek\` 
  DEFAULT CHARACTER SET utf8mb4 
  COLLATE utf8mb4_unicode_ci;

USE \`pusjek\`;

SET FOREIGN_KEY_CHECKS = 0;

-- --------------------------------------------------------
-- Table structure for \`users\`
-- --------------------------------------------------------
DROP TABLE IF EXISTS \`users\`;
CREATE TABLE \`users\` (
  \`id\` INT AUTO_INCREMENT PRIMARY KEY,
  \`email\` VARCHAR(191) NOT NULL UNIQUE,
  \`nama\` VARCHAR(255) NOT NULL,
  \`nim\` VARCHAR(50) NULL,
  \`fakultas\` VARCHAR(100) NULL,
  \`phone\` VARCHAR(50) NOT NULL,
  \`avatar\` VARCHAR(500) NULL,
  \`role\` ENUM('mahasiswa', 'driver', 'admin') NOT NULL DEFAULT 'mahasiswa',
  \`saldo\` DECIMAL(12,2) NOT NULL DEFAULT 50000.00,
  \`saldo_ditahan\` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  \`titik_pribadi_id\` INT NULL,
  \`created_at\` DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Table structure for \`zones\`
-- --------------------------------------------------------
DROP TABLE IF EXISTS \`zones\`;
CREATE TABLE \`zones\` (
  \`id\` INT AUTO_INCREMENT PRIMARY KEY,
  \`kode\` VARCHAR(50) NOT NULL UNIQUE,
  \`nama\` VARCHAR(255) NOT NULL,
  \`deskripsi\` TEXT NULL,
  \`tarif_dasar\` DECIMAL(10,2) NOT NULL DEFAULT 3000.00,
  \`tarif_per_km\` DECIMAL(10,2) NOT NULL DEFAULT 2000.00,
  \`tarif_min_ojek\` DECIMAL(10,2) NOT NULL DEFAULT 5000.00,
  \`upah_min_jastip\` DECIMAL(10,2) NOT NULL DEFAULT 3000.00,
  \`jarak_maks_km\` DECIMAL(5,2) NOT NULL DEFAULT 4.00,
  \`center_lat\` DECIMAL(10,6) NOT NULL,
  \`center_lng\` DECIMAL(10,6) NOT NULL,
  \`radius_km\` DECIMAL(5,2) NOT NULL DEFAULT 2.50,
  \`created_at\` DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Table structure for \`points\`
-- --------------------------------------------------------
DROP TABLE IF EXISTS \`points\`;
CREATE TABLE \`points\` (
  \`id\` INT AUTO_INCREMENT PRIMARY KEY,
  \`zone_id\` INT NULL,
  \`nama\` VARCHAR(255) NOT NULL,
  \`tipe\` ENUM('jemput_tujuan', 'warung_sumber') NOT NULL DEFAULT 'jemput_tujuan',
  \`lat\` DECIMAL(10,6) NOT NULL,
  \`lng\` DECIMAL(10,6) NOT NULL,
  \`deskripsi\` TEXT NULL,
  \`terverifikasi\` TINYINT(1) NOT NULL DEFAULT 1,
  \`created_by_user_id\` INT NULL,
  \`created_at\` DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT \`fk_points_zone\` FOREIGN KEY (\`zone_id\`) REFERENCES \`zones\` (\`id\`) ON DELETE SET NULL,
  CONSTRAINT \`fk_points_user\` FOREIGN KEY (\`created_by_user_id\`) REFERENCES \`users\` (\`id\`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Add foreign key from users.titik_pribadi_id to points.id
ALTER TABLE \`users\`
  ADD CONSTRAINT \`fk_users_titik_pribadi\` 
  FOREIGN KEY (\`titik_pribadi_id\`) REFERENCES \`points\` (\`id\`) ON DELETE SET NULL;

-- --------------------------------------------------------
-- Table structure for \`driver_profiles\`
-- --------------------------------------------------------
DROP TABLE IF EXISTS \`driver_profiles\`;
CREATE TABLE \`driver_profiles\` (
  \`id\` INT AUTO_INCREMENT PRIMARY KEY,
  \`user_id\` INT NOT NULL UNIQUE,
  \`ktm_url\` VARCHAR(500) NULL,
  \`sim_url\` VARCHAR(500) NULL,
  \`stnk_url\` VARCHAR(500) NULL,
  \`foto_url\` VARCHAR(500) NULL,
  \`plat_nomor\` VARCHAR(50) NULL,
  \`kendaraan\` VARCHAR(100) DEFAULT 'Honda Beat',
  \`status_verifikasi\` ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'approved',
  \`alasan_verifikasi\` TEXT NULL,
  \`ojek_aktif\` TINYINT(1) NOT NULL DEFAULT 1,
  \`jastip_aktif\` TINYINT(1) NOT NULL DEFAULT 1,
  \`status_online\` TINYINT(1) NOT NULL DEFAULT 1,
  \`jam_aktif_mulai\` VARCHAR(20) DEFAULT '07:00',
  \`jam_aktif_selesai\` VARCHAR(20) DEFAULT '21:00',
  \`area_layanan\` VARCHAR(255) DEFAULT 'Seluruh Kampus',
  \`custom_tarif_ojek_km\` DECIMAL(10,2) NULL,
  \`custom_upah_jastip\` DECIMAL(10,2) NULL,
  \`rating_ojek\` DECIMAL(3,2) DEFAULT 5.00,
  \`count_rating_ojek\` INT DEFAULT 1,
  \`rating_jastip\` DECIMAL(3,2) DEFAULT 5.00,
  \`count_rating_jastip\` INT DEFAULT 1,
  \`kapasitas_maks_ojek\` INT DEFAULT 1,
  \`kapasitas_maks_jastip\` INT DEFAULT 5,
  \`catatan_gagal_antar\` INT DEFAULT 0,
  \`created_at\` DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT \`fk_driver_user\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\` (\`id\`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Table structure for \`catalog_items\`
-- --------------------------------------------------------
DROP TABLE IF EXISTS \`catalog_items\`;
CREATE TABLE \`catalog_items\` (
  \`id\` INT AUTO_INCREMENT PRIMARY KEY,
  \`driver_id\` INT NOT NULL,
  \`warung_point_id\` INT NOT NULL,
  \`nama_item\` VARCHAR(255) NOT NULL,
  \`kategori\` VARCHAR(100) DEFAULT 'Makanan',
  \`deskripsi\` TEXT NULL,
  \`harga_beli\` DECIMAL(10,2) NOT NULL,
  \`upah_jastip\` DECIMAL(10,2) NOT NULL DEFAULT 3000.00,
  \`slot_harian\` INT NOT NULL DEFAULT 10,
  \`slot_terpakai\` INT NOT NULL DEFAULT 0,
  \`foto_url\` VARCHAR(500) NULL,
  \`tersedia\` TINYINT(1) NOT NULL DEFAULT 1,
  \`created_at\` DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT \`fk_catalog_driver\` FOREIGN KEY (\`driver_id\`) REFERENCES \`driver_profiles\` (\`id\`) ON DELETE CASCADE,
  CONSTRAINT \`fk_catalog_warung\` FOREIGN KEY (\`warung_point_id\`) REFERENCES \`points\` (\`id\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Table structure for \`orders\`
-- --------------------------------------------------------
DROP TABLE IF EXISTS \`orders\`;
CREATE TABLE \`orders\` (
  \`id\` INT AUTO_INCREMENT PRIMARY KEY,
  \`order_number\` VARCHAR(100) NOT NULL UNIQUE,
  \`layanan\` ENUM('ojek', 'jastip') NOT NULL,
  \`user_id\` INT NOT NULL,
  \`driver_id\` INT NOT NULL,
  \`status\` ENUM('DRAF', 'MENUNGGU_DRIVER', 'DITERIMA', 'DI_TITIK_JEMPUT', 'DALAM_PERJALANAN', 'SUDAH_DIBELI', 'DALAM_PENGANTARAN', 'SAMPAI', 'SELESAI', 'BATAL', 'SENGKETA') NOT NULL DEFAULT 'MENUNGGU_DRIVER',
  \`pickup_point_id\` INT NOT NULL,
  \`destination_point_id\` INT NULL,
  \`warung_point_id\` INT NULL,
  \`jarak_km\` DECIMAL(6,2) NOT NULL,
  \`tarif_dasar\` DECIMAL(10,2) NOT NULL,
  \`tarif_jarak\` DECIMAL(10,2) NOT NULL,
  \`harga_beli\` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  \`upah_jastip\` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  \`ongkir\` DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  \`total_harga\` DECIMAL(12,2) NOT NULL,
  \`kode_unik_4_digit\` VARCHAR(10) NULL,
  \`foto_bukti_beli\` VARCHAR(500) NULL,
  \`catatan\` TEXT NULL,
  \`expired_at\` DATETIME NULL,
  \`accepted_at\` DATETIME NULL,
  \`completed_at\` DATETIME NULL,
  \`created_at\` DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT \`fk_orders_user\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\` (\`id\`),
  CONSTRAINT \`fk_orders_driver\` FOREIGN KEY (\`driver_id\`) REFERENCES \`driver_profiles\` (\`id\`),
  CONSTRAINT \`fk_orders_pickup\` FOREIGN KEY (\`pickup_point_id\`) REFERENCES \`points\` (\`id\`),
  CONSTRAINT \`fk_orders_dest\` FOREIGN KEY (\`destination_point_id\`) REFERENCES \`points\` (\`id\`),
  CONSTRAINT \`fk_orders_warung\` FOREIGN KEY (\`warung_point_id\`) REFERENCES \`points\` (\`id\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Table structure for \`order_items\`
-- --------------------------------------------------------
DROP TABLE IF EXISTS \`order_items\`;
CREATE TABLE \`order_items\` (
  \`id\` INT AUTO_INCREMENT PRIMARY KEY,
  \`order_id\` INT NOT NULL,
  \`catalog_item_id\` INT NULL,
  \`nama_item\` VARCHAR(255) NOT NULL,
  \`harga_beli\` DECIMAL(10,2) NOT NULL,
  \`upah_jastip\` DECIMAL(10,2) NOT NULL,
  \`jumlah\` INT NOT NULL DEFAULT 1,
  \`catatan\` TEXT NULL,
  CONSTRAINT \`fk_order_items_order\` FOREIGN KEY (\`order_id\`) REFERENCES \`orders\` (\`id\`) ON DELETE CASCADE,
  CONSTRAINT \`fk_order_items_catalog\` FOREIGN KEY (\`catalog_item_id\`) REFERENCES \`catalog_items\` (\`id\`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Table structure for \`order_status_logs\` (Audit Trail)
-- --------------------------------------------------------
DROP TABLE IF EXISTS \`order_status_logs\`;
CREATE TABLE \`order_status_logs\` (
  \`id\` INT AUTO_INCREMENT PRIMARY KEY,
  \`order_id\` INT NOT NULL,
  \`status_asal\` VARCHAR(50) NULL,
  \`status_tujuan\` VARCHAR(50) NOT NULL,
  \`pelaku_id\` INT NULL,
  \`pelaku_role\` VARCHAR(50) NULL,
  \`alasan\` TEXT NULL,
  \`data_tambahan\` JSON NULL,
  \`created_at\` DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT \`fk_logs_order\` FOREIGN KEY (\`order_id\`) REFERENCES \`orders\` (\`id\`) ON DELETE CASCADE,
  CONSTRAINT \`fk_logs_pelaku\` FOREIGN KEY (\`pelaku_id\`) REFERENCES \`users\` (\`id\`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Table structure for \`wallet_transactions\`
-- --------------------------------------------------------
DROP TABLE IF EXISTS \`wallet_transactions\`;
CREATE TABLE \`wallet_transactions\` (
  \`id\` INT AUTO_INCREMENT PRIMARY KEY,
  \`user_id\` INT NOT NULL,
  \`order_id\` INT NULL,
  \`tipe\` ENUM('TOPUP', 'TAHAN', 'LEPAS', 'REFUND', 'PENDAPATAN', 'PENARIKAN') NOT NULL,
  \`nominal\` DECIMAL(12,2) NOT NULL,
  \`saldo_sebelum\` DECIMAL(12,2) NOT NULL,
  \`saldo_sesudah\` DECIMAL(12,2) NOT NULL,
  \`keterangan\` TEXT NULL,
  \`created_at\` DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT \`fk_wallet_user\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\` (\`id\`),
  CONSTRAINT \`fk_wallet_order\` FOREIGN KEY (\`order_id\`) REFERENCES \`orders\` (\`id\`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Table structure for \`disputes\`
-- --------------------------------------------------------
DROP TABLE IF EXISTS \`disputes\`;
CREATE TABLE \`disputes\` (
  \`id\` INT AUTO_INCREMENT PRIMARY KEY,
  \`order_id\` INT NOT NULL UNIQUE,
  \`pelapor_id\` INT NOT NULL,
  \`alasan\` TEXT NOT NULL,
  \`bukti_url\` VARCHAR(500) NULL,
  \`status\` ENUM('MENUNGGU_KEPUTUSAN', 'REFUND_PENUH', 'REFUND_SEBAGIAN', 'DITERUSKAN', 'DITOLAK') NOT NULL DEFAULT 'MENUNGGU_KEPUTUSAN',
  \`nominal_refund\` DECIMAL(12,2) DEFAULT 0.00,
  \`keputusan_admin\` TEXT NULL,
  \`alasan_admin\` TEXT NULL,
  \`diputuskan_oleh\` INT NULL,
  \`diputuskan_at\` DATETIME NULL,
  \`created_at\` DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT \`fk_dispute_order\` FOREIGN KEY (\`order_id\`) REFERENCES \`orders\` (\`id\`),
  CONSTRAINT \`fk_dispute_pelapor\` FOREIGN KEY (\`pelapor_id\`) REFERENCES \`users\` (\`id\`),
  CONSTRAINT \`fk_dispute_admin\` FOREIGN KEY (\`diputuskan_oleh\`) REFERENCES \`users\` (\`id\`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Table structure for \`withdrawals\`
-- --------------------------------------------------------
DROP TABLE IF EXISTS \`withdrawals\`;
CREATE TABLE \`withdrawals\` (
  \`id\` INT AUTO_INCREMENT PRIMARY KEY,
  \`driver_id\` INT NOT NULL,
  \`user_id\` INT NOT NULL,
  \`nominal\` DECIMAL(12,2) NOT NULL,
  \`bank_nama\` VARCHAR(100) NOT NULL,
  \`nomor_rekening\` VARCHAR(100) NOT NULL,
  \`nama_rekening\` VARCHAR(150) NOT NULL,
  \`status\` ENUM('PENDING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'PENDING',
  \`alasan_admin\` TEXT NULL,
  \`processed_by\` INT NULL,
  \`processed_at\` DATETIME NULL,
  \`created_at\` DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT \`fk_withdraw_driver\` FOREIGN KEY (\`driver_id\`) REFERENCES \`driver_profiles\` (\`id\`),
  CONSTRAINT \`fk_withdraw_user\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\` (\`id\`),
  CONSTRAINT \`fk_withdraw_admin\` FOREIGN KEY (\`processed_by\`) REFERENCES \`users\` (\`id\`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Table structure for \`reviews\`
-- --------------------------------------------------------
DROP TABLE IF EXISTS \`reviews\`;
CREATE TABLE \`reviews\` (
  \`id\` INT AUTO_INCREMENT PRIMARY KEY,
  \`order_id\` INT NOT NULL UNIQUE,
  \`layanan\` ENUM('ojek', 'jastip') NOT NULL,
  \`driver_id\` INT NOT NULL,
  \`user_id\` INT NOT NULL,
  \`bintang\` INT NOT NULL CHECK (\`bintang\` >= 1 AND \`bintang\` <= 5),
  \`ulasan\` TEXT NULL,
  \`created_at\` DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT \`fk_reviews_order\` FOREIGN KEY (\`order_id\`) REFERENCES \`orders\` (\`id\`),
  CONSTRAINT \`fk_reviews_driver\` FOREIGN KEY (\`driver_id\`) REFERENCES \`driver_profiles\` (\`id\`),
  CONSTRAINT \`fk_reviews_user\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\` (\`id\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

SET FOREIGN_KEY_CHECKS = 1;
\n`;

  // Fetch data from SQLite and convert to INSERT statements
  const tables = [
    'zones',
    'points',
    'users',
    'driver_profiles',
    'catalog_items',
    'orders',
    'order_items',
    'order_status_logs',
    'wallet_transactions',
    'disputes',
    'withdrawals',
    'reviews'
  ];

  sql += `-- ========================================================\n`;
  sql += `-- DUMP DATA ROWS (SEED DATA)\n`;
  sql += `-- ========================================================\n\n`;
  sql += `SET FOREIGN_KEY_CHECKS = 0;\n\n`;

  for (const tbl of tables) {
    try {
      const rows = await all(`SELECT * FROM ${tbl}`);
      if (rows && rows.length > 0) {
        sql += `-- Dumping data for table \`${tbl}\` (${rows.length} rows)\n`;
        const columns = Object.keys(rows[0]).map(c => `\`${c}\``).join(', ');
        
        const valueRows = rows.map(r => {
          const vals = Object.values(r).map(v => {
            if (v === null || v === undefined) return 'NULL';
            if (typeof v === 'number') return v;
            // Escape strings
            const str = String(v).replace(/'/g, "\\'");
            return `'${str}'`;
          });
          return `(${vals.join(', ')})`;
        });

        sql += `INSERT INTO \`${tbl}\` (${columns}) VALUES\n${valueRows.join(',\n')};\n\n`;
      }
    } catch (e) {
      console.warn(`Could not dump data for table ${tbl}:`, e.message);
    }
  }

  sql += `SET FOREIGN_KEY_CHECKS = 1;\n\n`;
  sql += `-- ========================================================\n`;
  sql += `-- End of MySQL Workbench Dump\n`;
  sql += `-- ========================================================\n`;

  const outputPath = path.join(__dirname, '../pusjek_mysql_dump.sql');
  fs.writeFileSync(outputPath, sql, 'utf-8');
  console.log('✅ MySQL Dump file created successfully at:', outputPath);
  // Also keep kampusjek_mysql_dump.sql for backward compatibility
  const legacyPath = path.join(__dirname, '../kampusjek_mysql_dump.sql');
  fs.writeFileSync(legacyPath, sql, 'utf-8');
}

if (require.main === module) {
  exportToMySQL().then(() => process.exit(0)).catch(err => {
    console.error(err);
    process.exit(1);
  });
}

module.exports = { exportToMySQL };

