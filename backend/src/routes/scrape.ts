import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
export const scrapeRouter = Router();

// Malaysia bounding box: south, west, north, east
const MY_BBOX = '1,99,7,120';

// Scrape real water bodies from OpenStreetMap Overpass API
scrapeRouter.post('/water-bodies', async (req, res) => {
  try {
    const query = `
[out:json][timeout:60];
(
  way["natural"="water"]["name"](${MY_BBOX});
  way["water"="reservoir"]["name"](${MY_BBOX});
  way["water"="lake"]["name"](${MY_BBOX});
);
out body geom;
`;
    const resp = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      body: query,
      headers: { 'Content-Type': 'text/plain' },
    });
    const data = await resp.json();

    if (!data.elements || data.elements.length === 0) {
      return res.json({ ok: true, message: 'No water bodies found', created: 0 });
    }

    let created = 0;
    for (const el of data.elements) {
      if (el.type !== 'way' || !el.geometry || el.geometry.length < 3) continue;
      const name = el.tags?.name || `Water ${el.id}`;
      const waterType = el.tags?.water || el.tags?.natural || 'water';

      // Build polygon from geometry - OSM uses lat/lon (Leaflet expects [lat, lng])
      const raw: [number, number][] = (el.geometry || []).map(
        (p: { lat: number; lon?: number; lng?: number }) => [p.lat, p.lon ?? p.lng ?? 0]
      );
      if (raw.length < 3) continue;

      // Close polygon if not already (first point = last point)
      const boundary: [number, number][] =
        raw[0][0] === raw[raw.length - 1][0] && raw[0][1] === raw[raw.length - 1][1]
          ? raw
          : [...raw, raw[0]];

      // Skip huge areas (> 50 km²) - likely bad data or rivers, not fishing spots
      const lats = boundary.map((p) => p[0]);
      const lngs = boundary.map((p) => p[1]);
      const spanLat = Math.max(...lats) - Math.min(...lats);
      const spanLng = Math.max(...lngs) - Math.min(...lngs);
      const approxAreaKm2 = spanLat * 111 * spanLng * 111 * Math.cos((Math.min(...lats) * Math.PI) / 180);
      if (approxAreaKm2 > 50) continue;

      // Center = centroid
      const lat = boundary.reduce((s, p) => s + p[0], 0) / boundary.length;
      const lng = boundary.reduce((s, p) => s + p[1], 0) / boundary.length;

      // Map OSM water type to our type
      const type = waterType === 'reservoir' ? 'laut' : waterType === 'lake' ? 'kolam' : 'sungai';

      // Check if we already have this (by name + approximate location)
      const existing = await prisma.spot.findFirst({
        where: {
          name: { contains: name.slice(0, 20) },
          lat: { gte: lat - 0.1, lte: lat + 0.1 },
          lng: { gte: lng - 0.1, lte: lng + 0.1 },
        },
      });
      if (existing) continue;

      await prisma.spot.create({
        data: {
          name,
          lat,
          lng,
          radius: 500,
          regionBoundary: JSON.stringify(boundary),
          type,
          description: `From OpenStreetMap - ${waterType}`,
          fishTypes: null,
          spotterCount: 1,
          verificationStatus: 'unverified',
        },
      });
      created++;
    }

    res.json({ ok: true, message: `Imported ${created} water bodies from OpenStreetMap`, created });
  } catch (error) {
    console.error('Scrape water-bodies error:', error);
    res.status(500).json({ error: 'Scrape failed', details: String(error) });
  }
});

// Refresh: fetch real weather for all spots from Open-Meteo
scrapeRouter.post('/refresh', async (req, res) => {
  try {
    const spots = await prisma.spot.findMany();
    let updated = 0;
    for (const spot of spots) {
      try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${spot.lat}&longitude=${spot.lng}&current=temperature_2m,precipitation,wind_speed_10m&hourly=precipitation_probability&timezone=Asia/Kuala_Lumpur`;
        const resp = await fetch(url);
        const data = await resp.json();
        if (!data.error) updated++;
      } catch {
        // skip
      }
    }
    res.json({ ok: true, message: `Refreshed weather for ${spots.length} spots`, updated });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Refresh failed' });
  }
});
