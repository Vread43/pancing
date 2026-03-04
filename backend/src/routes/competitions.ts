import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
export const competitionsRouter = Router();

competitionsRouter.get('/', async (req, res) => {
  try {
    const competitions = await prisma.competition.findMany({
      orderBy: { date: 'asc' },
    });
    res.json(competitions);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch competitions' });
  }
});
