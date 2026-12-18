// Wallet & Internal Balance Service (PRD FR-BAL-01, FR-BAL-02, BR-07)
const { get, run } = require('../config/db');

async function holdBalance(userId, orderId, amount, description = 'Penahanan saldo pesanan') {
  const user = await get('SELECT saldo, saldo_ditahan FROM users WHERE id = ?', [userId]);
  if (!user) throw new Error('User tidak ditemukan');
  if (user.saldo < amount) {
    throw new Error(`Saldo tidak mencukupi. Saldo Anda: Rp${Math.floor(user.saldo).toLocaleString('id-ID')}, dibutuhkan: Rp${Math.floor(amount).toLocaleString('id-ID')}`);
  }

  const newSaldo = user.saldo - amount;
  const newSaldoDitahan = user.saldo_ditahan + amount;

  await run('UPDATE users SET saldo = ?, saldo_ditahan = ? WHERE id = ?', [newSaldo, newSaldoDitahan, userId]);

  await run(
    `INSERT INTO wallet_transactions (user_id, order_id, tipe, nominal, saldo_sebelum, saldo_sesudah, keterangan)
     VALUES (?, ?, 'TAHAN', ?, ?, ?, ?)`,
    [userId, orderId, amount, user.saldo, newSaldo, description]
  );

  return { success: true, saldo: newSaldo, saldo_ditahan: newSaldoDitahan };
}

async function releaseHoldBalance(userId, orderId, amount, reason = 'Pengembalian saldo dibatalkan / ditolak') {
  const user = await get('SELECT saldo, saldo_ditahan FROM users WHERE id = ?', [userId]);
  if (!user) throw new Error('User tidak ditemukan');

  const newSaldoDitahan = Math.max(0, user.saldo_ditahan - amount);
  const newSaldo = user.saldo + amount;

  await run('UPDATE users SET saldo = ?, saldo_ditahan = ? WHERE id = ?', [newSaldo, newSaldoDitahan, userId]);

  await run(
    `INSERT INTO wallet_transactions (user_id, order_id, tipe, nominal, saldo_sebelum, saldo_sesudah, keterangan)
     VALUES (?, ?, 'REFUND', ?, ?, ?, ?)`,
    [userId, orderId, amount, user.saldo, newSaldo, reason]
  );

  return { success: true, saldo: newSaldo, saldo_ditahan: newSaldoDitahan };
}

async function completeOrderPayment(userId, driverProfileId, orderId, orderType, totalAmount, driverEarnings) {
  // Deduct from customer's held balance
  const user = await get('SELECT saldo, saldo_ditahan FROM users WHERE id = ?', [userId]);
  if (user) {
    const newSaldoDitahan = Math.max(0, user.saldo_ditahan - totalAmount);
    await run('UPDATE users SET saldo_ditahan = ? WHERE id = ?', [newSaldoDitahan, userId]);
    await run(
      `INSERT INTO wallet_transactions (user_id, order_id, tipe, nominal, saldo_sebelum, saldo_sesudah, keterangan)
       VALUES (?, ?, 'LEPAS', ?, ?, ?, 'Pembayaran pesanan selesai diserahkan ke driver')`,
      [userId, orderId, totalAmount, user.saldo, user.saldo]
    );
  }

  // Credit driver's balance
  const driverProfile = await get('SELECT user_id FROM driver_profiles WHERE id = ?', [driverProfileId]);
  if (!driverProfile) throw new Error('Driver profile tidak ditemukan');

  const driverUser = await get('SELECT saldo FROM users WHERE id = ?', [driverProfile.user_id]);
  const newDriverSaldo = driverUser.saldo + driverEarnings;

  await run('UPDATE users SET saldo = ? WHERE id = ?', [newDriverSaldo, driverProfile.user_id]);
  await run(
    `INSERT INTO wallet_transactions (user_id, order_id, tipe, nominal, saldo_sebelum, saldo_sesudah, keterangan)
     VALUES (?, ?, 'PENDAPATAN', ?, ?, ?, ?)`,
    [driverProfile.user_id, orderId, driverEarnings, driverUser.saldo, newDriverSaldo, `Pendapatan dari pesanan #${orderId} (${orderType.toUpperCase()})`]
  );

  return { success: true, driverSaldo: newDriverSaldo };
}

async function topUpBalance(userId, amount) {
  if (amount <= 0) throw new Error('Nominal isi saldo harus lebih dari 0');
  const user = await get('SELECT saldo FROM users WHERE id = ?', [userId]);
  if (!user) throw new Error('User tidak ditemukan');

  const newSaldo = user.saldo + amount;
  await run('UPDATE users SET saldo = ? WHERE id = ?', [newSaldo, userId]);

  await run(
    `INSERT INTO wallet_transactions (user_id, order_id, tipe, nominal, saldo_sebelum, saldo_sesudah, keterangan)
     VALUES (?, NULL, 'TOPUP', ?, ?, ?, 'Isi Saldo Simulasi')`,
    [userId, amount, user.saldo, newSaldo]
  );

  return { success: true, saldo: newSaldo };
}

module.exports = {
  holdBalance,
  releaseHoldBalance,
  completeOrderPayment,
  topUpBalance
};

