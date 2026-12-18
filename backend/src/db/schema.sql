-- KampusJek Database Schema (Projek Basis Data)
-- Compliant with PRD and DESIGN specifications

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT UNIQUE NOT NULL,
  nama TEXT NOT NULL,
  nim TEXT,
  fakultas TEXT,
  phone TEXT NOT NULL,
  avatar TEXT,
  role TEXT NOT NULL DEFAULT 'mahasiswa', -- 'mahasiswa', 'driver', 'admin'
  saldo REAL NOT NULL DEFAULT 50000.0,
  saldo_ditahan REAL NOT NULL DEFAULT 0.0,
  password_hash TEXT,
  titik_pribadi_id INTEGER REFERENCES points(id),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS zones (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kode TEXT UNIQUE NOT NULL,
  nama TEXT NOT NULL,
  deskripsi TEXT,
  tarif_dasar REAL NOT NULL DEFAULT 3000.0,
  tarif_per_km REAL NOT NULL DEFAULT 2000.0,
  tarif_min_ojek REAL NOT NULL DEFAULT 5000.0,
  upah_min_jastip REAL NOT NULL DEFAULT 3000.0,
  jarak_maks_km REAL NOT NULL DEFAULT 4.0,
  center_lat REAL NOT NULL,
  center_lng REAL NOT NULL,
  radius_km REAL NOT NULL DEFAULT 2.5,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS points (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  zone_id INTEGER REFERENCES zones(id) ON DELETE SET NULL,
  nama TEXT NOT NULL,
  tipe TEXT NOT NULL DEFAULT 'jemput_tujuan', -- 'jemput_tujuan', 'warung_sumber'
  lat REAL NOT NULL,
  lng REAL NOT NULL,
  deskripsi TEXT,
  terverifikasi INTEGER NOT NULL DEFAULT 1,
  created_by_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS driver_profiles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  ktm_url TEXT,
  sim_url TEXT,
  stnk_url TEXT,
  foto_url TEXT,
  plat_nomor TEXT,
  kendaraan TEXT DEFAULT 'Honda Beat',
  status_verifikasi TEXT NOT NULL DEFAULT 'approved', -- 'pending', 'approved', 'rejected'
  alasan_verifikasi TEXT,
  ojek_aktif INTEGER NOT NULL DEFAULT 1,
  jastip_aktif INTEGER NOT NULL DEFAULT 1,
  status_online INTEGER NOT NULL DEFAULT 1,
  jam_aktif_mulai TEXT DEFAULT '07:00',
  jam_aktif_selesai TEXT DEFAULT '21:00',
  area_layanan TEXT DEFAULT 'Seluruh Kampus',
  custom_tarif_ojek_km REAL,
  custom_upah_jastip REAL,
  rating_ojek REAL DEFAULT 5.0,
  count_rating_ojek INTEGER DEFAULT 1,
  rating_jastip REAL DEFAULT 5.0,
  count_rating_jastip INTEGER DEFAULT 1,
  kapasitas_maks_ojek INTEGER DEFAULT 1,
  kapasitas_maks_jastip INTEGER DEFAULT 5,
  catatan_gagal_antar INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS catalog_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  driver_id INTEGER NOT NULL REFERENCES driver_profiles(id) ON DELETE CASCADE,
  warung_point_id INTEGER NOT NULL REFERENCES points(id),
  nama_item TEXT NOT NULL,
  kategori TEXT DEFAULT 'Makanan',
  deskripsi TEXT,
  harga_beli REAL NOT NULL,
  upah_jastip REAL NOT NULL DEFAULT 3000.0,
  slot_harian INTEGER NOT NULL DEFAULT 10,
  slot_terpakai INTEGER NOT NULL DEFAULT 0,
  foto_url TEXT,
  tersedia INTEGER NOT NULL DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_number TEXT UNIQUE NOT NULL,
  layanan TEXT NOT NULL, -- 'ojek', 'jastip'
  user_id INTEGER NOT NULL REFERENCES users(id),
  driver_id INTEGER NOT NULL REFERENCES driver_profiles(id),
  status TEXT NOT NULL DEFAULT 'MENUNGGU_DRIVER',
  -- Status flow Ojek: DRAF -> MENUNGGU_DRIVER -> DITERIMA -> DI_TITIK_JEMPUT -> DALAM_PERJALANAN -> SAMPAI -> SELESAI
  -- Status flow Jastip: DRAF -> MENUNGGU_DRIVER -> DITERIMA -> SUDAH_DIBELI -> DALAM_PENGANTARAN -> SAMPAI -> SELESAI
  -- Terminal states: BATAL, SENGKETA
  pickup_point_id INTEGER NOT NULL REFERENCES points(id),
  destination_point_id INTEGER REFERENCES points(id), -- for ojek
  warung_point_id INTEGER REFERENCES points(id), -- for jastip
  jarak_km REAL NOT NULL,
  tarif_dasar REAL NOT NULL,
  tarif_jarak REAL NOT NULL,
  harga_beli REAL NOT NULL DEFAULT 0.0,
  upah_jastip REAL NOT NULL DEFAULT 0.0,
  ongkir REAL NOT NULL DEFAULT 0.0,
  total_harga REAL NOT NULL,
  kode_unik_4_digit TEXT,
  foto_bukti_beli TEXT,
  catatan TEXT,
  expired_at DATETIME,
  accepted_at DATETIME,
  completed_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  catalog_item_id INTEGER REFERENCES catalog_items(id),
  nama_item TEXT NOT NULL,
  harga_beli REAL NOT NULL,
  upah_jastip REAL NOT NULL,
  jumlah INTEGER NOT NULL DEFAULT 1,
  catatan TEXT
);

CREATE TABLE IF NOT EXISTS order_status_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  status_asal TEXT,
  status_tujuan TEXT NOT NULL,
  pelaku_id INTEGER REFERENCES users(id),
  pelaku_role TEXT,
  alasan TEXT,
  data_tambahan TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS wallet_transactions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id),
  order_id INTEGER REFERENCES orders(id),
  tipe TEXT NOT NULL, -- 'TOPUP', 'TAHAN', 'LEPAS', 'REFUND', 'PENDAPATAN', 'PENARIKAN'
  nominal REAL NOT NULL,
  saldo_sebelum REAL NOT NULL,
  saldo_sesudah REAL NOT NULL,
  keterangan TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS disputes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER UNIQUE NOT NULL REFERENCES orders(id),
  pelapor_id INTEGER NOT NULL REFERENCES users(id),
  alasan TEXT NOT NULL,
  bukti_url TEXT,
  status TEXT NOT NULL DEFAULT 'MENUNGGU_KEPUTUSAN', -- 'MENUNGGU_KEPUTUSAN', 'REFUND_PENUH', 'REFUND_SEBAGIAN', 'DITERUSKAN', 'DITOLAK'
  nominal_refund REAL DEFAULT 0.0,
  keputusan_admin TEXT,
  alasan_admin TEXT,
  diputuskan_oleh INTEGER REFERENCES users(id),
  diputuskan_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS withdrawals (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  driver_id INTEGER NOT NULL REFERENCES driver_profiles(id),
  user_id INTEGER NOT NULL REFERENCES users(id),
  nominal REAL NOT NULL,
  bank_nama TEXT NOT NULL,
  nomor_rekening TEXT NOT NULL,
  nama_rekening TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'PENDING', -- 'PENDING', 'APPROVED', 'REJECTED'
  alasan_admin TEXT,
  processed_by INTEGER REFERENCES users(id),
  processed_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER UNIQUE NOT NULL REFERENCES orders(id),
  layanan TEXT NOT NULL, -- 'ojek', 'jastip'
  driver_id INTEGER NOT NULL REFERENCES driver_profiles(id),
  user_id INTEGER NOT NULL REFERENCES users(id),
  bintang INTEGER NOT NULL CHECK (bintang >= 1 AND bintang <= 5),
  ulasan TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for optimal querying & performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_driver ON orders(driver_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_catalog_driver ON catalog_items(driver_id);
CREATE INDEX IF NOT EXISTS idx_status_logs_order ON order_status_logs(order_id);
CREATE INDEX IF NOT EXISTS idx_wallet_user ON wallet_transactions(user_id);

