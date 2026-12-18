# PusJek: Ojek & Jastip Mahasiswa

Aplikasi Super-App Transportasi dan Titip-Beli Mahasiswa Kampus berbasis **Node.js + Express.js** (Backend Dual-Mode SQLite & MySQL) dan **React Native Expo** (Mobile App Frontend). Diimplementasikan secara penuh berdasarkan spesifikasi **PRD** dan **DESIGN.md**.

---

## 🎨 Desain & Identitas Visual (Sesuai DESIGN.md)

- **Palet Warna**:
  - Teal Utama: `#1F8A82` (Tombol primer, header, active tabs)
  - Oranye Aksen: `#F26B4B` (Layanan Jastip, badge penting)
  - Kuning Highlight: `#F9B233` (Layanan Ojek, saldo, cashback)
  - Latar Hangat: `#FFF8F0` (Krem hangat ramah mahasiswa)
  - Teks Tinta: `#12254A` (Biru tua kontras tinggi)
- **Tampilan Splash & Loading Resmi PusJek**: Identitas visual emblem motor + jastip saat aplikasi dimuat di HP.
- **Dua Layanan Setara**: Ojek Mahasiswa dan Jastip Makanan berdampingan di beranda tanpa perlu berganti akun.
- **Satu Akun, Tiga Wajah**: Mahasiswa dapat berganti menjadi Driver atau Admin Kampus melalui pengalih peran di header atau menu profil (`PRD FR-AUTH-02`).

---

## 🗺️ Peta Interaktif ala Gojek (`GojekMapView`)

- **Rendering Lintas Platform**: Menggunakan Leaflet OpenStreetMap CartoDB Voyager tiles via WebView (Android/iOS) dan iframe (Web) yang ringan, cepat, dan 100% gratis tanpa API key berbayar.
- **Radar Driver Kampus**: Menampilkan posisi motor driver aktif di sekitar area kampus (ITB Ganesha, Gerbang Utama, Perpustakaan, dsb).
- **Rute Titik Jemput & Tujuan**: Pin penjemputan hijau 🟢, pin tujuan oranye 🔴, dan garis lintasan rute putus-putus teal.
- **Live Driver Tracking**: Pelacakan posisi motor driver yang bergerak real-time saat pesanan berstatus `DITERIMA`, `DI_TITIK_JEMPUT`, `DALAM_PERJALANAN`, dan `DALAM_PENGANTARAN`.

---

## 🛵 Pendaftaran Mitra Driver ala Gojek & Panel Verifikasi ACC

1. **Alur Pendaftaran Mitra Driver Mahasiswa (`DriverRegistrationModal`)**:
   - Mahasiswa membuka tab **Akun** ➔ klik **Pendaftaran Mitra Driver**.
   - Mengisi data kendaraan (Merk motor, tipe, nomor plat polisi, area layanan).
   - Mengunggah foto berkas identitas resmi:
     - 🎓 **Foto KTM** (Kartu Tanda Mahasiswa aktif)
     - 🪪 **Foto SIM C**
     - 📄 **Foto STNK Motor**
     - 🛵 **Foto Motor / Driver**
   - Status pendaftaran: `Menunggu ACC Admin` (Pending), `Disetujui` (Approved), atau `Ditolak` (Rejected). Mahasiswa dapat mengajukan ulang berkas jika sebelumnya ditolak.

2. **Panel Admin Verifikasi & ACC Driver (`AdminDashboardView`)**:
   - Filter pelamar: **Semua Pelamar**, **Menunggu ACC (Pending)**, **Disetujui**, **Ditolak**.
   - Preview thumbnail berkas kartu KTM, SIM, dan STNK dengan modal Lightbox pembesar foto.
   - Tombol **ACC / Setujui Driver**: Otomatis menyetujui driver, mengaktifkan status driver online dan mengupdate role akun menjadi Driver.
   - Tombol **Tolak**: Menolak pengajuan dengan mencantumkan alasan verifikasi resmi bagi pendaftar.

---

## 🗄️ Arsitektur Basis Data Dual-Mode (SQLite & MySQL)

Sistem mendukung 2 mode database secara transparan:
1. **Mode Utama / Fallback**: SQLite lokal (`backend/database.sqlite`) dengan WAL mode & ACID compliance.
2. **Mode MySQL Server**: Terhubung langsung ke MySQL port 3306 (database `pusjek`).
3. **Ekspor ke MySQL Workbench**: Telah tersedia file dump SQL lengkap di `backend/pusjek_mysql_dump.sql` yang siap langsung di-import ke MySQL Workbench.

### 12 Tabel Relasional:
1. **`users`**: Data mahasiswa, NIM, fakultas, nomor HP tersamar, role (`mahasiswa`, `driver`, `admin`), saldo & saldo ditahan.
2. **`driver_profiles`**: Data verifikasi SIM/KTM/STNK, kendaraan, plat nomor, rating terpisah (`rating_ojek`, `rating_jastip`), jam aktif, toggle sakelar layanan, kapasitas sisa.
3. **`zones`**: Zona wilayah kampus (`ZONA-A`, `ZONA-B`, `ZONA-C`), koordinat pusat, radius, batas tarif dasar, tarif/km, tarif minimum ojek, upah minimum jastip, jarak maksimum.
4. **`points`**: Titik koordinat terverifikasi (Titik jemput/tujuan & Warung sumber makanan jastip) dengan validasi radius layanan (`PRD FR-ZONE-04`, `BR-01`).
5. **`catalog_items`**: Menu makanan jastip milik driver, harga beli asli di warung, upah jastip, slot kuota harian, status ketersediaan.
6. **`orders`**: Transaksi pemesanan ojek & jastip dengan status state-machine dan koordinat peta (`pickup_lat`, `pickup_lng`, `dest_lat`, `dest_lng`):
   - **Ojek**: `DRAF` ➔ `MENUNGGU_DRIVER` ➔ `DITERIMA` ➔ `DI_TITIK_JEMPUT` ➔ `DALAM_PERJALANAN` ➔ `SAMPAI` ➔ `SELESAI`
   - **Jastip**: `DRAF` ➔ `MENUNGGU_DRIVER` ➔ `DITERIMA` ➔ `SUDAH_DIBELI` ➔ `DALAM_PENGANTARAN` ➔ `SAMPAI` ➔ `SELESAI`
   - **Terminal**: `BATAL`, `SENGKETA`
7. **`order_items`**: Rincian item menu makanan jastip per pesanan.
8. **`order_status_logs`**: **Jejak Audit Append-Only** (`PRD FR-AUD-01`, `FR-AUD-02`). Mencatat waktu, status asal, status tujuan, pelaku, dan alasan. Bersifat *read-only* dan tidak dapat dihapus/diubah bahkan oleh admin.
9. **`wallet_transactions`**: Mutasi saldo atomik (`TOPUP`, `TAHAN`, `LEPAS`, `REFUND`, `PENDAPATAN`, `PENARIKAN`).
10. **`disputes`**: Manajemen sengketa pesanan dibekukan untuk investigasi admin (Keputusan: `REFUND_PENUH`, `REFUND_SEBAGIAN`, `DITERUSKAN`).
11. **`withdrawals`**: Pengajuan pencairan saldo pendapatan driver dan verifikasi transfer admin.
12. **`reviews`**: Rating 1-5 bintang dan ulasan terpisah untuk ojek dan jastip.

---

## 🚀 Fitur Unggulan Sesuai PRD

- **Harga Terkunci (Locked Price)**: Tarif dihitung transparan dari koordinat dan parameter zona resmi, dikunci saat driver menerima (`FR-PRC-03`).
- **Penahanan Saldo Otomatis**: Saldo mahasiswa ditahan saat memesan dan dikembalikan utuh otomatis jika driver menolak atau waktu habis 2 menit (`FR-BAL-01`, `FR-OJK-03`).
- **Hitung Mundur Respon Driver 2:00**: Driver memiliki waktu 2 menit untuk menerima atau menolak pesanan (`DESIGN 3.9`).
- **Kode Unik 4 Digit**: Penumpang memasukkan / memperlihatkan kode 4 digit saat naik ojek; driver memvalidasi kode untuk memulai perjalanan (`FR-OJK-05`, `DESIGN 3.10`).
- **Bukti Struk Jastip**: Driver mengunggah bukti struk pembelian saat belanja di warung (`FR-JST-04`, `DESIGN 3.11`).
- **Konfirmasi Terima Wajib**: Saldo driver bertambah hanya setelah mahasiswa menekan tombol "Konfirmasi Terima" (`BR-07`).
- **Pengendalian Sengketa**: Jika timbul masalah, pesanan dibekukan dalam status `SENGKETA` untuk diputuskan oleh admin kampus (`FR-DSP-01`).
- **6 Laporan & Analitik Admin**: Peringkat driver tercepat, tren ojek per jam ramai, menu jastip paling laris, rekap zona tersibuk, perbandingan omzet ojek vs jastip, serta analitik pembatalan (`PRD Bagian 10`).

---

## 📱 Panduan Menjalankan Aplikasi

### 1. Backend (Node.js + Express)
Backend berjalan pada port **5050**:
```bash
cd backend
npm install
node server.js
```
Endpoint Health Check: `http://localhost:5050/api/health`

### 2. Frontend (React Native Expo)
Untuk menjalankan frontend di HP Android (Expo Go), Emulator, atau Web Browser:
```bash
cd frontend
npm install

# Jalankan Metro bundler Expo (Tekan 'w' untuk web, scan QR via Expo Go di Android)
npx expo start -c
```

> **Catatan Jaringan HP Fisik**: Aplikasi secara otomatis mendeteksi alamat IP host Wi-Fi dari bundler Expo (`Constants.expoConfig.hostUri` / IP `10.157.182.164:5050`), sehingga aplikasi di HP fisik langsung dapat berkomunikasi dengan backend tanpa error network.

### 3. Ekspor ke MySQL Workbench
Untuk mengimpor database ke MySQL Workbench:
1. Buka MySQL Workbench dan buat schema bernama `pusjek`.
2. Klik menu **Server** ➔ **Data Import**.
3. Pilih opsi **Import from Self-Contained File** dan arahkan ke file:
   `e:\Projek Basis Data\backend\pusjek_mysql_dump.sql`
4. Klik **Start Import**. Seluruh 12 tabel dan data awal akan otomatis terisi.

---

## 👥 Akun Demo untuk Pengujian Cepat

Aplikasi telah dilengkapi fitur **Demo Bar** di bagian atas layar untuk berpindah akun secara instan:
1. **Budi Santoso** (`budi.santoso@kampus.ac.id`) - Mahasiswa STEI, Saldo Rp120.000
2. **Siti Aminah** (`siti.aminah@kampus.ac.id`) - Mahasiswa SBM, Saldo Rp65.000
3. **Ilham Ramadhan** (`ilham.ramadhan@kampus.ac.id`) - Driver Resmi Motor Vario 125 (Rating Ojek: 4.9, Jastip: 4.8)
4. **Dimas Arya Pratama** (`dimas.arya@kampus.ac.id`) - Driver Resmi Yamaha NMAX
5. **Admin PusJek** (`admin@kampus.ac.id`) - Biro Pengelola Kampus (Panel Admin Lengkap & Verifikasi Driver)
