# PRD KampusJek: Ojek dan Jastip Mahasiswa

Versi 1.0 (draf) · Turunan dari Laporan Konsep dan Alur (Revisi 2)

## 1. Ringkasan Produk

KampusJek adalah aplikasi transportasi dan titip-beli yang dijalankan oleh mahasiswa untuk mahasiswa di dalam dan sekitar area kampus. Satu aplikasi memuat dua layanan:

- **Ojek Mahasiswa**: driver mengantar penumpang dari titik jemput ke titik tujuan di area kampus.
- **Jastip Makanan**: driver membelikan makanan dari warung sumber (koordinat terdaftar) lalu mengantar ke titik jemput penitip.

Keduanya memakai satu akun, satu proses verifikasi driver, dan satu sistem saldo internal. Tiga prinsip produk: **(1) area terbatas, (2) jarak nyata, (3) rantai kejadian yang bisa diaudit**.

## 2. Latar Belakang dan Masalah

| Masalah | Dampak bagi mahasiswa | Dampak bagi driver |
| --- | --- | --- |
| Jarak antar gedung/kos jauh, istirahat pendek | Terlambat kelas, kelelahan | Peluang penghasilan hilang |
| Tidak sempat keluar kelas untuk makan | Tidak makan / tidak teratur | Tidak ada platform resmi menawarkan jasa |
| Titip lewat chat pribadi tanpa jejak | Uang hilang, pesanan salah, tidak bisa dituntut | Dituduh menaikkan harga, reputasi rusak |
| Ojek pangkalan tidak resmi | Tarif tanpa patokan, rawan penipuan | Tanpa verifikasi dan perlindungan |

## 3. Tujuan, Non-Tujuan, dan Metrik Sukses

### 3.1 Tujuan

1. Mahasiswa dapat memesan ojek atau jastip dengan harga pasti di awal.
2. Driver dapat menjual jasa secara resmi, terverifikasi, dengan saldo yang jelas.
3. Setiap pesanan memiliki jejak status (pelaku, waktu, alasan) yang tidak dapat diubah.
4. Sengketa dapat diselesaikan admin berdasarkan bukti di dalam sistem.

### 3.2 Non-Tujuan (di luar lingkup)

- Pembayaran kartu/bank sungguhan (cukup saldo internal/simulasi).
- Navigasi peta real-time berbelok (cukup jarak garis lurus + estimasi waktu).
- Layanan ke luar area kampus.
- Pengantaran barang besar (hanya penumpang dan makanan).
- Warung/kantin sebagai pengguna aplikasi (hanya titik sumber terdaftar).

### 3.3 Metrik Sukses (usulan, perlu disepakati)

| Metrik | Target awal (usulan) |
| --- | --- |
| Tingkat pesanan selesai dari pesanan diterima | ≥ 90% |
| Waktu driver menerima/menolak pesanan | ≤ 2 menit (batas sistem) |
| Pesanan bersengketa dari total pesanan selesai | ≤ 3% |
| Rata-rata rating driver | ≥ 4,3 / 5 |
| Sengketa terselesaikan admin | ≤ 2 hari kerja |
| Pesanan dengan jejak status lengkap | 100% |

## 4. Pengguna dan Peran

| Peran | Siapa | Dapat | Tidak dapat |
| --- | --- | --- | --- |
| Mahasiswa (pengguna) | Mahasiswa aktif ber-email kampus | Memesan ojek, menitip makanan, membayar dengan saldo, membatalkan sesuai aturan, menilai driver | Melihat pesanan mahasiswa lain, mengubah tarif |
| Driver | Mahasiswa terdaftar dan diverifikasi admin | Membuka layanan (ojek/jastip/keduanya), menyusun katalog, menerima/menolak pesanan, mengantar, menarik saldo | Menerima pesanan di luar area, mengubah harga setelah disepakati |
| Admin Kampus | Pengelola layanan | Verifikasi driver, kelola zona dan batas tarif, tangani sengketa, setujui penarikan, lihat laporan | Mengubah riwayat yang sudah tercatat |

Satu orang boleh memegang dua peran (mahasiswa sekaligus driver) dengan satu akun.

## 5. Konsep Inti

### 5.1 Perbandingan layanan

| Aspek | Ojek | Jastip |
| --- | --- | --- |
| Yang dititipkan | Penumpang | Uang dan pesanan makanan |
| Titik awal | Titik jemput (dipilih mahasiswa) | Warung sumber (dari katalog driver) |
| Titik akhir | Titik tujuan (dipilih mahasiswa) | Titik jemput mahasiswa |
| Harga | Tarif dasar zona + jarak × tarif/km | Harga beli + upah jastip + ongkir |
| Kapasitas | 1 penumpang per perjalanan | Beberapa item sesuai slot |
| Bukti selesai | Kode unik 4 digit dari penumpang | Foto bukti beli (opsional) + konfirmasi terima |
| Pembatalan setelah jalan/beli | Hanya lewat sengketa | Hanya lewat sengketa |

### 5.2 Zona kampus

Area dibagi menjadi zona (mis. Gedung Kuliah, Asrama, Kantin, Perpustakaan, Gerbang). Tiap zona memiliki batas wilayah, tarif dasar, tarif per km, tarif minimum ojek, upah minimum jastip, dan jarak maksimum layanan.

### 5.3 Jarak dan titik

Jarak dihitung dari dua koordinat tersimpan (garis lurus), bukan alamat yang diketik bebas. Titik berasal dari daftar titik terverifikasi admin atau ditandai sekali oleh mahasiswa saat mendaftar.

### 5.4 Rumus harga

- **Ojek**: Tarif Ojek = Tarif Dasar Zona + (Jarak × Tarif per Km Zona)
- **Jastip**: Harga Jastip = Harga Beli + Upah Jastip + Ongkir, dengan Ongkir = Tarif Dasar Zona + (Jarak × Tarif per Km Zona)

Aturan: jarak melebihi batas zona ditolak ("di luar jangkauan"); titik tidak diketahui tidak bisa dipesan; harga dikunci saat driver menerima.

## 6. Kebutuhan Fungsional

Prioritas: **P0** wajib untuk demo/rilis pertama, **P1** penting, **P2** nilai tambah.

### 6.1 Akun dan Autentikasi

| ID | Kebutuhan | Prioritas |
| --- | --- | --- |
| FR-AUTH-01 | Pendaftaran dan login dengan email kampus | P0 |
| FR-AUTH-02 | Satu akun dapat memiliki peran mahasiswa dan driver; pengguna dapat berpindah "wajah" | P0 |
| FR-AUTH-03 | Hak akses berbasis peran (mahasiswa, driver, admin) | P0 |
| FR-AUTH-04 | Nomor HP mahasiswa ditampilkan sebagian ke driver | P1 |

### 6.2 Zona dan Titik (Admin)

| ID | Kebutuhan | Prioritas |
| --- | --- | --- |
| FR-ZONE-01 | Admin membuat/mengubah zona beserta batas wilayah dan parameter tarif | P0 |
| FR-ZONE-02 | Admin mengelola daftar titik terverifikasi dan titik warung sumber | P0 |
| FR-ZONE-03 | Mahasiswa dapat menandai titik pribadi satu kali saat pendaftaran | P1 |
| FR-ZONE-04 | Sistem memvalidasi titik berada di dalam area layanan | P0 |

### 6.3 Pendaftaran dan Profil Driver

| ID | Kebutuhan | Prioritas |
| --- | --- | --- |
| FR-DRV-01 | Mahasiswa mengajukan diri sebagai driver dan mengunggah KTM, SIM, STNK, foto | P0 |
| FR-DRV-02 | Admin menyetujui/menolak dengan alasan; driver belum terverifikasi tidak bisa membuka layanan atau menerima pesanan | P0 |
| FR-DRV-03 | Driver mengatur layanan yang dibuka (ojek/jastip/keduanya), jam aktif, area layanan, dan dapat menutup layanan sementara tanpa menghapus katalog | P0 |
| FR-DRV-04 | Driver menyusun katalog jastip: item, warung sumber, harga beli, upah jastip, slot harian | P0 |
| FR-DRV-05 | Driver menentukan tarif/upah sendiri, tidak boleh di bawah batas minimum zona | P0 |
| FR-DRV-06 | Driver nonaktif tidak muncul di daftar | P0 |

### 6.4 Pencarian dan Pemilihan Driver

| ID | Kebutuhan | Prioritas |
| --- | --- | --- |
| FR-DISC-01 | Mahasiswa melihat daftar driver beserta layanan, tarif/upah, estimasi waktu, rating | P0 |
| FR-DISC-02 | Rating ditampilkan terpisah untuk ojek dan jastip | P1 |
| FR-DISC-03 | Sistem menampilkan estimasi sisa kapasitas driver | P1 |
| FR-DISC-04 | Pencarian semantik driver/item (lihat bagian 11) | P2 |

### 6.5 Pemesanan Ojek

| ID | Kebutuhan | Prioritas |
| --- | --- | --- |
| FR-OJK-01 | Mahasiswa memilih driver, titik jemput, titik tujuan dan melihat tarif sebelum memesan | P0 |
| FR-OJK-02 | Saat memesan, saldo ditahan dan status menjadi MENUNGGU DRIVER | P0 |
| FR-OJK-03 | Driver punya 2 menit untuk menerima/menolak; ditolak atau waktu habis berarti saldo kembali dan pesanan BATAL | P0 |
| FR-OJK-04 | Driver menandai "sudah di titik jemput" | P0 |
| FR-OJK-05 | Penumpang memasukkan kode unik 4 digit saat naik; status menjadi DALAM PERJALANAN | P0 |
| FR-OJK-06 | Driver menandai "sampai"; penumpang mengonfirmasi terima; saldo driver bertambah sebesar tarif | P0 |
| FR-OJK-07 | Penumpang memberi nilai setelah selesai | P0 |

### 6.6 Pemesanan Jastip

| ID | Kebutuhan | Prioritas |
| --- | --- | --- |
| FR-JST-01 | Mahasiswa memilih item dari katalog dan titik jemput; sistem menampilkan total (harga beli + upah + ongkir) | P0 |
| FR-JST-02 | Saat menitip, saldo ditahan dan status MENUNGGU DRIVER | P0 |
| FR-JST-03 | Batas waktu terima 2 menit, sama seperti ojek | P0 |
| FR-JST-04 | Driver menandai "sudah dibeli" dengan foto bukti (opsional) | P0 |
| FR-JST-05 | Driver menandai "sampai"; mahasiswa mengonfirmasi terima; saldo driver bertambah sebesar upah + ongkir | P0 |
| FR-JST-06 | Mahasiswa memberi nilai setelah selesai | P0 |

### 6.7 Harga, Slot, dan Kapasitas

| ID | Kebutuhan | Prioritas |
| --- | --- | --- |
| FR-PRC-01 | Harga dihitung otomatis dari koordinat dan parameter zona; tidak bisa diketik mahasiswa | P0 |
| FR-PRC-02 | Pesanan ditolak jika jarak melebihi batas zona atau salah satu titik tidak diketahui | P0 |
| FR-PRC-03 | Harga dikunci saat driver menerima; perubahan tarif/katalog tidak memengaruhi pesanan berjalan | P0 |
| FR-SLOT-01 | Slot ojek per jam dan slot item jastip per hari; slot berkurang saat pesanan diterima, bukan saat ditampilkan | P0 |
| FR-CAP-01 | Driver tidak bisa menerima ojek baru saat dalam perjalanan ojek atau sedang di warung sumber | P0 |
| FR-CAP-02 | Driver bisa menerima jastip baru saat mengantar ojek hanya jika warung searah dan tambahan waktu di bawah batas yang ditetapkan | P1 |

### 6.8 Pembatalan, Saldo, dan Sengketa

| ID | Kebutuhan | Prioritas |
| --- | --- | --- |
| FR-CAN-01 | Mahasiswa dapat membatalkan sebelum driver menerima; saldo kembali penuh | P0 |
| FR-CAN-02 | Pembatalan setelah diterima, setelah jalan (ojek), atau setelah dibeli (jastip) hanya lewat sengketa | P0 |
| FR-CAN-03 | Driver gagal antar: saldo kembali ke mahasiswa dan driver mendapat catatan | P0 |
| FR-BAL-01 | Saldo internal mahasiswa: penahanan, pelepasan, refund | P0 |
| FR-BAL-02 | Pengisian saldo (simulasi) | P0 |
| FR-DSP-01 | Mahasiswa mengajukan keberatan; pesanan dibekukan dan tidak bisa selesai | P0 |
| FR-DSP-02 | Admin melihat jejak lengkap (status, waktu, driver, jarak, foto bukti, kode unik) lalu memutuskan refund penuh, refund sebagian, atau diteruskan | P0 |
| FR-DSP-03 | Keputusan dan alasan tercatat permanen | P0 |
| FR-WDR-01 | Driver mengajukan penarikan saldo gabungan ojek dan jastip | P0 |
| FR-WDR-02 | Admin menyetujui/menolak; penolakan wajib beralasan dan tercatat | P0 |

### 6.9 Jejak Audit

| ID | Kebutuhan | Prioritas |
| --- | --- | --- |
| FR-AUD-01 | Setiap perubahan status menyimpan pelaku, waktu, status sebelum/sesudah, dan alasan | P0 |
| FR-AUD-02 | Jejak tidak dapat diedit atau dihapus oleh siapa pun, termasuk admin | P0 |
| FR-AUD-03 | Status SELESAI tidak dapat diubah kembali | P0 |

### 6.10 Notifikasi

| ID | Kebutuhan | Prioritas |
| --- | --- | --- |
| FR-NTF-01 | Notifikasi pesanan baru ke driver dengan hitung mundur 2 menit | P0 |
| FR-NTF-02 | Notifikasi perubahan status ke mahasiswa | P0 |
| FR-NTF-03 | Notifikasi sengketa dan penarikan | P1 |

## 7. Alur Pengguna Utama

### 7.1 Alur Ojek

1. Mahasiswa memilih driver, titik jemput, titik tujuan.
2. Sistem menampilkan tarif.
3. Mahasiswa menekan "Pesan Ojek"; saldo ditahan.
4. Driver menerima atau menolak dalam 2 menit (jika ditolak atau habis waktu: saldo kembali, BATAL).
5. Driver menuju titik jemput dan menandai "sudah di titik jemput".
6. Penumpang naik dan memasukkan kode 4 digit.
7. Driver mengantar dan menandai "sampai".
8. Penumpang konfirmasi terima; saldo driver bertambah.
9. Penumpang memberi nilai; pesanan SELESAI.

### 7.2 Alur Jastip

1. Mahasiswa memilih item dari katalog dan titik jemput.
2. Sistem menampilkan total.
3. Mahasiswa menekan "Titip"; saldo ditahan.
4. Driver menerima atau menolak dalam 2 menit.
5. Driver membeli di warung dan menandai "sudah dibeli" (foto bukti opsional).
6. Driver mengantar dan menandai "sampai".
7. Mahasiswa konfirmasi terima; saldo driver bertambah (upah + ongkir).
8. Mahasiswa memberi nilai; titipan SELESAI.

### 7.3 Alur Pendaftaran Driver

Mahasiswa mengajukan diri, unggah KTM/SIM/STNK/foto, admin memverifikasi, status driver aktif.

## 8. Model Status

**Ojek:** DRAF → MENUNGGU DRIVER → DITERIMA → DI TITIK JEMPUT → DALAM PERJALANAN → SAMPAI → SELESAI

**Jastip:** DRAF → MENUNGGU DRIVER → DITERIMA → SUDAH DIBELI → DALAM PENGANTARAN → SAMPAI → SELESAI

Aturan transisi:

- BATAL hanya dapat terjadi dari MENUNGGU DRIVER (ditolak, waktu habis, atau dibatalkan mahasiswa).
- Setelah DITERIMA, pembatalan hanya lewat sengketa.
- SELESAI final dan tidak dapat diubah.
- Setiap perpindahan wajib mencatat pelaku dan alasan.
- Pesanan bersengketa dibekukan (tidak dapat menjadi SELESAI) sampai admin memutuskan.

## 9. Aturan Bisnis Ringkas

| Kode | Aturan |
| --- | --- |
| BR-01 | Hanya titik di dalam area layanan yang diterima; di luar area ditolak sejak awal dengan pesan jelas. |
| BR-02 | Tarif/upah driver tidak boleh di bawah batas minimum zona. |
| BR-03 | Harga terkunci saat driver menerima, termasuk bagi driver. |
| BR-04 | Satu pesanan milik tepat satu mahasiswa dan satu driver. |
| BR-05 | Ojek: 1 penumpang per perjalanan. |
| BR-06 | Mahasiswa melihat hanya pesanannya; driver hanya yang ditugaskan; admin melihat semua. |
| BR-07 | Konfirmasi terima dari mahasiswa wajib sebelum saldo driver bertambah. |
| BR-08 | Pesanan bersengketa tidak bisa diselesaikan sampai ada keputusan admin. |
| BR-09 | AI tidak memegang uang, tidak mengubah status, dan tidak menghubungi pihak luar. |

## 10. Laporan dan Analitik

| Pertanyaan | Keluaran | Pengguna |
| --- | --- | --- |
| Driver mana yang paling cepat dan berating bagus? | Peringkat driver | Admin, mahasiswa |
| Jam berapa ojek paling ramai? | Tren ojek per jam | Admin |
| Item jastip apa yang paling sering dititip? | Rekap per item | Admin, driver (milik sendiri) |
| Zona mana yang paling banyak dilayani? | Rekap per zona | Admin |
| Berapa pendapatan driver dari ojek vs jastip? | Rekap pendapatan per layanan | Admin, driver (milik sendiri) |
| Siapa yang paling sering membatalkan? | Analitik pembatalan | Admin |

Laporan mengikuti peran: admin melihat semua, driver hanya miliknya sendiri.

## 11. Fitur AI (Opsional, P2)

| Fitur | Kegunaan | Batasan |
| --- | --- | --- |
| Pencarian semantik | "Driver ramah dan cepat ke Gedung A", "makanan pedas murah" | Hanya pada data yang boleh dilihat pengguna |
| Estimasi waktu tiba | Perkiraan berdasarkan riwayat | Estimasi, bukan janji |
| Ringkasan ulasan driver | Merangkum ulasan | Bukan keputusan final |

## 12. Kebutuhan Non-Fungsional

| Kategori | Kebutuhan |
| --- | --- |
| Keamanan | Kontrol akses per peran di sisi server; data pribadi (HP) disamarkan; berkas verifikasi driver hanya dapat dilihat admin. |
| Integritas data | Jejak audit append-only; operasi saldo atomik (tidak ada saldo ganda atau hilang); slot tidak boleh terjual dua kali saat dua pesanan bersamaan. |
| Kinerja | Hitung harga dan tampil daftar driver terasa instan pada beban demo (mis. di bawah 2 detik). |
| Ketersediaan | Mampu menangani kondisi ramai saat jam istirahat (skenario demo minggu 16). |
| Kegunaan | Dapat dipakai di ponsel; alur pesan maksimal beberapa ketukan; pesan galat jelas (mis. "di luar jangkauan"). |
| Keterlacakan | Setiap keputusan admin (verifikasi, sengketa, penarikan) beralasan dan tercatat. |
| Privasi | Hanya mahasiswa aktif ber-email kampus; data pesanan tidak terlihat pihak lain. |

## 13. Model Data Konseptual

Entitas utama (tanpa skema teknis):

- **Pengguna** (mahasiswa; dapat memiliki profil driver)
- **Profil Driver** (status verifikasi, layanan dibuka, jam aktif, area, rating per layanan)
- **Zona** (batas wilayah, parameter tarif, jarak maksimum)
- **Titik** (koordinat; jenis: titik jemput/tujuan atau warung sumber; status verifikasi)
- **Item Katalog** (milik driver; warung sumber, harga beli, upah, slot harian)
- **Pesanan** (satu entitas dengan jenis OJEK atau JASTIP; mahasiswa, driver, titik awal/akhir, jarak, harga terkunci, status)
- **Jejak Status** (pesanan, status asal/tujuan, pelaku, waktu, alasan; tidak dapat dihapus)
- **Saldo dan Transaksi Saldo** (tahan, lepas, refund, pendapatan, penarikan)
- **Sengketa** (pesanan, pengaju, keputusan admin, alasan)
- **Penarikan** (driver, jumlah, status, alasan penolakan)
- **Penilaian** (pesanan, nilai, ulasan, jenis layanan)

## 14. Rencana Rilis

| Minggu | Fokus | Hasil yang dapat didemonstrasikan |
| --- | --- | --- |
| 10 | Fondasi: pengguna, peran, zona, titik | Mahasiswa daftar; admin memasukkan zona dan titik |
| 11 | Ojek dasar + jarak dan tarif | Pesan ojek; driver terima dan antar |
| 12 | Jastip dasar + katalog driver | Driver menyusun katalog; mahasiswa menitip |
| 13 | Pembatalan, penahanan saldo, sengketa | Semua jalur batal dan refund benar |
| 14 | Laporan dan jejak audit | Admin melihat rekap dan siapa melakukan apa |
| 15 | Keamanan dan laporan lanjutan | Pandangan per peran terkunci; nomor HP tersamar |
| 16 | Demonstrasi | Ojek + jastip bersamaan; sengketa diselesaikan |

## 15. Kriteria Penerimaan Utama

1. Mahasiswa mengetik titik di luar area, lalu sistem menolak dengan pesan "di luar jangkauan".
2. Driver mengubah tarif setelah menerima pesanan, lalu pesanan berjalan tetap memakai harga lama.
3. Dua mahasiswa memesan slot terakhir bersamaan, lalu hanya satu pesanan yang bisa diterima driver.
4. Driver tidak menerima dalam 2 menit, lalu pesanan BATAL dan saldo kembali penuh otomatis.
5. Driver menandai "sampai" tanpa konfirmasi mahasiswa, lalu saldo driver tidak bertambah.
6. Penumpang naik tanpa kode 4 digit, lalu status tidak dapat berpindah ke DALAM PERJALANAN.
7. Mahasiswa A mencoba membuka pesanan mahasiswa B, lalu akses ditolak.
8. Admin mencoba mengubah/menghapus jejak status, lalu sistem menolak.
9. Pesanan bersengketa tidak dapat diselesaikan sebelum ada keputusan admin, dan keputusan tercatat beserta alasan.
10. Driver yang belum diverifikasi tidak muncul di daftar dan tidak dapat menerima pesanan.

## 16. Risiko dan Mitigasi

| Risiko | Mitigasi |
| --- | --- |
| Driver menaikkan harga di tengah jalan | Harga terkunci saat diterima |
| Penumpang mengklaim tidak naik | Kode unik 4 digit tercatat |
| Driver menandai jastip selesai tanpa antar | Konfirmasi mahasiswa wajib |
| Rebutan slot terakhir | Slot dikurangi saat diterima, dengan kontrol konkurensi |
| Pesanan di luar area | Ditolak di awal |
| Driver lambat konfirmasi | Batas waktu 2 menit, batal otomatis |
| Mahasiswa membatalkan setelah driver belanja | Masuk sengketa; saldo bisa dipotong |
| Tabrakan ojek dan jastip pada satu driver | Batas kapasitas dan tampilan sisa kapasitas |

## 17. Pertanyaan Terbuka

Hal-hal berikut belum ditentukan di dokumen konsep dan perlu keputusan sebelum pengembangan:

1. **Batas waktu konfirmasi terima**: berapa lama mahasiswa punya waktu mengonfirmasi setelah "sampai"? Apakah ada konfirmasi otomatis agar saldo driver tidak tertahan selamanya?
2. **Besaran pemotongan saldo** pada pembatalan setelah driver belanja: persentase, nominal tetap, atau ditentukan admin per kasus?
3. **Isi saldo**: bagaimana saldo diisi (simulasi oleh admin, tombol top-up, atau lainnya) dan apakah ada batas minimum untuk memesan?
4. **Nilai awal parameter zona** (tarif dasar, tarif per km, minimum, jarak maksimum) per zona.
5. **Sanksi driver**: apa konsekuensi "catatan" gagal antar (peringatan, penonaktifan setelah N catatan)?
6. **Aturan kapasitas jastip searah**: bagaimana definisi "searah" dan berapa batas tambahan waktu?
7. **Komisi platform**: apakah admin/platform mengambil potongan dari pendapatan driver, atau 100% ke driver?
8. **Jenis kendaraan dan kapasitas ojek**: apakah ada pembatasan jenis kendaraan, dan apa kebijakan helm?
9. **Masa berlaku kode unik** 4 digit dan batas percobaan salah.
10. **Penilaian**: apakah wajib, dan apakah driver boleh menilai penumpang?
11. **Penutupan layanan sementara**: bagaimana nasib pesanan berjalan saat driver menutup layanan?
12. **Platform target**: aplikasi web responsif, aplikasi mobile native, atau keduanya?

## 18. Langkah Berikutnya

1. Tinjau dan sepakati PRD ini, termasuk jawaban pertanyaan terbuka bagian 17.
2. Petakan kebutuhan fungsional (ID FR-\*) ke daftar fitur katalog: penanggung jawab dan minggu pengerjaan.
3. Susun rancangan teknis (skema data, API, arsitektur) sebagai dokumen terpisah dari PRD ini.
