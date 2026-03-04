import { Router } from 'express';

const weatherRouter = Router();

async function fetchOpenMeteo(lat: number, lng: number) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,precipitation,rain,wind_speed_10m,wind_direction_10m&hourly=precipitation_probability&timezone=Asia/Kuala_Lumpur`;
  const resp = await fetch(url);
  const data = await resp.json();
  if (data.error) throw new Error(data.reason || 'Weather fetch failed');
  const c = data.current;
  const hourly = data.hourly as { time?: string[]; precipitation_probability?: number[] };
  const now = new Date();
  const hourStr = now.toISOString().slice(0, 13);
  let rainProbability = 0;
  if (hourly?.time && hourly?.precipitation_probability) {
    const idx = hourly.time.findIndex((t: string) => t.startsWith(hourStr));
    if (idx >= 0) rainProbability = hourly.precipitation_probability[idx] ?? 0;
  }
  if (rainProbability === 0 && (c.precipitation ?? c.rain ?? 0) > 0) {
    rainProbability = Math.min(100, (c.precipitation ?? c.rain ?? 0) * 20);
  }
  return {
    lat,
    lng,
    temp: Math.round(c.temperature_2m),
    humidity: c.relative_humidity_2m,
    rain: c.precipitation ?? c.rain ?? 0,
    rainProbability,
    windSpeed: Math.round(c.wind_speed_10m),
    windDirection: c.wind_direction_10m,
  };
}

// Weather for map bounds - returns grid for interactive overlay
weatherRouter.get('/bounds', async (req, res) => {
  try {
    const sw = (req.query.sw as string)?.split(',').map(Number);
    const ne = (req.query.ne as string)?.split(',').map(Number);
    if (!sw || !ne || sw.length !== 2 || ne.length !== 2) {
      return res.status(400).json({ error: 'sw and ne required as lat,lng' });
    }
    const [swLat, swLng] = sw;
    const [neLat, neLng] = ne;
    const centerLat = (swLat + neLat) / 2;
    const centerLng = (swLng + neLng) / 2;
    // Fetch center + 4 corners for grid
    const points = [
      [centerLat, centerLng],
      [swLat, swLng],
      [swLat, neLng],
      [neLat, swLng],
      [neLat, neLng],
    ];
    const results = await Promise.all(
      points.map(([lat, lng]) => fetchOpenMeteo(lat, lng).catch(() => null))
    );
    const valid = results.filter(Boolean);
    const avgRain = valid.length
      ? valid.reduce((s, r) => s + (r?.rainProbability ?? 0), 0) / valid.length
      : 0;
    const avgTemp = valid.length
      ? Math.round(valid.reduce((s, r) => s + (r?.temp ?? 0), 0) / valid.length)
      : 0;
    res.json({
      center: valid[0] ?? null,
      grid: valid,
      avgRainProbability: Math.round(avgRain),
      avgTemp,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch weather' });
  }
});

weatherRouter.get('/', async (req, res) => {
  try {
    const lat = parseFloat(req.query.lat as string);
    const lng = parseFloat(req.query.lng as string);
    if (isNaN(lat) || isNaN(lng)) {
      return res.status(400).json({ error: 'lat and lng required' });
    }
    const data = await fetchOpenMeteo(lat, lng);
    res.json(data);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch weather' });
  }
});

export { weatherRouter };
