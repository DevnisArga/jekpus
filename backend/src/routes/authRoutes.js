const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { promisify } = require('util');
const { get, all, run } = require('../config/db');
const { authenticateToken, JWT_SECRET } = require('../middleware/authMiddleware');

const scrypt = promisify(crypto.scrypt);

async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = await scrypt(password, salt, 64);
  return `${salt}:${derivedKey.toString('hex')}`;
}

async function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;

  const [salt, key] = storedHash.split(':');
  const derivedKey = await scrypt(password, salt, 64);
  const storedKey = Buffer.from(key, 'hex');

  return storedKey.length === derivedKey.length &&
    crypto.timingSafeEqual(storedKey, derivedKey);
}

function generateToken(user) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role
    },
    JWT_SECRET,
    { expiresIn: '30d' }
  );
}

// 1. REGISTRASI MAHASISWA
router.post('/register', async (req, res) => {
  try {
    const { nama, email, password, phone } = req.body;

    if (!nama || !email || !password || !phone) {
      return res.status(400).json({
        success: false,
        message: 'Semua data wajib diisi'
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Format email tidak valid'
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password minimal 8 karakter'
      });
    }

    const existing = await get(
      'SELECT id FROM users WHERE email = ?',
      [cleanEmail]
    );

    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'Email sudah terdaftar'
      });
    }

    const passwordHash = await hashPassword(password);

    const result = await run(
      `INSERT INTO users
       (nama, email, password_hash, phone, role, saldo)
       VALUES (?, ?, ?, ?, 'mahasiswa', 50000)`,
      [nama.trim(), cleanEmail, passwordHash, phone.trim()]
    );

    const user = await get(
      `SELECT id, nama, email, phone, role, saldo,
       saldo_ditahan, avatar, fakultas, nim
       FROM users WHERE id = ?`,
      [result.id]
    );

    const token = generateToken(user);

    res.status(201).json({
      success: true,
      message: 'Registrasi berhasil',
      token,
      user
    });

  } catch (err) {
    console.error('Error in register:', err);
    res.status(500).json({
      success: false,
      message: 'Registrasi gagal'
    });
  }
});

// 2. LOGIN EMAIL DAN PASSWORD
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email dan password wajib diisi'
      });
    }

    const user = await get(
      'SELECT * FROM users WHERE email = ?',
      [email.trim().toLowerCase()]
    );

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Email atau password salah'
      });
    }

    let isValid = false;
    if (user.password_hash) {
      isValid = await verifyPassword(password, user.password_hash);
    } else if (password === 'password123') {
      // Fallback untuk akun seed lama yang belum diisi password_hash
      isValid = true;
      const newHash = await hashPassword('password123');
      await run('UPDATE users SET password_hash = ? WHERE id = ?', [newHash, user.id]);
    }

    if (!isValid) {
      return res.status(401).json({
        success: false,
        message: 'Email atau password salah'
      });
    }

    if (user.role === 'driver') {
      const driver = await get(
        'SELECT * FROM driver_profiles WHERE user_id = ?',
        [user.id]
      );

      if (!driver || driver.status_verifikasi !== 'approved') {
        return res.status(403).json({
          success: false,
          message: 'Akun driver belum diverifikasi admin'
        });
      }
    }

    delete user.password_hash;

    const driverProfile = await get(
      'SELECT * FROM driver_profiles WHERE user_id = ?',
      [user.id]
    );

    const token = generateToken(user);

    res.json({
      success: true,
      message: 'Login berhasil',
      token,
      user,
      driverProfile: driverProfile || null
    });

  } catch (err) {
    console.error('Error in login:', err);
    res.status(500).json({
      success: false,
      message: 'Login gagal'
    });
  }
});

// 3. VERIFIKASI TOKEN & AMBIL PROFIL PENGGUNA SAAT INI (PERSISTENT LOGIN)
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const user = await get(
      `SELECT id, nama, email, phone, role, saldo,
       saldo_ditahan, avatar, fakultas, nim
       FROM users WHERE id = ?`,
      [req.user.id]
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Pengguna tidak ditemukan'
      });
    }

    const driverProfile = await get(
      'SELECT * FROM driver_profiles WHERE user_id = ?',
      [user.id]
    );

    res.json({
      success: true,
      user,
      driverProfile: driverProfile || null
    });
  } catch (err) {
    console.error('Error in /me:', err);
    res.status(500).json({
      success: false,
      message: err.message || 'Gagal memuat profil'
    });
  }
});

// 4. PROFIL PENGGUNA BERDASARKAN ID (BACKWARD COMPATIBILITY)
router.get('/me/:id', async (req, res) => {
  try {
    const user = await get(
      `SELECT id, nama, email, phone, role, saldo,
       saldo_ditahan, avatar, fakultas, nim
       FROM users WHERE id = ?`,
      [req.params.id]
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User tidak ditemukan'
      });
    }

    const driverProfile = await get(
      'SELECT * FROM driver_profiles WHERE user_id = ?',
      [user.id]
    );

    res.json({
      success: true,
      user,
      driverProfile: driverProfile || null
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
});

// 5. LOGOUT ENDPOINT
router.post('/logout', (req, res) => {
  res.json({
    success: true,
    message: 'Logout berhasil'
  });
});

// 6. DAFTAR AKUN (UNTUK ADMIN DASHBOARD VERIFIKASI DRIVER)
router.get('/accounts', async (req, res) => {
  try {
    const users = await all(`
      SELECT u.id, u.nama, u.email, u.phone, u.role, u.saldo, u.nim, u.fakultas, u.avatar,
             dp.id as driver_profile_id, dp.plat_nomor, dp.kendaraan, dp.status_verifikasi,
             dp.ojek_aktif, dp.jastip_aktif, dp.ktm_url, dp.sim_url
      FROM users u
      LEFT JOIN driver_profiles dp ON dp.user_id = u.id
      ORDER BY u.id ASC
    `);
    res.json({ success: true, users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// 7. SWITCH ROLE
router.post('/switch-role', async (req, res) => {
  try {
    const { userId, targetRole } = req.body;
    if (!userId || !targetRole) {
      return res.status(400).json({ success: false, message: 'userId dan targetRole wajib diisi' });
    }

    await run('UPDATE users SET role = ? WHERE id = ?', [targetRole, userId]);

    const user = await get(
      `SELECT id, nama, email, phone, role, saldo,
       saldo_ditahan, avatar, fakultas, nim
       FROM users WHERE id = ?`,
      [userId]
    );

    const token = generateToken(user);
    res.json({ success: true, user, token });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
