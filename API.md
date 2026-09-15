# API Documentation

## Base URL
```
http://localhost:8000/api
```

## Authentication
Use JWT token in Authorization header:
```
Authorization: Bearer <token>
```

---

## Auth Endpoints

### Register
```
POST /api/auth/register
Content-Type: application/json

{
  "nama": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}

Response 201:
{
  "message": "User registered successfully"
}
```

### Login
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}

Response 200:
{
  "token": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "user": {
    "id": 1,
    "nama": "John Doe",
    "email": "john@example.com",
    "role": "user"
  }
}
```

---

## Destinasi Endpoints

### List Destinasi (Paginated)
```
GET /api/destinasi?page=1

Response 200:
{
  "data": [
    {
      "id": 1,
      "nama": "Pantai Teluk Kiluan",
      "deskripsi": "...",
      "lokasi": "Desa Kiluan, Lampung Barat",
      "kabupaten": "Lampung Barat",
      "harga_min": 25000,
      "harga_max": 100000,
      "rating": 4.5,
      "jam_buka": "06:00",
      "jam_tutup": "18:00"
    }
  ],
  "total": 10,
  "page": 1,
  "per_page": 10
}
```

### Get Destinasi Detail
```
GET /api/destinasi/detail/{id}

Response 200:
{
  "id": 1,
  "nama": "Pantai Teluk Kiluan",
  "deskripsi": "...",
  "lokasi": "...",
  "kabupaten": "Lampung Barat",
  "latitude": -5.3514,
  "longitude": 104.6631,
  "harga_min": 25000,
  "harga_max": 100000,
  "rating": 4.5,
  "jam_buka": "06:00",
  "jam_tutup": "18:00",
  "kategori": [
    {"id": 1, "nama": "Pantai", "deskripsi": "..."}
  ],
  "aktivitas": [
    {"id": 2, "nama": "Berenang", "deskripsi": "..."}
  ],
  "fasilitas": [
    {"id": 1, "nama": "Parkir", "deskripsi": "..."}
  ],
  "gambar": [
    {"url": "https://...", "judul": "..."}
  ],
  "ulasan": [
    {
      "id": 1,
      "pengguna_nama": "John Doe",
      "rating": 5,
      "isi_ulasan": "Sangat bagus!",
      "created_at": "2026-09-15T02:16:09Z"
    }
  ]
}
```

### Search Destinasi
```
GET /api/destinasi/search?q=pantai

Response 200:
[
  {
    "id": 1,
    "nama": "Pantai Teluk Kiluan",
    ...
  }
]
```

### Filter Destinasi
```
GET /api/destinasi/filter?kategori=1&harga_min=20000&harga_max=100000&kabupaten_id=4

Response 200:
[
  {
    "id": 1,
    ...
  }
]
```

---

## Preferensi Endpoints

### Get User Preferensi
```
GET /api/preferensi
Authorization: Bearer <token>

Response 200:
{
  "id": 1,
  "pengguna_id": 1,
  "kategori_ids": [1, 3, 5],
  "aktivitas_ids": [2, 3],
  "fasilitas_ids": [1, 2, 3],
  "kabupaten_kota_ids": [1, 4],
  "durasi_min": 1,
  "durasi_max": 3,
  "anggaran_min": 500000,
  "anggaran_max": 2000000,
  "suasana": "santai"
}
```

### Save Preferensi
```
POST /api/preferensi
Authorization: Bearer <token>
Content-Type: application/json

{
  "kategori_ids": [1, 3, 5],
  "aktivitas_ids": [2, 3],
  "fasilitas_ids": [1, 2, 3],
  "kabupaten_kota_ids": [1, 4],
  "durasi_min": 1,
  "durasi_max": 3,
  "anggaran_min": 500000,
  "anggaran_max": 2000000
}

Response 200:
{
  "message": "Preferensi saved"
}
```

---

## Rekomendasi Endpoints

### Generate Rekomendasi
```
POST /api/rekomendasi
Authorization: Bearer <token>

Response 200:
[
  {
    "destinasi": {
      "id": 1,
      "nama": "Pantai Teluk Kiluan",
      ...
    },
    "score": 85.5,
    "breakdown": {
      "kategori": 100,
      "aktivitas": 80,
      "fasilitas": 75,
      "wilayah": 100,
      "harga": 70
    },
    "alasan": "Kategori cocok dengan preferensi, Menawarkan aktivitas yang Anda sukai, ..."
  }
]
```

### Get Rekomendasi History
```
GET /api/rekomendasi/history
Authorization: Bearer <token>

Response 200:
[
  {
    "id": 1,
    "pengguna_id": 1,
    "preferensi_snapshot": {...},
    "hasil_ranking": [...],
    "created_at": "2026-09-15T02:16:09Z"
  }
]
```

---

## Ulasan Endpoints

### Buat Ulasan
```
POST /api/ulasan
Authorization: Bearer <token>
Content-Type: application/json

{
  "destinasi_id": 1,
  "rating": 5,
  "isi_ulasan": "Destinasi yang sangat bagus!"
}

Response 201:
{
  "message": "Review created"
}
```

### List Ulasan per Destinasi
```
GET /api/ulasan/{destinasi_id}

Response 200:
[
  {
    "id": 1,
    "pengguna_id": 1,
    "pengguna_nama": "John Doe",
    "rating": 5,
    "isi_ulasan": "...",
    "created_at": "2026-09-15T02:16:09Z"
  }
]
```

### Hapus Ulasan
```
DELETE /api/ulasan/{id}
Authorization: Bearer <token>

Response 200:
{
  "message": "Review deleted"
}
```

---

## Admin Endpoints (role: admin required)

### Buat Destinasi
```
POST /api/admin/destinasi
Authorization: Bearer <token>
Content-Type: application/json

{
  "nama": "Pantai Baru",
  "deskripsi": "Pantai dengan pemandangan indah",
  "lokasi": "...",
  "kabupaten_kota_id": 1,
  "latitude": -5.3514,
  "longitude": 104.6631,
  "harga_min": 25000,
  "harga_max": 100000,
  "jam_buka": "06:00",
  "jam_tutup": "18:00"
}

Response 201:
{
  "id": 11,
  "message": "Destinasi created"
}
```

### Update Destinasi
```
PUT /api/admin/destinasi/{id}
Authorization: Bearer <token>
Content-Type: application/json

{...same fields...}

Response 200:
{
  "message": "Destinasi updated"
}
```

### Delete Destinasi
```
DELETE /api/admin/destinasi/{id}
Authorization: Bearer <token>

Response 200:
{
  "message": "Destinasi deleted"
}
```

### Similar for Kategori, Fakta, Aturan
```
POST /api/admin/kategori
POST /api/admin/fakta
POST /api/admin/aturan
(+ PUT/DELETE variants)
```

---

## Error Responses

### 400 Bad Request
```json
{
  "error": "Invalid input"
}
```

### 401 Unauthorized
```json
{
  "error": "Invalid credentials"
}
```

### 403 Forbidden
```json
{
  "error": "Unauthorized"
}
```

### 404 Not Found
```json
{
  "error": "Destinasi not found"
}
```

### 409 Conflict
```json
{
  "error": "Email already exists"
}
```

---

## Testing with cURL

```bash
# Register
curl -X POST http://localhost:8000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"nama":"Test","email":"test@test.com","password":"password123"}'

# Login
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"password123"}'

# List destinasi
curl http://localhost:8000/api/destinasi

# Get detail
curl http://localhost:8000/api/destinasi/detail/1
```

Co-Authored-By: Claude Code <noreply@anthropic.com>
