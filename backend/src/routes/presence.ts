import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
export const presenceRouter = Router();

const PRESENCE_EXPIRY_HOURS = 3;

presenceRouter.post('/', async (req, res) => {
  try {
    const { spotId } = req.body;
    if (!spotId || typeof spotId !== 'string') {
      return res.status(400).json({ error: 'spotId is required' });
    }

    const spot = await prisma.spot.findUnique({ where: { id: spotId } });
    if (!spot) return res.status(404).json({ error: 'Spot not found' });

    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + PRESENCE_EXPIRY_HOURS);

    await prisma.presence.create({
      data: { spotId, expiresAt },
    });

    const activeCount = await prisma.presence.count({
      where: {
        spotId,
        expiresAt: { gt: new Date() },
      },
    });

    res.status(201).json({ message: "I'm here!", count: activeCount });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to add presence' });
  }
});

presenceRouter.get('/:spotId', async (req, res) => {
  try {
    const { spotId } = req.params;

    await prisma.presence.deleteMany({
      where: { expiresAt: { lt: new Date() } },
    });

    const count = await prisma.presence.count({
      where: {
        spotId,
        expiresAt: { gt: new Date() },
      },
    });

    res.json({ count });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch presence' });
  }
});
