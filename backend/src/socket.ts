import { Server as HttpServer } from 'http';
import { Server } from 'socket.io';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export function setupSocket(server: HttpServer) {
  const io = new Server(server, {
    cors: { origin: '*' },
  });

  io.on('connection', (socket) => {
    socket.on('join_spot', (spotId: string) => {
      socket.join(`spot:${spotId}`);
    });

    socket.on('leave_spot', (spotId: string) => {
      socket.leave(`spot:${spotId}`);
    });

    socket.on('chat_message', async (data: { spotId: string; message: string; author?: string }) => {
      const { spotId, message, author } = data;
      if (!spotId || !message?.trim()) return;
      try {
        const msg = await prisma.spotChat.create({
          data: {
            spotId,
            message: message.trim().slice(0, 500),
            author: author || 'anonymous',
          },
        });
        io.to(`spot:${spotId}`).emit('new_message', msg);
      } catch (e) {
        console.error(e);
      }
    });
  });

  return io;
}
