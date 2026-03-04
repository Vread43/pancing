import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
export const dashboardRouter = Router();

dashboardRouter.get('/stats', async (req, res) => {
  try {
    const [spotCount, verifiedCount, competitionCount] = await Promise.all([
      prisma.spot.count(),
      prisma.spot.count({ where: { verificationStatus: 'verified' } }),
      prisma.competition.count(),
    ]);
    const activePresence = await prisma.presence.count({
      where: { expiresAt: { gt: new Date() } },
    });
    res.json({
      totalSpots: spotCount,
      verifiedSpots: verifiedCount,
      competitions: competitionCount,
      activeAnglers: activePresence,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

dashboardRouter.get('/hot-spots', async (req, res) => {
  try {
    const spots = await prisma.spot.findMany({
      orderBy: [{ spotterCount: 'desc' }, { createdAt: 'desc' }],
      take: 10,
    });
    const transformed = spots.map((s) => ({
      ...s,
      fishTypes: s.fishTypes ? (JSON.parse(s.fishTypes) as string[]) : null,
      regionBoundary: s.regionBoundary ? (JSON.parse(s.regionBoundary) as [number, number][]) : null,
      radius: s.radius ?? 500,
      pancingScore: (s.spotterCount * 15) + (s.verificationStatus === 'verified' ? 40 : 0) + ((s.fishTypes ? JSON.parse(s.fishTypes).length : 0) * 5),
    }));
    res.json(transformed.sort((a, b) => (b as { pancingScore: number }).pancingScore - (a as { pancingScore: number }).pancingScore));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch hot spots' });
  }
});

dashboardRouter.get('/fish-overview', async (req, res) => {
  try {
    const spots = await prisma.spot.findMany();
    const fishCount: Record<string, number> = {};
    for (const spot of spots) {
      if (!spot.fishTypes) continue;
      const fish = JSON.parse(spot.fishTypes) as string[];
      for (const f of fish) {
        fishCount[f] = (fishCount[f] || 0) + spot.spotterCount;
      }
    }
    const overview = Object.entries(fishCount)
      .map(([fish, count]) => ({ fish, count }))
      .sort((a, b) => b.count - a.count);
    res.json(overview);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch fish overview' });
  }
});
