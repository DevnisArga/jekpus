# Travel Assistant - Rekomendasi Wisata Lampung

Sistem rekomendasi destinasi wisata berbasis web untuk Provinsi Lampung.

## Stack
- **Backend:** PHP + Slim Framework
- **Frontend:** React + Vite
- **Database:** MySQL

## Setup

### Backend
```bash
cd backend
composer install
```

Konfigurasi `.env`:
```
DB_HOST=localhost
DB_PORT=3306
DB_NAME=travel_assistant
DB_USER=root
DB_PASS=

JWT_SECRET=your-secret-key
```

Jalankan migrations:
```bash
php -r "require 'vendor/autoload.php'; App\Config\Migration::run();"
```

Jalankan server (PHP 8.0+):
```bash
php -S localhost:8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Akses: http://localhost:3000

## Fitur Utama
- ✅ Registrasi & Login
- ✅ Input Preferensi Wisata
- ✅ Mesin Rekomendasi (scoring berbasis kriteria)
- ✅ Detail Destinasi + Galeri
- ✅ Sistem Ulasan & Rating
- ✅ Riwayat Rekomendasi
- ✅ Admin Panel (CRUD data)

## API Endpoints

### Auth
- `POST /api/auth/register` - Daftar akun baru
- `POST /api/auth/login` - Login

### Destinasi
- `GET /api/destinasi` - List destinasi (paginated)
- `GET /api/destinasi/detail/{id}` - Detail destinasi
- `GET /api/destinasi/search?q=...` - Search
- `GET /api/destinasi/filter?...` - Filter

### User
- `GET /api/preferensi` - Get preferensi
- `POST /api/preferensi` - Save preferensi
- `POST /api/rekomendasi` - Generate rekomendasi
- `GET /api/rekomendasi/history` - History

### Review
- `POST /api/ulasan` - Buat ulasan
- `GET /api/ulasan/{destinasi_id}` - List ulasan
- `DELETE /api/ulasan/{id}` - Delete ulasan

### Admin (require JWT + admin role)
- `POST /api/admin/destinasi` - Buat destinasi
- `PUT /api/admin/destinasi/{id}` - Update destinasi
- `DELETE /api/admin/destinasi/{id}` - Delete destinasi
- `POST /api/admin/kategori` - CRUD kategori
- `POST /api/admin/fakta` - CRUD fakta destinasi
- `POST /api/admin/aturan` - CRUD aturan rekomendasi

## Scoring Rekomendasi
- Kategori: 30%
- Aktivitas: 25%
- Fasilitas: 15%
- Wilayah: 15%
- Harga: 15%

## Database Schema
15 tabel termasuk: pengguna, destinasi, kategori, aktivitas, fasilitas, gambar, ulasan, preferensi, aturan rekomendasi, fakta destinasi, riwayat rekomendasi.

Co-Authored-By: Claude Code <noreply@anthropic.com>
