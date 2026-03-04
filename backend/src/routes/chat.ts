import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
export const chatRouter = Router();

chatRouter.get('/:spotId', async (req, res) => {
  try {
    const { spotId } = req.params;
    const limit = Math.min(parseInt(req.query.limit as string) || 50, 100);
    const messages = await prisma.spotChat.findMany({
      where: { spotId },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
    res.json(messages.reverse());
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch chat' });
  }
});

chatRouter.post('/:spotId', async (req, res) => {
  try {
    const { spotId } = req.params;
    const { message, author } = req.body;
    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return res.status(400).json({ error: 'Message required' });
    }
    const msg = await prisma.spotChat.create({
      data: {
        spotId,
        message: message.trim().slice(0, 500),
        author: author || 'anonymous',
      },
    });
    res.status(201).json(msg);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to send message' });
  }
});
