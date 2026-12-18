const express = require('express');
const router = express.Router();
const { get, all } = require('../config/db');

/**
 * Mengumpulkan konteks data live dari database agar AI bisa menjawab pertanyaan
 * seputar menu jastip, titik kampus, tarif zona, driver online, dan status user.
 */
async function buildLiveContext(userId) {
  const [drivers, zones, points, catalog] = await Promise.all([
    all(`
      SELECT dp.id, u.nama, dp.kendaraan, dp.area_layanan, dp.rating_ojek, dp.rating_jastip, dp.ojek_aktif, dp.jastip_aktif
      FROM driver_profiles dp
      JOIN users u ON u.id = dp.user_id
      WHERE dp.status_verifikasi = 'approved' AND dp.status_online = 1
      LIMIT 10
    `),
    all('SELECT kode, nama, tarif_dasar, tarif_per_km, tarif_min_ojek, upah_min_jastip, jarak_maks_km FROM zones'),
    all('SELECT nama, tipe, deskripsi FROM points WHERE terverifikasi = 1 LIMIT 20'),
    all(`
      SELECT c.nama_item, c.kategori, c.harga_beli, c.upah_jastip, p.nama AS warung_nama, u.nama AS driver_nama
      FROM catalog_items c
      JOIN points p ON p.id = c.warung_point_id
      JOIN driver_profiles dp ON dp.id = c.driver_id
      JOIN users u ON u.id = dp.user_id
      WHERE c.tersedia = 1
      LIMIT 15
    `)
  ]);

  let user = null;
  let recentOrders = [];
  if (userId) {
    user = await get('SELECT id, nama, role, saldo, saldo_ditahan, fakultas FROM users WHERE id = ?', [userId]);
    recentOrders = await all(`
      SELECT o.id, o.layanan, o.status, o.total_harga, o.created_at,
             p1.nama AS pickup_nama, p2.nama AS destination_nama, p3.nama AS warung_nama
      FROM orders o
      LEFT JOIN points p1 ON p1.id = o.pickup_point_id
      LEFT JOIN points p2 ON p2.id = o.destination_point_id
      LEFT JOIN points p3 ON p3.id = o.warung_point_id
      WHERE o.user_id = ?
      ORDER BY o.created_at DESC
      LIMIT 3
    `, [userId]);
  }

  return { drivers, zones, points, catalog, user, recentOrders };
}

/**
 * Format angka rupiah agar rapi dibaca.
 */
function formatRp(num) {
  return 'Rp' + Number(num || 0).toLocaleString('id-ID');
}

/**
 * Fallback asisten pintar berbasis data database lokal jika GEMINI_API_KEY belum diisi
 * atau jika koneksi ke Gemini API sedang gangguan.
 */
function generateLocalSmartReply(message, ctx) {
  const q = (message || '').toLowerCase();

  // 1. Cek menu / jastip / makanan
  if (/(jastip|makan|menu|minum|warung|kantin|beli|lapar|jajan)/.test(q)) {
    if (ctx.catalog.length === 0) {
      return 'Saat ini belum ada menu jastip yang aktif. Coba cek lagi sebentar lagi ya!';
    }
    const list = ctx.catalog
      .slice(0, 5)
      .map((item, i) => `${i + 1}. ${item.nama_item} (${item.warung_nama}) — ${formatRp(item.harga_beli)} + upah ${formatRp(item.upah_jastip)}`)
      .join('\n');
    return `Ini menu jastip yang lagi ready di PusJek hari ini:\n\n${list}\n\nKamu bisa langsung tap kartu menu di Beranda untuk pesan, lalu driver akan belikan dan antar ke titik kampusmu!`;
  }

  // 2. Cek tarif / ongkos / harga / ojek
  if (/(tarif|ongkos|harga|biaya|mahal|murah|ojek|estimasi)/.test(q)) {
    const z = ctx.zones[0];
    const minOjek = z ? formatRp(z.tarif_min_ojek) : 'Rp5.000';
    const perKm = z ? formatRp(z.tarif_per_km) : 'Rp2.000';
    const minJastip = z ? formatRp(z.upah_min_jastip) : 'Rp3.000';
    return `Tarif PusJek transparan dan langsung terkunci saat driver menerima pesanan:\n\n• Ojek Mahasiswa: mulai dari ${minOjek} (tarif/km sekitar ${perKm})\n• Upah Jastip: mulai dari ${minJastip} per pengantaran\n• Pembayaran aman: saldo ditahan otomatis saat pesan, dan baru masuk ke driver setelah kamu klik "Konfirmasi Terima".`;
  }

  // 3. Cara daftar jadi driver
  if (/(daftar|gabung|mitra|driver|syarat|ktm|sim|stnk|verif|acc)/.test(q)) {
    return `Mau gabung jadi Driver PusJek? Gampang banget!\n\n1. Buka tab **Akun** di kanan bawah\n2. Pilih menu **Pendaftaran Mitra Driver**\n3. Isi data motor & plat nomor, lalu unggah foto **KTM**, **SIM C**, dan **STNK**\n4. Tunggu verifikasi & ACC dari Admin Kampus\n\nSetelah di-ACC, kamu bisa langsung aktifkan layanan Ojek maupun Jastip lewat sakelar di Dashboard Driver.`;
  }

  // 4. Cek status pesanan / lacak
  if (/(pesanan|order|lacak|status|driverku|sampai|dimana)/.test(q)) {
    if (!ctx.user) {
      return 'Silakan login terlebih dahulu supaya aku bisa cek status pesananmu ya!';
    }
    if (ctx.recentOrders.length === 0) {
      return `Halo ${ctx.user.nama.split(' ')[0]}, kamu belum punya riwayat pesanan nih. Yuk cobain pesan Ojek atau Jastip dari Beranda!`;
    }
    const latest = ctx.recentOrders[0];
    const tujuan = latest.destination_nama || latest.warung_nama || '-';
    return `Pesanan terakhirmu (#${latest.id} • ${latest.layanan.toUpperCase()}):\n• Status: **${latest.status}**\n• Rute: ${latest.pickup_nama} ➔ ${tujuan}\n• Total: ${formatRp(latest.total_harga)}\n\nBuka tab **Pesanan** untuk lihat peta pelacakan live atau kode 4-digit ojeknya.`;
  }

  // 5. Cek saldo / wallet / topup
  if (/(saldo|dompet|topup|top up|uang|bayar|wallet)/.test(q)) {
    if (!ctx.user) {
      return 'Untuk melihat saldo dan riwayat dompet, silakan login dulu lewat tombol Login di pojok kanan atas ya.';
    }
    return `Info Dompet ${ctx.user.nama.split(' ')[0]}:\n• Saldo Aktif: **${formatRp(ctx.user.saldo)}**\n• Saldo Ditahan (escrow): ${formatRp(ctx.user.saldo_ditahan)}\n\nKamu bisa melakukan Top Up instan kapan saja di tab **Akun**.`;
  }

  // 6. Cek titik / lokasi / kampus / unila / itera / driver aktif
  if (/(titik|lokasi|jemput|kampus|unila|itera|zona|area|driver aktif|online)/.test(q)) {
    const samplePts = ctx.points.filter(p => p.tipe === 'jemput_tujuan').slice(0, 6).map(p => `• ${p.nama}`).join('\n');
    return `Saat ini ada **${ctx.drivers.length} driver online** yang siap melayani di area kampus.\n\nBeberapa titik jemput/tujuan populer:\n${samplePts}\n\nPeta di Beranda juga otomatis mendeteksi posisi GPS HP-mu dan mengurutkan titik terdekat!`;
  }

  // 7. Sapaan / umum
  const sapaan = ctx.user ? `Halo ${ctx.user.nama.split(' ')[0]}!` : 'Halo!';
  return `${sapaan} Aku **Asisten PusJek**. Kamu bisa tanya aku soal:\n• Menu jastip yang lagi ready hari ini\n• Estimasi tarif ojek & jastip kampus\n• Cara daftar jadi mitra driver\n• Status pesanan & saldo dompetmu\n\nMau tanya yang mana nih?`;
}

/**
 * Memanggil Google Gemini API dengan konteks live PusJek.
 */
async function callGeminiAPI(apiKey, message, history, ctx) {
  const systemText = [
    'Kamu adalah Asisten Pintar resmi untuk aplikasi PusJek (Ojek & Jastip Mahasiswa Kampus).',
    'Gunakan Bahasa Indonesia yang santai, ramah mahasiswa, sopan, ringkas, dan jelas.',
    'Jawab berdasarkan data live aplikasi PusJek berikut ini. Jika ditanya data spesifik yang tidak ada di konteks, katakan dengan jujur bahwa datanya tidak tersedia.',
    '',
    '=== DATA LIVE PUSJEK ===',
    `Driver Online (${ctx.drivers.length}): ${ctx.drivers.map(d => `${d.nama} (${d.kendaraan}, rating ojek ${d.rating_ojek})`).join('; ') || 'Tidak ada'}`,
    `Zona & Tarif: ${ctx.zones.map(z => `${z.nama}: min ojek ${formatRp(z.tarif_min_ojek)}, per km ${formatRp(z.tarif_per_km)}, min jastip ${formatRp(z.upah_min_jastip)}`).join('; ')}`,
    `Titik Kampus: ${ctx.points.map(p => `${p.nama} [${p.tipe}]`).join(', ')}`,
    `Menu Jastip Ready: ${ctx.catalog.map(c => `${c.nama_item} di ${c.warung_nama} (${formatRp(c.harga_beli)} + upah ${formatRp(c.upah_jastip)})`).join('; ') || 'Kosong'}`,
    ctx.user
      ? `User Login: ${ctx.user.nama} (Role: ${ctx.user.role}, Saldo: ${formatRp(ctx.user.saldo)}, Ditahan: ${formatRp(ctx.user.saldo_ditahan)})`
      : 'User belum login (pengunjung).',
    ctx.recentOrders.length > 0
      ? `Pesanan Terakhir User: ${ctx.recentOrders.map(o => `#${o.id} ${o.layanan} status ${o.status} total ${formatRp(o.total_harga)}`).join('; ')}`
      : ''
  ].filter(Boolean).join('\n');

  const contents = [];
  if (Array.isArray(history)) {
    for (const h of history.slice(-8)) {
      if (h && h.text && (h.sender === 'user' || h.sender === 'ai')) {
        contents.push({
          role: h.sender === 'user' ? 'user' : 'model',
          parts: [{ text: String(h.text) }]
        });
      }
    }
  }
  contents.push({ role: 'user', parts: [{ text: message }] });

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemText }] },
      contents,
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 500
      }
    })
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini HTTP ${response.status}: ${errText}`);
  }

  const data = await response.json();
  const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!reply) {
    throw new Error('Respons Gemini kosong');
  }
  return reply.trim();
}

// POST /api/ai/chat
router.post('/chat', async (req, res) => {
  try {
    const { message, history, userId } = req.body;
    if (!message || !String(message).trim()) {
      return res.status(400).json({ success: false, message: 'Pesan tidak boleh kosong' });
    }

    const cleanMessage = String(message).trim();
    const ctx = await buildLiveContext(userId);
    const apiKey = (process.env.GEMINI_API_KEY || '').trim();

    let reply = '';
    let mode = 'local';

    if (apiKey) {
      try {
        reply = await callGeminiAPI(apiKey, cleanMessage, history, ctx);
        mode = 'gemini';
      } catch (geminiErr) {
        console.warn('⚠️ Gemini API gagal, beralih ke Smart Local Fallback:', geminiErr.message);
        reply = generateLocalSmartReply(cleanMessage, ctx);
        mode = 'local';
      }
    } else {
      reply = generateLocalSmartReply(cleanMessage, ctx);
      mode = 'local';
    }

    res.json({
      success: true,
      reply,
      mode,
      quickSuggestions: [
        'Menu jastip yang ready apa?',
        'Estimasi tarif ojek kampus',
        'Cara daftar jadi driver',
        ctx.user ? 'Cek status pesananku' : 'Titik jemput di mana saja?'
      ]
    });
  } catch (err) {
    console.error('AI Chat Error:', err);
    res.status(500).json({ success: false, message: 'Gagal memproses pesan asisten AI' });
  }
});

module.exports = router;
