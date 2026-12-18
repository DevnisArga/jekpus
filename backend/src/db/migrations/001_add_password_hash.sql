-- ==============================================================
-- KampusJek Database Migration
-- File: 001_add_password_hash.sql
-- Tujuan: Menambahkan kolom password_hash ke tabel users dan
--         mengisi default password untuk akun bawaan.
-- Aman dijalankan di phpMyAdmin (idempotent / tidak error jika sudah ada).
-- ==============================================================

USE `kampusjek`;

-- 1. Tambah kolom password_hash jika belum ada
SET @dbname = DATABASE();
SET @tablename = "users";
SET @columnname = "password_hash";
SET @preparedStatement = (SELECT IF(
  (
    SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS
    WHERE
      TABLE_SCHEMA = @dbname
      AND TABLE_NAME = @tablename
      AND COLUMN_NAME = @columnname
  ) > 0,
  "SELECT 1",
  "ALTER TABLE users ADD COLUMN password_hash VARCHAR(255) NULL AFTER phone"
));
PREPARE alterIfNotExists FROM @preparedStatement;
EXECUTE alterIfNotExists;
DEALLOCATE PREPARE alterIfNotExists;

-- 2. Set default password ('password123') untuk pengguna yang belum memiliki password_hash
UPDATE `users`
SET `password_hash` = '06ecf5810f05409a9d9256572714de45:1b3d7873c6db282d4becf01f8399eadd83cd2a0e4fdc964607db8d37ba390ed974b8ac9b12cddcfd28079e3c30454471090efa2997b66486200773351b73a180'
WHERE `password_hash` IS NULL;

