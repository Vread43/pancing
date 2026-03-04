import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const prisma = new PrismaClient();
export const spotsRouter = Router();

const NEARBY_THRESHOLD_METERS = 50;
const DEGREES_PER_METER = 1 / 111320;

const addSpotSchema = z.object({
  name: z.string().min(1).max(200),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  radius: z.number().min(100).max(5000).optional(),
  regionBoundary: z.array(z.array(z.number())).optional(), // [[lat,lng],...]
  type: z.enum(['sungai', 'laut', 'kolam', 'lombong', 'jetty']),
  description: z.string().optional(),
  fishTypes: z.array(z.string()).optional(),
  topSpecies: z.string().optional(),
  safetyWarnings: z.array(z.string()).optional(),
  roadAccess: z.enum(['car', '4x4', 'walk', 'boat']).optional(),
});

function transformSpot(spot: { fishTypes: string | null; regionBoundary?: string | null; safetyWarnings?: string | null; topSpecies?: string | null; roadAccess?: string | null; viewCount?: number; [k: string]: unknown }) {
  const { fishTypes, regionBoundary, safetyWarnings, ...rest } = spot;
  return {
    ...rest,
    fishTypes: fishTypes ? (JSON.parse(fishTypes) as string[]) : null,
    regionBoundary: regionBoundary ? (JSON.parse(regionBoundary) as [number, number][]) : null,
    safetyWarnings: safetyWarnings ? (JSON.parse(safetyWarnings) as string[]) : null,
    radius: (spot as { radius?: number }).radius ?? 500,
    viewCount: (spot as { viewCount?: number }).viewCount ?? 0,
  };
}

spotsRouter.get('/', async (req, res) => {
  try {
    const spots = await prisma.spot.findMany({
      orderBy: { createdAt: 'desc' },
    });
    res.json(spots.map(transformSpot));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch spots' });
  }
});

spotsRouter.get('/:id', async (req, res) => {
  try {
    const spot = await prisma.spot.findUnique({
      where: { id: req.params.id },
      include: { presences: true },
    });
    if (!spot) return res.status(404).json({ error: 'Spot not found' });
    res.json(transformSpot(spot));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch spot' });
  }
});

spotsRouter.post('/', async (req, res) => {
  try {
    const parsed = addSpotSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.flatten() });
    }
    const { name, regionBoundary, type, description, fishTypes, topSpecies, safetyWarnings, roadAccess } = parsed.data;
    const hasPolygon = regionBoundary && regionBoundary.length >= 3;
    const lat = hasPolygon ? regionBoundary![0][0] : parsed.data.lat;
    const lng = hasPolygon ? regionBoundary![0][1] : parsed.data.lng;
    const radius = hasPolygon ? 500 : (parsed.data.radius ?? 500);

    const delta = NEARBY_THRESHOLD_METERS * DEGREES_PER_METER;
    const nearby = await prisma.spot.findFirst({
      where: {
        lat: { gte: lat - delta, lte: lat + delta },
        lng: { gte: lng - delta, lte: lng + delta },
      },
    });

    if (nearby) {
      const newSpotterCount = nearby.spotterCount + 1;
      const mergedFish = new Set<string>();
      try {
        const existing = nearby.fishTypes ? JSON.parse(nearby.fishTypes) : [];
        existing.forEach((f: string) => mergedFish.add(f));
        fishTypes?.forEach((f) => mergedFish.add(f));
      } catch {}
      const spot = await prisma.spot.update({
        where: { id: nearby.id },
        data: {
          spotterCount: newSpotterCount,
          verificationStatus: newSpotterCount >= 3 ? 'verified' : 'unverified',
          fishTypes: mergedFish.size ? JSON.stringify([...mergedFish]) : nearby.fishTypes,
        },
      });
      await prisma.spotReport.create({
        data: { spotId: nearby.id, lat, lng, spotName: name, spotType: type },
      });
      return res.status(201).json(transformSpot(spot));
    }

    const spot = await prisma.spot.create({
      data: {
        name,
        lat,
        lng,
        radius,
        regionBoundary: regionBoundary?.length >= 3 ? JSON.stringify(regionBoundary) : null,
        type,
        description,
        fishTypes: fishTypes?.length ? JSON.stringify(fishTypes) : null,
        topSpecies: topSpecies || null,
        safetyWarnings: safetyWarnings?.length ? JSON.stringify(safetyWarnings) : null,
        roadAccess: roadAccess || null,
        spotterCount: 1,
        verificationStatus: 'unverified',
      },
    });
    await prisma.spotReport.create({
      data: { spotId: spot.id, lat, lng, spotName: name, spotType: type },
    });
    res.status(201).json(transformSpot(spot));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create spot' });
  }
});
