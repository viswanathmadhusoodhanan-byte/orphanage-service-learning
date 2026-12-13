// Calculate distance in meters using Haversine formula
export function calculateDistanceMeters(lat1, lon1, lat2, lon2) {
  if (!lat1 || !lon1 || !lat2 || !lon2) return 0;
  const R = 6371e3; // Earth radius in meters
  const rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad;
  const dLon = (lon2 - lon1) * rad;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLon / 2) * Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function isWithinBranchGeoFence(userLat, userLng, branchLat, branchLng, maxRadiusMeters = 500) {
  const dist = calculateDistanceMeters(userLat, userLng, branchLat, branchLng);
  return {
    isWithin: dist <= maxRadiusMeters,
    distanceMeters: Math.round(dist)
  };
}
