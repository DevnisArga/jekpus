# Setup Guide

## Prerequisites
- PHP 8.0+
- Composer
- Node.js 16+
- MySQL 5.7+

## Quick Start

### 1. Database Setup
```bash
# Create MySQL database
mysql -u root -p << EOF
CREATE DATABASE travel_assistant CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
EOF
```

### 2. Backend Setup
```bash
cd backend

# Install dependencies
composer install

# Run migrations & seed data
php cli.php setup

# Start server (PHP built-in)
php -S localhost:8000
```

Backend API: http://localhost:8000

### 3. Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

Frontend: http://localhost:3000

## Test Account (After Setup)
- Email: `test@example.com`
- Password: `password123`

(Create via Register page or update seed to include admin user)

## File Structure
```
.
├── backend/
│   ├── src/
│   │   ├── Config/          (Database, Migration, Seeder)
│   │   ├── Controllers/     (6 main controllers)
│   │   └── Middleware/      (Auth, CORS)
│   ├── routes/              (API routes)
│   ├── index.php            (Entry point)
│   ├── cli.php              (Setup CLI)
│   └── composer.json
└── frontend/
    ├── src/
    │   ├── components/      (Navbar)
    │   ├── pages/           (7 pages)
    │   ├── services/        (API client)
    │   ├── App.jsx
    │   └── main.jsx
    ├── public/
    ├── vite.config.js
    └── package.json
```

## Key Features Implemented

✅ **Phase 0**: Project structure, database schema
✅ **Phase 1**: Database tables (15), seed data (kabupaten, kategori, aktivitas, fasilitas, 10 destinasi)
✅ **Phase 2**: Auth (register, login, JWT), role-based access
✅ **Phase 3**: Preferensi input & storage
✅ **Phase 4**: Destinasi CRUD (admin), list/search/filter, detail view
✅ **Phase 5**: Rekomendasi engine (scoring: 30% kategori, 25% aktivitas, 15% fasilitas, 15% wilayah, 15% harga)
✅ **Phase 6**: Ulasan & rating system
✅ **Phase 7**: Riwayat rekomendasi
✅ **Phase 8**: Admin panel (CRUD destinasi, kategori, fakta, aturan)
✅ **Phase 9**: Security (bcrypt, input validation, JWT, CORS)

## Remaining Tasks (After Initial Setup)
- [ ] Admin user seeding
- [ ] More destinasi seed data (currently 10, can add more Lampung destinations)
- [ ] Image upload handling (gambar_destinasi)
- [ ] Production deployment setup
- [ ] Testing (unit & integration)
- [ ] Email verification (optional)
- [ ] Advanced rule engine with JSON DSL (currently basic scoring)

## API Documentation
See backend routes in: `backend/routes/`

Main endpoints:
- `POST /api/auth/register` - Register
- `POST /api/auth/login` - Login
- `GET /api/destinasi` - List destinasi
- `POST /api/preferensi` - Save preferences
- `POST /api/rekomendasi` - Get recommendations
- `POST /api/ulasan` - Add review
- `GET /api/rekomendasi/history` - Get history

Admin endpoints require `Authorization: Bearer <token>` with admin role.

## Troubleshooting

**Backend won't start:**
- Ensure MySQL is running: `mysql.server start` (Mac) or check Services (Windows)
- Check `.env` credentials: DB_HOST, DB_USER, DB_PASS
- Verify Composer installed: `composer --version`

**Frontend won't load:**
- Check backend is running on http://localhost:8000
- Verify frontend .env/vite config CORS settings
- Clear browser cache

**Database errors:**
- Run: `php cli.php setup` to recreate tables & seed

Co-Authored-By: Claude Code <noreply@anthropic.com>
