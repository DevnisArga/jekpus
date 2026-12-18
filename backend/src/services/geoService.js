// Geo Service: Haversine distance and Zone boundaries validation

function getDistanceFromLatLonInKm(lat1, lon1, lat2, lon2) {
  const R = 6371; // Radius of the earth in km
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c; // Distance in km
  return Math.round(d * 100) / 100; // 2 decimal places
}

function deg2rad(deg) {
  return deg * (Math.PI / 180);
}

// Validate whether a coordinate is within zone boundaries
function isPointInZone(pointLat, pointLng, zone) {
  const distance = getDistanceFromLatLonInKm(
    pointLat,
    pointLng,
    zone.center_lat,
    zone.center_lng
  );
  return distance <= zone.radius_km;
}

module.exports = {
  getDistanceFromLatLonInKm,
  isPointInZone
};

