# DESIGN.md: KampusJek

Panduan desain visual dan UI untuk aplikasi **KampusJek** (ojek + jastip mahasiswa). Dokumen ini diturunkan dari PRD KampusJek dan dari gambar referensi gaya yang diunggah (super-app bernuansa teal, oranye, dan kuning di atas latar krem). Tujuannya agar tampilan konsisten dan bisa langsung dipakai sebagai acuan implementasi.

---

## 1. Prinsip Desain

1. **Satu aplikasi, dua layanan.** Ojek dan Jastip setara di beranda; pengguna tidak perlu berpindah akun atau mode.
2. **Harga dan status selalu jelas.** Harga terkunci, status, dan jejak kejadian adalah inti kepercayaan, jadi ditampilkan menonjol, bukan disembunyikan.
3. **Ramah, bersih, dan cepat.** Kartu membulat, ikon berwarna, ruang kosong lega, maksimal beberapa ketukan untuk memesan.
4. **Mobile-first.** Dirancang untuk satu tangan, layar 360 hingga 430 px; layar lebih lebar hanya memusatkan konten.
5. **Bukti di atas klaim.** Kode unik, foto bukti beli, dan konfirmasi terima punya komponen tersendiri yang mudah dipahami.

---

## 2. Design Tokens

### 2.1 Warna

| Token | Hex | Pemakaian |
|---|---|---|
| `--color-primary` | `#1F8A82` | Teal utama: tombol utama, header, tab aktif, banner |
| `--color-primary-dark` | `#166B65` | Hover/pressed tombol utama, teks di atas latar terang |
| `--color-primary-soft` | `#E3F3F1` | Latar ikon, chip, area terpilih |
| `--color-accent` | `#F26B4B` | Oranye: aksen, badge, penekanan kata pada judul, tombol sekunder |
| `--color-accent-soft` | `#FDE8E2` | Latar ikon layanan berwarna oranye |
| `--color-highlight` | `#F9B233` | Kuning: promo, saldo/cashback, peringatan lembut |
| `--color-highlight-soft` | `#FEF3D9` | Latar banner promo dan chip kuning |
| `--color-ink` | `#12254A` | Biru tua: judul dan teks utama |
| `--color-text-muted` | `#5B6B80` | Teks sekunder |
| `--color-border` | `#E6E8EC` | Garis pembatas, kontur kartu |
| `--color-bg` | `#FFF8F0` | Latar halaman (krem hangat) |
| `--color-surface` | `#FFFFFF` | Kartu, sheet, input |
| `--color-success` | `#2E9E5B` | Selesai, disetujui |
| `--color-warning` | `#F9B233` | Menunggu, perlu perhatian |
| `--color-danger` | `#D64545` | Batal, ditolak, sengketa |
| `--color-info` | `#2F7FD1` | Informasi netral |

Aturan penggunaan:

- Teal untuk aksi utama dan identitas; oranye hanya untuk aksen (maksimal satu aksen oranye dominan per layar); kuning untuk uang dan promo.
- Rasio kontras teks minimal 4,5:1. Teks putih hanya di atas `--color-primary`, `--color-primary-dark`, atau `--color-ink`; jangan di atas kuning.
- Status tidak boleh hanya dibedakan lewat warna: selalu sertakan ikon atau label teks.

### 2.2 Warna per layanan

| Layanan | Warna ikon | Latar ikon |
|---|---|---|
| Ojek | Kuning `#F9B233` | `#FEF3D9` |
| Jastip | Oranye `#F26B4B` | `#FDE8E2` |
| Saldo/Pendapatan | Kuning `#F9B233` | `#FEF3D9` |
| Sengketa/Bantuan | Merah `#D64545` | `#FBE5E5` |
| Umum/Profil | Teal `#1F8A82` | `#E3F3F1` |

### 2.3 Tipografi

Font utama: **Plus Jakarta Sans** (cadangan: `Poppins`, `Inter`, `system-ui`, `sans-serif`). Judul besar boleh memakai bobot ExtraBold untuk nuansa tegas seperti referensi.

| Gaya | Ukuran / Line-height | Bobot | Pemakaian |
|---|---|---|---|
| Display | 28 / 36 | 800 | Judul onboarding, hero |
| H1 | 22 / 30 | 700 | Judul layar |
| H2 | 18 / 26 | 700 | Judul bagian |
| H3 | 16 / 24 | 600 | Judul kartu |
| Body | 14 / 22 | 400 | Isi teks |
| Body-strong | 14 / 22 | 600 | Label, nilai penting |
| Caption | 12 / 18 | 400 | Keterangan, label bawah ikon |
| Price | 20 / 28 | 800 | Harga/tarif/total, angka tabular |

Aturan: angka uang memakai `font-variant-numeric: tabular-nums` dan format `Rp12.000`. Judul memakai `--color-ink`; satu kata kunci pada judul layar boleh diwarnai `--color-accent`.

### 2.4 Jarak, Radius, Bayangan

| Token | Nilai |
|---|---|
| Skala jarak | 4, 8, 12, 16, 20, 24, 32, 40 px (kelipatan 4) |
| Padding halaman | 16 px (kiri/kanan) |
| Radius kecil (chip, input kecil) | 8 px |
| Radius sedang (input, tombol) | 12 px |
| Radius besar (kartu, banner) | 16 px |
| Radius sheet atas | 24 px |
| Radius penuh (pill, avatar) | 999 px |
| Bayangan kartu | `0 2px 8px rgba(18, 37, 74, 0.06)` |
| Bayangan sheet/modal | `0 -4px 24px rgba(18, 37, 74, 0.12)` |

### 2.5 Ikon dan Ilustrasi

- Ikon berbasis garis dengan sudut membulat (gaya Lucide/Phosphor), ukuran 24 px; ikon layanan di dalam "tile" 48 px berlatar lembut dengan radius 12 px.
- Ilustrasi: bentuk datar sederhana, gelombang organik teal di bagian bawah/atas halaman sebagai dekorasi (maksimal 20% layar), lingkaran kuning/oranye transparan sebagai aksen kecil.
- Jangan memakai foto stok untuk elemen fungsional.

---

## 3. Komponen

### 3.1 Tombol

| Varian | Gaya | Pemakaian |
|---|---|---|
| Primary | Latar teal, teks putih, radius 12, tinggi 48 | Pesan Ojek, Titip, Terima |
| Secondary | Latar putih, border teal, teks teal | Aksi sekunder |
| Accent | Latar oranye, teks putih | Promo/CTA khusus (jarang) |
| Danger | Latar putih, border merah, teks merah | Batalkan, Ajukan Sengketa |
| Ghost | Tanpa latar, teks teal | "Lihat Semua", tautan |

Status: hover/pressed lebih gelap satu tingkat; disabled opasitas 40%; loading menampilkan spinner dan mengunci ketukan ganda (penting untuk aksi yang menahan saldo).

### 3.2 Input dan Pencarian

- Tinggi 48, radius 12, latar putih, border `--color-border`; fokus: border teal 2 px.
- Kolom pencarian beranda: ikon kaca pembesar di kiri, placeholder "Cari driver atau makanan...".
- Pesan galat di bawah input, warna `--color-danger`, dengan ikon; contoh: "Di luar jangkauan layanan".

### 3.3 Kartu Layanan (Tile Beranda)

- Tile persegi (3 kolom), ikon berwarna di atas, label caption di bawah.
- Dua tile utama (Ojek, Jastip) lebih besar di bagian atas; tile lain (Riwayat, Saldo, Bantuan) menyusul.

### 3.4 Kartu Driver

Isi: avatar, nama, badge layanan (Ojek / Jastip), rating **per layanan**, estimasi waktu tiba, tarif atau "mulai dari" upah, indikator sisa kapasitas.

- Badge kapasitas: hijau "Tersedia", kuning "Hampir penuh", abu "Sibuk".
- Driver tidak aktif tidak ditampilkan (PRD FR-DRV-06).

### 3.5 Kartu Item Katalog Jastip

Foto item (opsional), nama, warung sumber, harga beli, upah jastip, sisa slot ("Sisa 5 porsi"), tombol "Titip".

### 3.6 Ringkasan Harga

Blok khusus yang selalu muncul sebelum konfirmasi pesanan:

```
Tarif dasar zona        Rp3.000
Jarak 1,2 km x Rp2.000  Rp2.400
-------------------------------
Total                   Rp5.400   (teks Price, tebal)
Harga dikunci saat driver menerima
```

Untuk Jastip: baris Harga Beli, Upah Jastip, Ongkir, lalu Total. Teks "Harga dikunci saat driver menerima" selalu terlihat dengan ikon gembok.

### 3.7 Stepper Status Pesanan (Timeline)

Vertikal, satu titik per status, dengan waktu dan pelaku di setiap titik.

- Ojek: Menunggu Driver, Diterima, Di Titik Jemput, Dalam Perjalanan, Sampai, Selesai.
- Jastip: Menunggu Driver, Diterima, Sudah Dibeli, Dalam Pengantaran, Sampai, Selesai.
- Titik selesai: teal terisi dengan centang; titik aktif: teal berdenyut; titik belum: abu outline.
- Pesanan batal atau bersengketa menampilkan titik merah dengan alasan di bawahnya.

### 3.8 Badge Status

| Status | Warna | Ikon |
|---|---|---|
| Menunggu Driver | Kuning | jam |
| Diterima / Dalam proses | Biru (info) | panah |
| Sampai | Teal | pin |
| Selesai | Hijau | centang |
| Batal | Abu | silang |
| Sengketa | Merah | tanda seru |

### 3.9 Hitung Mundur Terima (Driver)

Cincin lingkaran dengan hitung mundur 2:00 pada kartu pesanan masuk; warna berubah dari teal menjadi kuning pada 30 detik terakhir dan merah pada 10 detik terakhir. Tombol "Terima" (primary) dan "Tolak" (secondary).

### 3.10 Kode Unik 4 Digit (Ojek)

- Penumpang: kartu besar menampilkan 4 digit dengan font tebal berukuran 40, jarak antar-digit lebar, dan petunjuk "Berikan kode ini ke driver saat naik" (atau sesuai alur PRD: dimasukkan penumpang ke aplikasi).
- Input kode: empat kotak terpisah, otomatis berpindah fokus, getar halus saat salah.

### 3.11 Unggah Bukti (Jastip)

Tombol kamera "Foto bukti beli (opsional)", pratinjau, tombol hapus/ganti. Foto terlihat oleh mahasiswa dan admin (jika sengketa).

### 3.12 Kartu Saldo

Latar teal dengan gradasi halus, label "Saldo", angka Price putih, tombol "Isi Saldo" (kuning) dan "Riwayat". Rincian di bawahnya: saldo ditahan (kuning) dan saldo tersedia.

### 3.13 Banner Promo/Info

Latar `--color-highlight-soft` atau teal, ilustrasi kecil di kanan, judul tebal, tombol "Lihat Promo" berbentuk pill. Dipakai untuk pengumuman admin juga.

### 3.14 Navigasi Bawah (Bottom Nav)

Empat tab: **Beranda**, **Pesanan**, **Favorit**, **Akun**. Ikon garis 24 px + label caption; tab aktif teal dan tebal, lainnya abu. Untuk pengguna yang juga driver, ada pengalih peran "Mode Driver" di halaman Akun (atau chip di header), bukan tab tambahan.

### 3.15 Sheet, Dialog, dan Toast

- Bottom sheet radius atas 24 untuk pemilihan titik, konfirmasi pesanan, filter.
- Dialog konfirmasi wajib untuk aksi tidak bisa dibatalkan (Selesaikan, Ajukan Sengketa, Setujui Penarikan).
- Toast singkat di atas bottom nav untuk keberhasilan; galat penting memakai banner di dalam layar, bukan toast.

### 3.16 Keadaan Kosong, Memuat, dan Galat

- Kosong: ilustrasi kecil + satu kalimat + satu tombol (mis. "Belum ada pesanan, ayo pesan ojek pertamamu").
- Memuat: skeleton kartu abu lembut, bukan spinner layar penuh.
- Di luar jangkauan: kartu kuning dengan ikon peta dan pesan "Titik di luar area layanan kampus".

---

## 4. Layar Utama

### 4.1 Mahasiswa

| Layar | Isi utama |
|---|---|
| Onboarding | 3 slide: dua layanan, harga terkunci, bukti terlacak; tombol "Masuk dengan email kampus" |
| Beranda | Salam ("Halo, [nama]!"), lokasi/zona, ikon notifikasi, pencarian, banner promo/info, tile Ojek dan Jastip, "Driver Populer", "Jastip Populer" |
| Daftar Driver | Filter layanan dan zona, urut (rating, tercepat, termurah), kartu driver |
| Profil Driver | Info, layanan dibuka, jam aktif, area, katalog jastip, rating per layanan, ulasan |
| Pesan Ojek | Pilih titik jemput dan tujuan (dari daftar titik), ringkasan tarif, tombol "Pesan Ojek" |
| Katalog / Pesan Jastip | Item, jumlah, titik jemput, ringkasan harga, tombol "Titip" |
| Menunggu Driver | Hitung mundur, info driver, tombol "Batalkan" (hanya sebelum diterima) |
| Pelacakan Pesanan | Stepper status, info driver (nomor HP tersamar), estimasi, kode unik/foto bukti, tombol "Konfirmasi Terima" saat sampai |
| Selesai dan Nilai | Rating bintang 1 sampai 5, ulasan singkat, ringkasan biaya |
| Riwayat Pesanan | Daftar dengan badge status, filter ojek/jastip |
| Saldo | Kartu saldo, isi saldo (simulasi), riwayat transaksi |
| Sengketa | Formulir keberatan, unggah bukti, status keputusan |
| Akun | Profil, titik tersimpan, daftar jadi driver, pengalih mode, keluar |

### 4.2 Driver

| Layar | Isi utama |
|---|---|
| Pendaftaran Driver | Unggah KTM, SIM, STNK, foto; status verifikasi |
| Dasbor Driver | Sakelar buka/tutup layanan (Ojek, Jastip), pendapatan hari ini, sisa kapasitas, pesanan aktif |
| Pesanan Masuk | Kartu dengan hitung mundur 2 menit, jarak, harga, tombol Terima/Tolak |
| Pesanan Aktif | Aksi bertahap sesuai status ("Sudah di titik jemput", "Sudah dibeli", "Sampai"), input kode unik, unggah foto |
| Katalog Jastip | Daftar item, tambah/ubah (nama, warung, harga beli, upah, slot) |
| Tarif dan Jam Aktif | Atur tarif/upah (dengan batas minimum zona), jam aktif, area |
| Pendapatan dan Penarikan | Rekap per layanan, ajukan penarikan, status |
| Rating dan Catatan | Rating per layanan, ulasan, catatan gagal antar |

### 4.3 Admin (web responsif)

Layout sidebar kiri + konten (tabel, filter). Tema sama, lebih padat.

| Layar | Isi utama |
|---|---|
| Verifikasi Driver | Antrean, pratinjau dokumen, setujui/tolak + alasan |
| Zona dan Titik | Peta/kotak zona, parameter tarif, daftar titik terverifikasi dan warung |
| Sengketa | Daftar, tampilan jejak lengkap (status, waktu, pelaku, jarak, foto, kode), keputusan (refund penuh/sebagian/teruskan) |
| Penarikan | Antrean, setujui/tolak + alasan |
| Laporan | Enam laporan dari PRD bagian 10 (peringkat driver, tren ojek per jam, item jastip, zona, pendapatan, pembatalan) |
| Jejak Audit | Tabel hanya-baca, tidak ada tombol ubah/hapus |

---

## 5. Pola Interaksi Penting

1. **Pesan sekali, jelas.** Tombol pesan menampilkan total pada labelnya ("Pesan Ojek, Rp5.400") dan mengunci ketukan ganda setelah ditekan.
2. **Penahanan saldo transparan.** Setelah memesan: "Rp5.400 ditahan. Dikembalikan penuh jika driver menolak."
3. **Batal vs sengketa.** Sebelum diterima, tombol "Batalkan" (merah outline). Setelah diterima, tombol berganti menjadi "Ajukan Sengketa" dengan teks penjelas.
4. **Konfirmasi terima wajib.** Saat status "Sampai", tombol "Konfirmasi Terima" menjadi aksi utama layar; saldo driver bertambah hanya setelahnya.
5. **Notifikasi perubahan status.** Setiap perpindahan status memicu notifikasi dengan bahasa singkat ("Driver sudah di titik jemput").
6. **Pengalih peran.** Chip "Mode Mahasiswa / Mode Driver" di Akun dan header; peralihan tidak memerlukan login ulang.
7. **Aksi destruktif dikonfirmasi.** Dialog dengan ringkasan dampak (uang, status) sebelum eksekusi.

---

## 6. Peta Layar ke Kebutuhan PRD

| Layar | Kebutuhan terkait |
|---|---|
| Pesan Ojek | FR-OJK-01 sampai 07, FR-PRC-01 sampai 03 |
| Pesan Jastip dan Katalog | FR-JST-01 sampai 06, FR-DRV-04 |
| Dasbor Driver | FR-DRV-03, FR-CAP-01 sampai 02, FR-SLOT-01 |
| Pesanan Masuk | FR-NTF-01, FR-OJK-03, FR-JST-03 |
| Pelacakan Pesanan | FR-AUD-01, FR-NTF-02 |
| Saldo | FR-BAL-01 sampai 02 |
| Sengketa | FR-DSP-01 sampai 03 |
| Penarikan | FR-WDR-01 sampai 02 |
| Verifikasi Driver | FR-DRV-01 sampai 02 |
| Zona dan Titik | FR-ZONE-01 sampai 04 |
| Jejak Audit | FR-AUD-01 sampai 03 |

---

## 7. Aksesibilitas dan Konten

- Target sentuh minimal 44 x 44 px; jarak antar tombol minimal 8 px.
- Kontras teks minimal 4,5:1; fokus keyboard terlihat jelas (cincin teal 2 px).
- Semua ikon berfungsi memiliki label teks atau `aria-label`.
- Status dan galat tidak bergantung warna saja.
- Dukung ukuran font sistem yang membesar tanpa memotong teks.
- Bahasa antarmuka: **Bahasa Indonesia** santai tapi sopan, kalimat pendek, kata kerja aktif ("Pesan Ojek", "Titip", "Konfirmasi Terima"). Hindari istilah teknis.
- Format: mata uang `Rp12.000`, jarak `1,2 km`, waktu 24 jam `13.45`, tanggal `6 Nov 2026`.

---

## 8. Gerak (Motion)

- Durasi 150 sampai 250 ms, easing `ease-out`.
- Transisi halaman: geser horizontal ringan; sheet: naik dari bawah.
- Titik status aktif berdenyut lembut; hitung mundur berupa cincin yang menyusut.
- Hormati pengaturan "kurangi gerakan" sistem: matikan denyut dan animasi dekoratif.

---

## 9. Mode Gelap (opsional, P2)

| Token | Nilai gelap |
|---|---|
| `--color-bg` | `#0F1B2D` |
| `--color-surface` | `#17263C` |
| `--color-ink` | `#F2F5F9` |
| `--color-text-muted` | `#A9B6C6` |
| `--color-primary` | `#37B3A9` |
| `--color-border` | `#2A3B54` |

Warna aksen dan status dipertahankan, dengan kecerahan disesuaikan agar kontras tetap memenuhi.

---

## 10. Contoh Token CSS

```css
:root {
  --color-primary: #1F8A82;
  --color-primary-dark: #166B65;
  --color-primary-soft: #E3F3F1;
  --color-accent: #F26B4B;
  --color-accent-soft: #FDE8E2;
  --color-highlight: #F9B233;
  --color-highlight-soft: #FEF3D9;
  --color-ink: #12254A;
  --color-text-muted: #5B6B80;
  --color-border: #E6E8EC;
  --color-bg: #FFF8F0;
  --color-surface: #FFFFFF;
  --color-success: #2E9E5B;
  --color-warning: #F9B233;
  --color-danger: #D64545;
  --color-info: #2F7FD1;

  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-sheet: 24px;
  --radius-full: 999px;

  --shadow-card: 0 2px 8px rgba(18, 37, 74, 0.06);
  --shadow-sheet: 0 -4px 24px rgba(18, 37, 74, 0.12);

  --font-sans: "Plus Jakarta Sans", "Poppins", "Inter", system-ui, sans-serif;
}
```

---

## 11. Catatan dan Asumsi

- File yang diunggah bernama `desain.md` ternyata berisi gambar JPEG (poster promo aplikasi super-app). Gaya visual (palet teal/oranye/kuning, kartu membulat, grid layanan, banner promo, bottom nav empat tab) diambil dari gambar tersebut; teks poster ("Jasa Pembuatan Aplikasi", kontak, kategori taksi/belanja/dll.) **tidak** dipakai karena bukan bagian dari KampusJek.
- Nilai hex adalah perkiraan dari gambar; sesuaikan bila sudah ada palet resmi.
- Nama font, nilai ukuran, dan bayangan adalah usulan awal, bukan keputusan final.
- Jumlah tab bawah dan isi beranda mengikuti referensi; sesuaikan bila alur sebenarnya berbeda.
- Pertanyaan terbuka dari PRD bagian 17 (mis. batas waktu konfirmasi, isi saldo, sanksi driver) belum tercermin sebagai layar dan perlu diputuskan lebih dulu.
