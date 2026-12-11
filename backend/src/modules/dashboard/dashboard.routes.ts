import { Request, Response, Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { asyncHandler } from '../../utils/asyncHandler';
import { getDashboardSummary } from './dashboard.service';

const router = Router();

router.get(
  '/',
  authenticate,
  asyncHandler(async (req: Request, res: Response) => {
    const summary = await getDashboardSummary(req.user!);
    res.status(200).json({
      success: true,
      data: summary,
    });
  })
);

export default router;
