require('dotenv').config();
const path = require('path');
const mysql = require('mysql2/promise');
const sqlite3 = require('sqlite3').verbose();

const DB_HOST = process.env.DB_MYSQL_HOST || 'localhost';
const DB_PORT = parseInt(process.env.DB_MYSQL_PORT || '3306', 10);
const DB_USER = process.env.DB_MYSQL_USER || 'root';
const DB_PASSWORD = process.env.DB_MYSQL_PASSWORD !== undefined ? process.env.DB_MYSQL_PASSWORD : '';
const DB_NAME = process.env.DB_MYSQL_NAME || 'pusjek';
const SQLITE_PATH = path.resolve(__dirname, '../../database.sqlite');

let isUsingMySQL = false;
let mysqlPool = null;
let sqliteDb = null;

// Initialize SQLite fallback
function initSqlite() {
  sqliteDb = new sqlite3.Database(SQLITE_PATH, (err) => {
    if (err) {
      console.error('❌ Gagal membuka database SQLite fallback:', err.message);
    } else {
      console.log('📁 Menggunakan SQLite database di:', SQLITE_PATH);
    }
  });

  sqliteDb.serialize(() => {
    sqliteDb.run('PRAGMA foreign_keys = ON;');
    sqliteDb.run('PRAGMA journal_mode = WAL;');
  });
}

function createPoolWithPassword(password) {
  return mysql.createPool({
    host: DB_HOST,
    port: DB_PORT,
    user: DB_USER,
    password: password,
    database: DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    multipleStatements: true,
    dateStrings: true,
  });
}

// Inisialisasi koneksi: coba MySQL terlebih dahulu, jika gagal otomatis pakai SQLite
async function initConnection() {
  try {
    mysqlPool = createPoolWithPassword(DB_PASSWORD);
    const conn = await mysqlPool.getConnection();
    console.log(`✅ Berhasil terhubung ke database MySQL '${DB_NAME}' di ${DB_HOST}:${DB_PORT}`);
    conn.release();
    isUsingMySQL = true;
    await runInitialMigrations();
  } catch (err) {
    if (err.code === 'ER_ACCESS_DENIED_ERROR' && DB_PASSWORD !== '') {
      try {
        mysqlPool = createPoolWithPassword('');
        const conn = await mysqlPool.getConnection();
        console.log(`✅ Berhasil terhubung ke database MySQL '${DB_NAME}' (default XAMPP tanpa password)`);
        conn.release();
        isUsingMySQL = true;
        await runInitialMigrations();
        return;
      } catch (retryErr) {
        console.warn('⚠️ MySQL tidak dapat diakses, beralih ke SQLite...');
      }
    } else {
      console.warn('⚠️ Server MySQL port 3306 tidak merespons, beralih otomatis ke SQLite lokal...');
    }

    isUsingMySQL = false;
    initSqlite();
  }
}

async function runInitialMigrations() {
  if (!isUsingMySQL || !mysqlPool) return;
  try {
    const [cols] = await mysqlPool.query("SHOW COLUMNS FROM `users` LIKE 'password_hash'");
    if (cols.length === 0) {
      console.log('🔄 Menambahkan kolom password_hash ke tabel users di MySQL...');
      await mysqlPool.query('ALTER TABLE `users` ADD COLUMN `password_hash` VARCHAR(255) NULL AFTER `phone`');
    }
  } catch (err) {
    console.error('Migration notice:', err.message);
  }
}

initConnection();

/**
 * Mengambil 1 baris data (SELECT ... LIMIT 1)
 */
const get = async (sql, params = []) => {
  if (isUsingMySQL && mysqlPool) {
    const [rows] = await mysqlPool.query(sql, params);
    return rows && rows.length > 0 ? rows[0] : null;
  }

  // SQLite fallback
  return new Promise((resolve, reject) => {
    if (!sqliteDb) initSqlite();
    sqliteDb.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row || null);
    });
  });
};

/**
 * Mengambil banyak baris data (SELECT ...)
 */
const all = async (sql, params = []) => {
  if (isUsingMySQL && mysqlPool) {
    const [rows] = await mysqlPool.query(sql, params);
    return rows || [];
  }

  // SQLite fallback
  return new Promise((resolve, reject) => {
    if (!sqliteDb) initSqlite();
    sqliteDb.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows || []);
    });
  });
};

/**
 * Menjalankan perintah INSERT, UPDATE, DELETE
 * Mengembalikan objek konsisten: { id: insertId, changes: affectedRows }
 */
const run = async (sql, params = []) => {
  if (isUsingMySQL && mysqlPool) {
    const [result] = await mysqlPool.query(sql, params);
    return {
      id: result ? result.insertId : null,
      changes: result ? result.affectedRows : 0
    };
  }

  // SQLite fallback
  return new Promise((resolve, reject) => {
    if (!sqliteDb) initSqlite();
    sqliteDb.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve({ id: this.lastID, changes: this.changes });
    });
  });
};

/**
 * Menjalankan perintah SQL mentah
 */
const exec = async (sql) => {
  if (isUsingMySQL && mysqlPool) {
    await mysqlPool.query(sql);
  } else {
    return new Promise((resolve, reject) => {
      if (!sqliteDb) initSqlite();
      sqliteDb.exec(sql, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }
};

module.exports = {
  get isUsingMySQL() { return isUsingMySQL; },
  get,
  all,
  run,
  exec
};
