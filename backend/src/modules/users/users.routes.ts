import { Role } from '@prisma/client';
import { Request, Response, Router } from 'express';
import { prisma } from '../../config/prisma';
import { authenticate } from '../../middlewares/auth.middleware';
import { authorize } from '../../middlewares/role.middleware';
import { asyncHandler } from '../../utils/asyncHandler';

const router = Router();

router.get(
  '/operators',
  authenticate,
  authorize(Role.ADMIN),
  asyncHandler(async (_req: Request, res: Response) => {
    const operators = await prisma.user.findMany({
      where: { role: Role.OPERATOR },
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
      },
      orderBy: { name: 'asc' },
    });

    res.status(200).json({
      success: true,
      data: operators,
    });
  })
);

export default router;
