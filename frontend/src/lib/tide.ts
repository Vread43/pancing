// Mock tide data for Malaysia - simple sine wave based on time
// Real implementation would use NOAA or similar API
export interface TidePoint {
  time: string; // HH:mm
  height: number; // meters
  type: 'high' | 'low' | 'rising' | 'falling';
}

export function getTideDataForToday(): TidePoint[] {
  const points: TidePoint[] = [];

  // Malaysia: ~2 high, 2 low tides per day, ~6h between
  for (let h = 0; h < 24; h += 2) {
    const time = `${h.toString().padStart(2, '0')}:00`;
    // Simplified: high at ~6 and ~18, low at ~0 and ~12
    const phase = (h / 6) * Math.PI;
    const height = 1.2 + 0.8 * Math.sin(phase);
    const type = height > 1.8 ? 'high' : height < 0.8 ? 'low' : height > 1.2 ? 'rising' : 'falling';
    points.push({ time, height: Math.round(height * 100) / 100, type });
  }
  return points;
}
