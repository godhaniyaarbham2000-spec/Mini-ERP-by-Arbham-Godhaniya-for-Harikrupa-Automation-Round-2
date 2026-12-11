import { Role } from '@prisma/client';
import { Server as HttpServer } from 'http';
import jwt from 'jsonwebtoken';
import { Server, Socket } from 'socket.io';
import { env } from '../config/env';

interface SocketUser {
  id: string;
  role: Role;
}

interface WorkOrderEventPayload {
  type: 'CREATED' | 'UPDATED' | 'DELETED';
  workOrderId: string;
  orderNumber: string;
  assignedToId?: string | null;
  previousAssignedToId?: string | null;
  actorId: string;
  actorName: string;
}

let ioInstance: Server | null = null;

export const initSocket = (httpServer: HttpServer): Server => {
  const io = new Server(httpServer, {
    cors: {
      origin: env.corsOrigin,
      credentials: true,
    },
  });

  io.use((socket: Socket, next) => {
    const rawToken =
      (socket.handshake.auth?.token as string | undefined) ||
      socket.handshake.headers.authorization?.replace(/^Bearer\s+/i, '');

    if (!rawToken) {
      return next(new Error('Unauthorized'));
    }

    try {
      const payload = jwt.verify(rawToken, env.jwtSecret) as { sub: string; role: Role };
      socket.data.user = { id: payload.sub, role: payload.role } satisfies SocketUser;
      return next();
    } catch {
      return next(new Error('Unauthorized'));
    }
  });

  io.on('connection', (socket: Socket) => {
    const user = socket.data.user as SocketUser | undefined;
    if (!user) {
      socket.disconnect();
      return;
    }

    socket.join(`user:${user.id}`);
    if (user.role === Role.ADMIN) {
      socket.join('role:ADMIN');
    }
  });

  ioInstance = io;
  return io;
};

export const emitWorkOrderChanged = (payload: WorkOrderEventPayload): void => {
  if (!ioInstance) {
    return;
  }

  const rooms = new Set<string>(['role:ADMIN']);
  if (payload.assignedToId) {
    rooms.add(`user:${payload.assignedToId}`);
  }
  if (payload.previousAssignedToId) {
    rooms.add(`user:${payload.previousAssignedToId}`);
  }

  for (const room of rooms) {
    ioInstance.to(room).emit('workOrder:changed', payload);
  }
};
