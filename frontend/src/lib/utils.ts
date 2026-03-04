export function haversineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Best fishing hours: 5-9am, 4-7pm (avoid midday heat)
export function isGoodFishingTime(): boolean {
  const h = new Date().getHours();
  return (h >= 5 && h <= 9) || (h >= 16 && h <= 19);
}

// Weather score: lower rain = better, wind 5-15 km/h ideal
export function weatherScore(rainProbability: number, windSpeed: number): number {
  const rainScore = Math.max(0, 100 - rainProbability);
  const windScore = windSpeed < 5 ? 80 : windSpeed <= 15 ? 100 : Math.max(0, 100 - (windSpeed - 15) * 5);
  return (rainScore + windScore) / 2;
}

// Ensure polygon ring is closed (first point = last point) for Leaflet
export function closePolygon(positions: [number, number][]): [number, number][] {
  if (positions.length < 3) return positions;
  const [first, last] = [positions[0], positions[positions.length - 1]];
  const closed = first[0] === last[0] && first[1] === last[1];
  return closed ? positions : [...positions, positions[0]];
}

// Generate lubuk region boundary - hexagon from center + radius (meters)
const DEG_PER_M = 1 / 111320;
export function getLubukBoundary(lat: number, lng: number, radiusM: number): [number, number][] {
  const lngScale = 1 / (111320 * Math.cos((lat * Math.PI) / 180));
  const points: [number, number][] = [];
  for (let i = 0; i < 6; i++) {
    const angle = (i * 60 * Math.PI) / 180;
    points.push([
      lat + radiusM * Math.cos(angle) * DEG_PER_M,
      lng + radiusM * Math.sin(angle) * lngScale,
    ]);
  }
  return points;
}

// Pancing score: higher = better for fishing (spotter count, verified, fish variety)
export function calcPancingScore(spot: { spotterCount: number; verificationStatus: string; fishTypes?: string[] | null }): number {
  const base = spot.spotterCount * 15;
  const verified = spot.verificationStatus === 'verified' ? 40 : 0;
  const fish = (spot.fishTypes?.length || 0) * 5;
  return base + verified + fish;
}
