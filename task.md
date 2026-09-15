# Task List — AI Travel Assistant Rekomendasi Wisata Lampung

> Diturunkan dari `PRD.md` v1.0. Disusun per modul/fase agar bisa langsung dieksekusi tim dev. Checklist bisa dicentang sambil progres.

---

## Fase 0 — Setup & Perencanaan

- [ ] Inisialisasi repo (frontend + backend, monorepo atau terpisah)
- [ ] Setup project Node.js + REST API (Express/Nest, sesuai pilihan tim)
- [ ] Setup project frontend (HTML/CSS/JS + Bootstrap, atau framework pilihan)
- [ ] Setup database MySQL (dev, staging)
- [ ] Setup environment variables (.env) untuk koneksi DB, JWT secret, dll
- [ ] Setup linting/formatting (ESLint/Prettier)
- [ ] Setup struktur folder backend (routes, controllers, services, models)
- [ ] Setup dokumentasi API (Postman/Swagger)

---

## Fase 1 — Database & Knowledge Base (Ref: PRD §16–30)

### 1.1 Skema Database
- [ ] Buat tabel `kabupaten_kota` (15 data kab/kota Lampung sebagai seed data)
- [ ] Buat tabel `pengguna`
- [ ] Buat tabel `destinasi` (FK → kabupaten_kota)
- [ ] Buat tabel `kategori`
- [ ] Buat tabel `destinasi_kategori` (junction N:M)
- [ ] Buat tabel `aktivitas`
- [ ] Buat tabel `destinasi_aktivitas` (junction N:M)
- [ ] Buat tabel `fasilitas`
- [ ] Buat tabel `destinasi_fasilitas` (junction N:M)
- [ ] Buat tabel `gambar_destinasi`
- [ ] Buat tabel `preferensi_pengguna`
- [ ] Buat tabel `ulasan`
- [ ] Buat tabel `riwayat_rekomendasi`
- [ ] Buat tabel `aturan_rekomendasi`
- [ ] Buat tabel `fakta_destinasi`
- [ ] Definisikan seluruh foreign key & constraint sesuai relasi (§29)
- [ ] Buat migration script (mis. Sequelize/Knex/Prisma) untuk seluruh 15 tabel
- [ ] Buat seed data awal: kategori, aktivitas, fasilitas, kabupaten/kota
- [ ] Buat seed data dummy destinasi Lampung (minimal untuk testing rekomendasi)

### 1.2 Knowledge Base — Fakta & Aturan
- [ ] Rancang format penyimpanan fakta destinasi (atribut–nilai) di `fakta_destinasi`
- [ ] Rancang format kondisi & hasil aturan di `aturan_rekomendasi` (mis. JSON/DSL sederhana)
- [ ] Buat minimal 5–10 aturan awal (rule) berdasarkan contoh di PRD §7.2

---

## Fase 2 — Autentikasi & Profil Pengguna (Ref: PRD §9.1–9.3)

- [ ] **Backend:** Endpoint registrasi (nama, email, password → hash)
- [ ] **Backend:** Validasi input registrasi (email unik, format email, password minimal)
- [ ] **Backend:** Endpoint login (validasi email/password, generate session/JWT)
- [ ] **Backend:** Middleware autentikasi (protect route pengguna & admin)
- [ ] **Backend:** Endpoint get & update profil pengguna
- [ ] **Backend:** Role-based access control (pengguna vs admin)
- [ ] **Frontend:** Halaman registrasi
- [ ] **Frontend:** Halaman login
- [ ] **Frontend:** Halaman profil (lihat & edit nama, email, preferensi wisata, wilayah, aktivitas favorit)
- [ ] **Testing:** Unit test hashing password & validasi login

---

## Fase 3 — Preferensi Pengguna (Ref: PRD §9.4, §24)

- [ ] **Backend:** Endpoint simpan/ubah preferensi (jenis wisata, aktivitas, fasilitas, wilayah, durasi, anggaran, suasana)
- [ ] **Backend:** Endpoint get preferensi pengguna aktif
- [ ] **Frontend:** Form input preferensi (checkbox jenis wisata & aktivitas, dropdown wilayah, slider/input anggaran & durasi)
- [ ] **Frontend:** Validasi form preferensi sebelum submit

---

## Fase 4 — Data Destinasi & Data Pendukung (Ref: PRD §13, §17–23)

- [ ] **Backend:** CRUD `destinasi` (create, read, update, delete) — admin only
- [ ] **Backend:** CRUD `kategori` — admin only
- [ ] **Backend:** CRUD `aktivitas` — admin only
- [ ] **Backend:** CRUD `fasilitas` — admin only
- [ ] **Backend:** Endpoint assign kategori/aktivitas/fasilitas ke destinasi (junction tables)
- [ ] **Backend:** Upload & kelola `gambar_destinasi` (multi gambar per destinasi)
- [ ] **Backend:** Endpoint list destinasi (pagination)
- [ ] **Backend:** Endpoint detail destinasi (join kategori, aktivitas, fasilitas, gambar, rating, ulasan)
- [ ] **Backend:** Endpoint search destinasi (nama/kata kunci)
- [ ] **Backend:** Endpoint filter destinasi (kategori, aktivitas, fasilitas, wilayah, harga)
- [ ] **Frontend:** Halaman daftar destinasi + search bar + filter
- [ ] **Frontend:** Halaman detail destinasi (info lengkap, galeri gambar, rating, ulasan)

---

## Fase 5 — Mesin Rekomendasi (Ref: PRD §10–12)

- [ ] **Backend:** Modul pencocokan fakta (`fakta_destinasi`) dengan preferensi pengguna
- [ ] **Backend:** Rule engine — evaluasi kondisi `aturan_rekomendasi` (IF...AND...THEN...)
- [ ] **Backend:** Modul scoring — hitung skor per kriteria (kategori 30%, aktivitas 25%, fasilitas 15%, wilayah 15%, karakteristik 15%) sesuai §11
- [ ] **Backend:** Modul agregasi skor total per destinasi
- [ ] **Backend:** Modul ranking — urutkan destinasi dari skor tertinggi ke terendah
- [ ] **Backend:** Modul generate alasan rekomendasi (mapping skor per kriteria → teks penjelasan, §12)
- [ ] **Backend:** Endpoint utama `POST /rekomendasi` (input preferensi → output list destinasi + skor + alasan)
- [ ] **Backend:** Simpan hasil rekomendasi ke `riwayat_rekomendasi`
- [ ] **Frontend:** Halaman hasil rekomendasi (list destinasi + skor + alasan, urut ranking)
- [ ] **Testing:** Unit test rule engine dengan berbagai kombinasi preferensi
- [ ] **Testing:** Unit test perhitungan skor & ranking

---

## Fase 6 — Ulasan & Rating (Ref: PRD §14)

- [ ] **Backend:** Endpoint tambah ulasan & rating (per pengguna per destinasi)
- [ ] **Backend:** Endpoint get ulasan per destinasi
- [ ] **Backend:** Hitung rata-rata rating destinasi
- [ ] **Frontend:** Form input rating & ulasan di halaman detail destinasi
- [ ] **Frontend:** Tampilkan daftar ulasan & rata-rata rating

---

## Fase 7 — Riwayat Rekomendasi (Ref: PRD §15)

- [ ] **Backend:** Endpoint get riwayat rekomendasi per pengguna
- [ ] **Frontend:** Halaman riwayat rekomendasi (tanggal, preferensi saat itu, hasil top destinasi)

---

## Fase 8 — Panel Admin (Ref: PRD §31)

- [ ] **Backend:** Endpoint kelola knowledge base — CRUD `fakta_destinasi`
- [ ] **Backend:** Endpoint kelola knowledge base — CRUD `aturan_rekomendasi` + toggle aktif/nonaktif
- [ ] **Backend:** Endpoint moderasi ulasan (lihat/hapus ulasan)
- [ ] **Frontend:** Dashboard admin (ringkasan data)
- [ ] **Frontend:** Halaman kelola destinasi (CRUD + gambar)
- [ ] **Frontend:** Halaman kelola kategori/aktivitas/fasilitas/kabupaten-kota
- [ ] **Frontend:** Halaman kelola fakta destinasi
- [ ] **Frontend:** Halaman kelola aturan rekomendasi
- [ ] **Frontend:** Halaman moderasi ulasan

---

## Fase 9 — Kebutuhan Non-Fungsional (Ref: PRD §34)

- [ ] Terapkan hashing password (bcrypt/argon2)
- [ ] Validasi & sanitasi seluruh input (backend)
- [ ] Implementasi session/JWT authentication yang aman
- [ ] Middleware pembatasan akses admin vs pengguna
- [ ] Optimasi query rekomendasi agar responsif (indexing tabel relasi)
- [ ] Review desain UI untuk kesederhanaan & kemudahan pakai (usability)
- [ ] Pastikan penambahan destinasi baru tidak mengubah struktur utama DB (scalability check)

---

## Fase 10 — Testing & QA

- [ ] Unit test seluruh endpoint API utama
- [ ] Integration test alur: registrasi → login → isi preferensi → dapat rekomendasi → lihat detail → beri ulasan
- [ ] Test seluruh kombinasi filter & search destinasi
- [ ] Test admin CRUD (destinasi, kategori, aktivitas, fasilitas, fakta, aturan)
- [ ] User acceptance testing (UAT) dengan skenario nyata preferensi wisatawan
- [ ] Verifikasi seluruh destinasi dalam data hanya berasal dari Provinsi Lampung

---

## Fase 11 — Deployment & Dokumentasi

- [ ] Setup hosting backend (REST API)
- [ ] Setup hosting frontend
- [ ] Setup database production MySQL + backup
- [ ] Dokumentasi API (endpoint, request/response)
- [ ] Dokumentasi skema database (ERD)
- [ ] Dokumentasi cara kerja knowledge base & rule engine
- [ ] README project (setup, run, deploy)

---

## Checklist Indikator Keberhasilan (Ref: PRD §39)

- [ ] Pengguna dapat mendaftar dan login
- [ ] Pengguna dapat memasukkan preferensi
- [ ] Sistem dapat membaca Knowledge Base
- [ ] Sistem dapat menerapkan aturan rekomendasi
- [ ] Sistem dapat menghasilkan ranking destinasi
- [ ] Rekomendasi sesuai dengan preferensi pengguna
- [ ] Sistem dapat menjelaskan alasan rekomendasi
- [ ] Admin dapat mengelola data Knowledge Base
- [ ] Seluruh destinasi yang digunakan berada di Provinsi Lampung

---

## Di Luar Cakupan MVP (Ref: PRD §37–38)

Tidak dikerjakan di tahap ini — dicatat sebagai backlog pengembangan lanjutan:
- Pemesanan tiket/hotel & pembayaran
- Integrasi Google Maps / navigasi
- Rekomendasi berdasarkan cuaca atau waktu terbaik berkunjung
- Rekomendasi itinerary & perjalanan multi-hari
- Integrasi chatbot AI / LLM
- Rekomendasi berbasis budget lanjutan & personalisasi riwayat
