import { Prisma, Role } from '@prisma/client';
import { Request, Response, Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/prisma';
import { authenticate } from '../../middlewares/auth.middleware';
import { authorize } from '../../middlewares/role.middleware';
import { validate } from '../../middlewares/validate.middleware';
import { asyncHandler } from '../../utils/asyncHandler';

const activityQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  search: z.string().trim().optional(),
});

const router = Router();

router.get(
  '/',
  authenticate,
  authorize(Role.ADMIN),
  validate(activityQuerySchema, 'query'),
  asyncHandler(async (req: Request, res: Response) => {
    const query = req.query as unknown as z.infer<typeof activityQuerySchema>;
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 10;
    const skip = (page - 1) * limit;

    const where: Prisma.ActivityLogWhereInput = query.search
      ? {
          OR: [
            { orderNumber: { contains: query.search, mode: 'insensitive' } },
            { orderTitle: { contains: query.search, mode: 'insensitive' } },
            { actorName: { contains: query.search, mode: 'insensitive' } },
            { details: { contains: query.search, mode: 'insensitive' } },
          ],
        }
      : {};

    const [entries, total] = await Promise.all([
      prisma.activityLog.findMany({
        where,
        orderBy: [{ createdAt: 'desc' }],
        skip,
        take: limit,
      }),
      prisma.activityLog.count({ where }),
    ]);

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
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  })
);

export default router;
