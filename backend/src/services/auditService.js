// Immutable Append-Only Audit Trail (PRD FR-AUD-01, FR-AUD-02, FR-AUD-03)
const { run } = require('../config/db');

async function logStatusChange({ orderId, statusAsal, statusTujuan, pelakuId, pelakuRole, alasan, dataTambahan }) {
  const sql = `
    INSERT INTO order_status_logs (order_id, status_asal, status_tujuan, pelaku_id, pelaku_role, alasan, data_tambahan)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;
  const result = await run(sql, [
    orderId,
    statusAsal || null,
    statusTujuan,
    pelakuId || null,
    pelakuRole || 'SYSTEM',
    alasan || null,
    dataTambahan ? JSON.stringify(dataTambahan) : null
  ]);
  return result;
}

module.exports = {
  logStatusChange
};

