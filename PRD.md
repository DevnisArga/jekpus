# PRD — AI Travel Assistant untuk Rekomendasi Destinasi Wisata di Provinsi Lampung Berbasis Knowledge Base

**Versi:** 1.0
**Status:** Draft
**Platform:** Web Application
**Wilayah Destinasi:** Provinsi Lampung

---

## 1. Ringkasan Produk

**AI Travel Assistant** adalah sistem berbasis web yang membantu pengguna mendapatkan rekomendasi destinasi wisata berdasarkan preferensi pengguna.

Sistem menggunakan pendekatan **Knowledge Base** untuk menyimpan pengetahuan mengenai destinasi wisata di Provinsi Lampung. Pengetahuan tersebut meliputi lokasi, kategori wisata, aktivitas, fasilitas, karakteristik destinasi, serta aturan yang digunakan untuk menentukan rekomendasi.

Pengguna dapat memasukkan preferensi perjalanan, kemudian sistem akan mencocokkan preferensi tersebut dengan pengetahuan yang tersimpan dan menghasilkan beberapa rekomendasi destinasi wisata yang sesuai.

Sistem ini **hanya mencakup destinasi wisata yang berada di Provinsi Lampung**.

---

# 2. Latar Belakang

Provinsi Lampung memiliki berbagai destinasi wisata dengan karakteristik yang berbeda, seperti wisata pantai, alam, budaya, sejarah, kuliner, dan wisata keluarga.

Banyaknya pilihan destinasi dapat membuat wisatawan kesulitan menentukan tempat wisata yang sesuai dengan kebutuhan dan preferensi mereka.

Oleh karena itu, diperlukan sebuah sistem yang tidak hanya menampilkan daftar destinasi, tetapi juga mampu memberikan **rekomendasi berdasarkan preferensi pengguna**.

AI Travel Assistant dirancang dengan konsep **Knowledge Base**, sehingga sistem memiliki kumpulan pengetahuan mengenai destinasi wisata dan aturan yang dapat digunakan untuk menghasilkan rekomendasi.

---

# 3. Tujuan Produk

Tujuan utama sistem adalah:

1. Membantu pengguna menemukan destinasi wisata di Provinsi Lampung.
2. Memberikan rekomendasi berdasarkan preferensi pengguna.
3. Menyimpan pengetahuan mengenai destinasi wisata dalam database.
4. Menggunakan aturan atau rule untuk membantu proses rekomendasi.
5. Menampilkan alasan mengapa suatu destinasi direkomendasikan.
6. Menyediakan informasi detail mengenai destinasi wisata.
7. Menyimpan riwayat rekomendasi pengguna.

---

# 4. Target Pengguna

### 4.1 Wisatawan

Pengguna yang ingin mencari destinasi wisata di Provinsi Lampung berdasarkan kebutuhan dan minat mereka.

### 4.2 Admin

Pengelola sistem yang bertugas mengelola:

* Data destinasi
* Kategori wisata
* Aktivitas
* Fasilitas
* Gambar
* Aturan rekomendasi
* Fakta destinasi
* Data wilayah
* Ulasan pengguna

---

# 5. Permasalahan

Permasalahan yang ingin diselesaikan:

1. Pengguna sulit menentukan destinasi wisata yang sesuai.
2. Informasi destinasi wisata tersebar dan tidak terstruktur.
3. Sistem pencarian biasa belum mempertimbangkan preferensi pengguna secara mendalam.
4. Belum terdapat sistem yang memberikan alasan dari rekomendasi.
5. Data pengetahuan mengenai destinasi perlu disimpan secara terstruktur.

---

# 6. Solusi yang Ditawarkan

Sistem akan menyediakan fitur **AI Travel Assistant**.

Pengguna dapat memasukkan preferensi seperti:

* Jenis wisata
* Aktivitas yang disukai
* Fasilitas yang dibutuhkan
* Wilayah yang ingin dikunjungi
* Durasi perjalanan
* Tingkat biaya
* Suasana wisata

Kemudian sistem mencocokkan preferensi tersebut dengan data dan pengetahuan destinasi.

Contoh:

> Pengguna memilih wisata alam, suka aktivitas hiking, menginginkan suasana tenang, dan memilih wilayah Lampung Barat.

Sistem kemudian mencari destinasi yang mempunyai karakteristik tersebut dan memberikan rekomendasi berdasarkan tingkat kecocokan.

---

# 7. Konsep Knowledge Base

Knowledge Base merupakan bagian penting dalam sistem.

Knowledge Base menyimpan pengetahuan mengenai destinasi wisata dalam bentuk:

### 7.1 Fakta

Contoh:

```text
Destinasi = Air Terjun Way Lalaan
Kategori = Wisata Alam
Aktivitas = Trekking
Fasilitas = Area Parkir
Wilayah = Tanggamus
```

### 7.2 Aturan

Contoh:

```text
IF pengguna menyukai wisata alam
AND pengguna menyukai trekking
THEN berikan skor lebih tinggi untuk destinasi wisata alam yang memiliki aktivitas trekking.
```

Contoh aturan lainnya:

```text
IF pengguna memilih wisata pantai
AND pengguna menyukai aktivitas berenang
THEN rekomendasikan destinasi pantai yang memiliki aktivitas berenang.
```

---

# 8. Wilayah Sistem

Sistem hanya mencakup **Provinsi Lampung**.

Data wilayah yang digunakan terdiri dari 15 kabupaten/kota:

1. Kabupaten Lampung Barat
2. Kabupaten Lampung Selatan
3. Kabupaten Lampung Tengah
4. Kabupaten Lampung Timur
5. Kabupaten Lampung Utara
6. Kabupaten Mesuji
7. Kabupaten Pesawaran
8. Kabupaten Pesisir Barat
9. Kabupaten Pringsewu
10. Kabupaten Tanggamus
11. Kabupaten Tulang Bawang
12. Kabupaten Tulang Bawang Barat
13. Kabupaten Way Kanan
14. Kota Bandar Lampung
15. Kota Metro

Karena sistem hanya digunakan untuk Provinsi Lampung, tabel **provinsi tidak wajib dibuat**.

Struktur wilayah dapat dibuat sederhana:

```text
kabupaten_kota
       │
       │ 1 : N
       ▼
   destinasi
```

Dengan demikian setiap destinasi harus memiliki wilayah kabupaten/kota di Provinsi Lampung.

---

# 9. Fitur Utama

## 9.1 Registrasi

Pengguna dapat membuat akun dengan:

* Nama
* Email
* Password

Password harus disimpan dalam bentuk hash.

---

## 9.2 Login

Pengguna dapat masuk ke sistem menggunakan email dan password.

Sistem melakukan validasi akun sebelum memberikan akses.

---

## 9.3 Profil Pengguna

Pengguna dapat melihat dan mengubah informasi profil.

Data profil dapat berupa:

* Nama
* Email
* Preferensi wisata
* Wilayah pilihan
* Aktivitas favorit

---

## 9.4 Preferensi Pengguna

Pengguna dapat menentukan preferensi perjalanan.

Contoh:

```text
Jenis wisata:
[✓] Alam
[✓] Pantai
[ ] Sejarah
[ ] Budaya
```

Contoh aktivitas:

```text
[✓] Hiking
[✓] Berenang
[ ] Camping
[ ] Kuliner
```

Preferensi ini digunakan oleh sistem dalam proses rekomendasi.

---

# 10. Sistem Rekomendasi

Sistem akan melakukan proses:

```text
Input Preferensi Pengguna
          ↓
Pencarian Knowledge Base
          ↓
Pencocokan Fakta
          ↓
Penerapan Aturan
          ↓
Perhitungan Skor
          ↓
Ranking Destinasi
          ↓
Rekomendasi
```

---

# 11. Metode Scoring

Setiap destinasi akan mendapatkan nilai berdasarkan kecocokan dengan preferensi pengguna.

Contoh:

| Kriteria                | Bobot |
| ----------------------- | ----: |
| Kategori wisata         |   30% |
| Aktivitas               |   25% |
| Fasilitas               |   15% |
| Wilayah                 |   15% |
| Karakteristik destinasi |   15% |

Contoh hasil:

```text
Destinasi A
Kategori       = 30
Aktivitas      = 20
Fasilitas      = 10
Wilayah        = 15
Karakteristik  = 10

Total = 85%
```

Sistem kemudian mengurutkan destinasi dari skor tertinggi ke terendah.

---

# 12. Penjelasan Rekomendasi

Sistem tidak hanya memberikan nama destinasi.

Sistem juga memberikan alasan.

Contoh:

> **Rekomendasi: Destinasi A**
>
> Destinasi ini direkomendasikan karena sesuai dengan preferensi wisata alam, aktivitas hiking, dan wilayah yang Anda pilih.

Hal ini membuat sistem lebih mudah dipahami pengguna.

---

# 13. Detail Destinasi

Pengguna dapat melihat informasi lengkap destinasi.

Informasi meliputi:

* Nama destinasi
* Deskripsi
* Kabupaten/kota
* Alamat
* Koordinat/lokasi
* Kategori wisata
* Aktivitas
* Fasilitas
* Harga tiket
* Jam operasional
* Gambar
* Rating
* Ulasan

---

# 14. Ulasan dan Rating

Pengguna dapat memberikan:

* Rating
* Ulasan

Contoh:

```text
Rating: 5/5

"Tempatnya bagus dan cocok untuk liburan keluarga."
```

Data ulasan dapat digunakan sebagai informasi tambahan dalam sistem.

---

# 15. Riwayat Rekomendasi

Sistem menyimpan rekomendasi yang pernah diterima pengguna.

Contoh:

```text
Pengguna: Budi
Tanggal: 15 September 2026

Preferensi:
- Wisata Alam
- Hiking
- Suasana Tenang

Hasil:
1. Destinasi A — 92%
2. Destinasi B — 87%
3. Destinasi C — 81%
```

---

# 16. Struktur Database

Database dirancang menggunakan tabel berbahasa Indonesia.

## 16.1 Tabel Pengguna

**Nama tabel:** `pengguna`

| Kolom          | Keterangan                  |
| -------------- | --------------------------- |
| id_pengguna    | Primary Key                 |
| nama           | Nama pengguna               |
| email          | Email                       |
| kata_sandi     | Password yang telah di-hash |
| tanggal_daftar | Waktu pendaftaran           |

---

## 16.2 Tabel Kabupaten/Kota

**Nama tabel:** `kabupaten_kota`

| Kolom               | Keterangan          |
| ------------------- | ------------------- |
| id_kabupaten_kota   | Primary Key         |
| nama_kabupaten_kota | Nama kabupaten/kota |
| jenis_wilayah       | Kabupaten/Kota      |

Semua data dalam tabel ini merupakan wilayah di Provinsi Lampung.

---

## 16.3 Tabel Destinasi

**Nama tabel:** `destinasi`

| Kolom             | Keterangan          |
| ----------------- | ------------------- |
| id_destinasi      | Primary Key         |
| id_kabupaten_kota | Foreign Key         |
| nama_destinasi    | Nama destinasi      |
| deskripsi         | Deskripsi           |
| alamat            | Alamat              |
| latitude          | Koordinat latitude  |
| longitude         | Koordinat longitude |
| harga_tiket       | Harga tiket         |
| jam_buka          | Jam buka            |
| jam_tutup         | Jam tutup           |
| status            | Status destinasi    |

Relasi:

```text
kabupaten_kota 1 ───── N destinasi
```

---

# 17. Tabel Kategori

**Nama tabel:** `kategori`

| Kolom         | Keterangan    |
| ------------- | ------------- |
| id_kategori   | Primary Key   |
| nama_kategori | Nama kategori |
| deskripsi     | Deskripsi     |

Contoh:

* Wisata Alam
* Wisata Pantai
* Wisata Budaya
* Wisata Sejarah
* Wisata Kuliner
* Wisata Keluarga

---

# 18. Tabel Destinasi Kategori

**Nama tabel:** `destinasi_kategori`

Digunakan karena satu destinasi dapat memiliki lebih dari satu kategori.

| Kolom        | Keterangan  |
| ------------ | ----------- |
| id_destinasi | Foreign Key |
| id_kategori  | Foreign Key |

Relasi:

```text
destinasi N ───── M kategori
```

---

# 19. Tabel Aktivitas

**Nama tabel:** `aktivitas`

| Kolom          | Keterangan     |
| -------------- | -------------- |
| id_aktivitas   | Primary Key    |
| nama_aktivitas | Nama aktivitas |
| deskripsi      | Deskripsi      |

Contoh:

* Hiking
* Camping
* Berenang
* Snorkeling
* Fotografi
* Kuliner
* Memancing

---

# 20. Tabel Destinasi Aktivitas

**Nama tabel:** `destinasi_aktivitas`

| Kolom        | Keterangan  |
| ------------ | ----------- |
| id_destinasi | Foreign Key |
| id_aktivitas | Foreign Key |

Relasi:

```text
destinasi N ───── M aktivitas
```

---

# 21. Tabel Fasilitas

**Nama tabel:** `fasilitas`

| Kolom          | Keterangan     |
| -------------- | -------------- |
| id_fasilitas   | Primary Key    |
| nama_fasilitas | Nama fasilitas |
| deskripsi      | Deskripsi      |

Contoh:

* Parkir
* Toilet
* Mushola
* Restoran
* Penginapan
* Gazebo
* WiFi

---

# 22. Tabel Destinasi Fasilitas

**Nama tabel:** `destinasi_fasilitas`

| Kolom        | Keterangan  |
| ------------ | ----------- |
| id_destinasi | Foreign Key |
| id_fasilitas | Foreign Key |

Relasi:

```text
destinasi N ───── M fasilitas
```

---

# 23. Tabel Gambar Destinasi

**Nama tabel:** `gambar_destinasi`

| Kolom        | Keterangan        |
| ------------ | ----------------- |
| id_gambar    | Primary Key       |
| id_destinasi | Foreign Key       |
| nama_file    | Nama file         |
| url_gambar   | Lokasi gambar     |
| keterangan   | Keterangan gambar |

Satu destinasi dapat mempunyai beberapa gambar.

---

# 24. Tabel Preferensi Pengguna

**Nama tabel:** `preferensi_pengguna`

| Kolom             | Keterangan         |
| ----------------- | ------------------ |
| id_preferensi     | Primary Key        |
| id_pengguna       | Foreign Key        |
| anggaran_minimal  | Anggaran minimal   |
| anggaran_maksimal | Anggaran maksimal  |
| suasana           | Preferensi suasana |
| durasi            | Durasi perjalanan  |

---

# 25. Tabel Ulasan

**Nama tabel:** `ulasan`

| Kolom          | Keterangan     |
| -------------- | -------------- |
| id_ulasan      | Primary Key    |
| id_pengguna    | Foreign Key    |
| id_destinasi   | Foreign Key    |
| rating         | Nilai rating   |
| komentar       | Isi ulasan     |
| tanggal_ulasan | Tanggal ulasan |

Relasi:

```text
pengguna 1 ───── N ulasan
destinasi 1 ──── N ulasan
```

---

# 26. Tabel Riwayat Rekomendasi

**Nama tabel:** `riwayat_rekomendasi`

| Kolom               | Keterangan        |
| ------------------- | ----------------- |
| id_riwayat          | Primary Key       |
| id_pengguna         | Foreign Key       |
| tanggal_rekomendasi | Tanggal           |
| preferensi          | Data preferensi   |
| hasil_rekomendasi   | Hasil rekomendasi |

---

# 27. Tabel Aturan Rekomendasi

**Nama tabel:** `aturan_rekomendasi`

Tabel ini digunakan untuk menyimpan aturan yang digunakan sistem.

| Kolom       | Keterangan        |
| ----------- | ----------------- |
| id_aturan   | Primary Key       |
| nama_aturan | Nama aturan       |
| kondisi     | Kondisi aturan    |
| hasil       | Hasil aturan      |
| bobot       | Bobot aturan      |
| status      | Aktif/tidak aktif |

Contoh:

```text
Nama:
Aturan Wisata Alam

Kondisi:
Kategori = Alam
AND Aktivitas = Hiking

Hasil:
Tambah skor rekomendasi

Bobot:
20
```

---

# 28. Tabel Fakta Destinasi

**Nama tabel:** `fakta_destinasi`

Tabel ini menyimpan pengetahuan/fakta mengenai suatu destinasi.

| Kolom        | Keterangan   |
| ------------ | ------------ |
| id_fakta     | Primary Key  |
| id_destinasi | Foreign Key  |
| atribut      | Nama atribut |
| nilai        | Nilai fakta  |

Contoh:

```text
Destinasi:
Pantai X

Atribut:
cocok_untuk_keluarga

Nilai:
Ya
```

Contoh lain:

```text
Atribut:
tingkat_keramaian

Nilai:
Sedang
```

---

# 29. Struktur Relasi Database

Gambaran hubungan utama:

```text
pengguna
   │
   ├──────── preferensi_pengguna
   │
   ├──────── ulasan ───────── destinasi
   │                              │
   │                              ├──── kabupaten_kota
   │                              ├──── destinasi_kategori ─── kategori
   │                              ├──── destinasi_aktivitas ── aktivitas
   │                              ├──── destinasi_fasilitas ── fasilitas
   │                              ├──── gambar_destinasi
   │                              └──── fakta_destinasi
   │
   └──────── riwayat_rekomendasi

aturan_rekomendasi
```

---

# 30. Daftar Tabel Final

Database awal yang direkomendasikan:

| No | Nama Tabel          |
| -: | ------------------- |
|  1 | pengguna            |
|  2 | preferensi_pengguna |
|  3 | kabupaten_kota      |
|  4 | destinasi           |
|  5 | kategori            |
|  6 | destinasi_kategori  |
|  7 | aktivitas           |
|  8 | destinasi_aktivitas |
|  9 | fasilitas           |
| 10 | destinasi_fasilitas |
| 11 | gambar_destinasi    |
| 12 | ulasan              |
| 13 | riwayat_rekomendasi |
| 14 | aturan_rekomendasi  |
| 15 | fakta_destinasi     |

Total awal: **15 tabel**.

---

# 31. Admin

Admin memiliki akses untuk melakukan:

### Kelola Destinasi

* Tambah destinasi
* Edit destinasi
* Hapus destinasi
* Melihat detail destinasi

### Kelola Knowledge Base

* Tambah fakta
* Edit fakta
* Hapus fakta
* Tambah aturan
* Edit aturan
* Mengaktifkan/nonaktifkan aturan

### Kelola Data Pendukung

* Kategori
* Aktivitas
* Fasilitas
* Kabupaten/kota

### Kelola Ulasan

Admin dapat melihat dan melakukan moderasi terhadap ulasan pengguna.

---

# 32. Alur Sistem

```text
                 MULAI
                   │
                   ▼
             Pengguna Login
                   │
                   ▼
          Mengisi Preferensi
                   │
                   ▼
        Sistem Membaca Knowledge Base
                   │
                   ▼
        Mencocokkan Fakta Destinasi
                   │
                   ▼
         Menerapkan Aturan/RULE
                   │
                   ▼
          Menghitung Skor
                   │
                   ▼
       Mengurutkan Destinasi
                   │
                   ▼
       Menampilkan Rekomendasi
                   │
                   ▼
       Pengguna Melihat Detail
                   │
                   ▼
        Memberikan Rating/Ulasan
                   │
                   ▼
                  SELESAI
```

---

# 33. Kebutuhan Fungsional

Sistem harus dapat:

1. Melakukan registrasi pengguna.
2. Melakukan login.
3. Mengelola profil pengguna.
4. Menyimpan preferensi pengguna.
5. Menampilkan daftar destinasi Lampung.
6. Menampilkan detail destinasi.
7. Melakukan pencarian destinasi.
8. Melakukan filtering destinasi.
9. Menghasilkan rekomendasi.
10. Menghitung skor kecocokan.
11. Menampilkan alasan rekomendasi.
12. Menyimpan riwayat rekomendasi.
13. Memberikan rating.
14. Memberikan ulasan.
15. Mengelola knowledge base.
16. Mengelola aturan rekomendasi.
17. Mengelola fakta destinasi.
18. Mengelola data destinasi oleh admin.

---

# 34. Kebutuhan Non-Fungsional

### Performance

Sistem harus memberikan hasil rekomendasi dalam waktu yang relatif cepat.

### Security

* Password disimpan menggunakan hashing.
* Validasi input pengguna.
* Session/authentication.
* Hak akses admin dan pengguna.

### Usability

Antarmuka harus sederhana dan mudah digunakan.

### Scalability

Database harus memungkinkan penambahan destinasi baru tanpa mengubah struktur utama database.

---

# 35. Teknologi yang Direncanakan

Teknologi yang dapat digunakan:

### Frontend

* HTML
* CSS
* JavaScript
* Bootstrap atau framework frontend lainnya

### Backend

* JavaScript / Node.js
* REST API

### Database

* MySQL

### AI / Recommendation

Sistem menggunakan pendekatan:

* Knowledge Base
* Fact
* Rule
* Scoring
* Ranking

Untuk tahap awal, sistem tidak harus menggunakan Large Language Model. Fokus utama adalah membangun sistem rekomendasi berbasis pengetahuan yang dapat dijelaskan.

---

# 36. MVP

Fitur minimum yang harus tersedia:

### Pengguna

* Registrasi
* Login
* Mengisi preferensi
* Melihat rekomendasi
* Melihat detail destinasi
* Memberikan rating/ulasan

### Sistem

* Database destinasi Lampung
* Knowledge Base
* Rule
* Scoring
* Ranking

### Admin

* CRUD destinasi
* CRUD kategori
* CRUD aktivitas
* CRUD fasilitas
* CRUD fakta
* CRUD aturan

---

# 37. Batasan Sistem

Sistem memiliki batasan:

1. Destinasi hanya berada di Provinsi Lampung.
2. Sistem tidak melakukan pemesanan tiket.
3. Sistem tidak melakukan pemesanan hotel.
4. Sistem tidak melakukan pembayaran.
5. Sistem tidak menjadi navigasi utama seperti Google Maps.
6. Rekomendasi berdasarkan data dan aturan yang tersedia dalam Knowledge Base.
7. Akurasi rekomendasi bergantung pada kelengkapan dan kualitas data.

---

# 38. Pengembangan Selanjutnya

Pengembangan selanjutnya dapat mencakup:

* Integrasi Google Maps.
* Prediksi waktu terbaik untuk berkunjung.
* Rekomendasi itinerary.
* Rekomendasi berdasarkan cuaca.
* Integrasi chatbot AI.
* Integrasi LLM.
* Rekomendasi berdasarkan budget.
* Rekomendasi perjalanan beberapa hari.
* Sistem personalisasi berdasarkan riwayat pengguna.

---

# 39. Indikator Keberhasilan

Sistem dianggap berhasil apabila:

1. Pengguna dapat mendaftar dan login.
2. Pengguna dapat memasukkan preferensi.
3. Sistem dapat membaca Knowledge Base.
4. Sistem dapat menerapkan aturan rekomendasi.
5. Sistem dapat menghasilkan ranking destinasi.
6. Rekomendasi sesuai dengan preferensi pengguna.
7. Sistem dapat menjelaskan alasan rekomendasi.
8. Admin dapat mengelola data Knowledge Base.
9. Seluruh destinasi yang digunakan berada di Provinsi Lampung.

---

# 40. Kesimpulan

AI Travel Assistant merupakan sistem rekomendasi destinasi wisata berbasis web yang menggunakan **Knowledge Base** sebagai sumber pengetahuan utama.

Sistem dirancang khusus untuk memberikan rekomendasi **destinasi wisata di Provinsi Lampung** berdasarkan preferensi pengguna.

Dengan adanya fakta, aturan, scoring, dan ranking, sistem tidak hanya menampilkan destinasi, tetapi juga dapat menjelaskan alasan suatu destinasi direkomendasikan.

Database dirancang menggunakan tabel berbahasa Indonesia dan menerapkan relasi antarentitas sehingga data destinasi, kategori, aktivitas, fasilitas, fakta, aturan, pengguna, serta riwayat rekomendasi dapat dikelola secara terstruktur.

**Judul yang direkomendasikan:**

> **“Perancangan Sistem AI Travel Assistant untuk Rekomendasi Destinasi Wisata di Provinsi Lampung Berbasis Knowledge Base”**
