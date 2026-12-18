const express = require('express');
const router = express.Router();
const { get, all, run } = require('../config/db');
const { topUpBalance } = require('../services/walletService');

// Get wallet balance and transaction history
router.get('/history/:userId', async (req, res) => {
  try {
    const user = await get('SELECT id, nama, email, saldo, saldo_ditahan FROM users WHERE id = ?', [req.params.userId]);
    if (!user) return res.status(404).json({ success: false, message: 'User tidak ditemukan' });

    const transactions = await all(`
      SELECT * FROM wallet_transactions 
      WHERE user_id = ? 
      ORDER BY id DESC 
      LIMIT 50
    `, [req.params.userId]);

    res.json({ success: true, user, transactions });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Top-up simulated (FR-BAL-02)
router.post('/topup', async (req, res) => {
  try {
    const { userId, amount } = req.body;
    const nominal = parseFloat(amount);
    if (!nominal || nominal <= 0) {
      return res.status(400).json({ success: false, message: 'Nominal top up tidak valid' });
    }

    const result = await topUpBalance(userId, nominal);
    res.json({ success: true, saldo: result.saldo, message: `Saldo berhasil ditambah Rp${nominal.toLocaleString('id-ID')}` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;

