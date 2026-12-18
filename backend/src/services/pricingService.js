// Pricing Service based on PRD Section 5.4, FR-PRC-01, FR-PRC-02, FR-PRC-03

function calculateOjekPrice(distanceKm, zone, driverCustomRate = null) {
  const tarifDasar = zone.tarif_dasar;
  const ratePerKm = (driverCustomRate && driverCustomRate >= zone.tarif_per_km)
    ? driverCustomRate
    : zone.tarif_per_km;

  const tarifJarak = Math.round(distanceKm * ratePerKm);
  let total = tarifDasar + tarifJarak;

  // Minimum zone rate check
  if (total < zone.tarif_min_ojek) {
    total = zone.tarif_min_ojek;
  }

  return {
    jarak_km: distanceKm,
    tarif_dasar: tarifDasar,
    tarif_jarak: tarifJarak,
    total_harga: Math.round(total)
  };
}

function calculateJastipPrice(distanceKm, zone, items, driverCustomFee = null) {
  const tarifDasar = zone.tarif_dasar;
  const ratePerKm = zone.tarif_per_km;
  const ongkirJarak = Math.round(distanceKm * ratePerKm);
  const ongkirTotal = tarifDasar + ongkirJarak;

  let totalHargaBeli = 0;
  let totalUpahJastip = 0;

  for (const item of items) {
    const qty = item.jumlah || 1;
    totalHargaBeli += item.harga_beli * qty;
    
    // Upah per item must be at least zone upah_min_jastip
    const itemFee = Math.max(item.upah_jastip || 0, zone.upah_min_jastip);
    totalUpahJastip += itemFee * qty;
  }

  const grandTotal = totalHargaBeli + totalUpahJastip + ongkirTotal;

  return {
    jarak_km: distanceKm,
    ongkir: ongkirTotal,
    tarif_dasar: tarifDasar,
    tarif_jarak: ongkirJarak,
    harga_beli: Math.round(totalHargaBeli),
    upah_jastip: Math.round(totalUpahJastip),
    total_harga: Math.round(grandTotal),
    driver_earnings: Math.round(totalUpahJastip + ongkirTotal)
  };
}

module.exports = {
  calculateOjekPrice,
  calculateJastipPrice
};

