import { Role } from '@prisma/client';
import { Request, Response, Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/prisma';
import { authenticate } from '../../middlewares/auth.middleware';
import { authorize } from '../../middlewares/role.middleware';
import { validate } from '../../middlewares/validate.middleware';
import { asyncHandler } from '../../utils/asyncHandler';

const activityQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

const router = Router();

router.get(
  '/',
  authenticate,
  authorize(Role.ADMIN),
  validate(activityQuerySchema, 'query'),
  asyncHandler(async (req: Request, res: Response) => {
    const limit = Number((req.query as unknown as { limit: number }).limit) || 10;

    const entries = await prisma.activityLog.findMany({
      orderBy: [{ createdAt: 'desc' }],
      take: limit,
    });

    res.status(200).json({
      success: true,
      data: entries.map((entry) => ({
        id: entry.id,
        workOrderId: entry.workOrderId,
        orderNumber: entry.orderNumber,
        orderTitle: entry.orderTitle,
        actorId: entry.actorId,
        actorName: entry.actorName,
        action: entry.action,
        details: entry.details,
        createdAt: entry.createdAt.toISOString(),
      })),
    });
  })
);

export default router;
