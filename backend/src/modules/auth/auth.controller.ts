import { Request, Response } from 'express';
import { asyncHandler } from '../../utils/asyncHandler';
import { loginUser } from './auth.service';

export const loginHandler = asyncHandler(async (req: Request, res: Response) => {
  const result = await loginUser(req.body);
  res.status(200).json({
    success: true,
    data: result,
  });
});

export const meHandler = asyncHandler(async (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    data: {
      user: req.user,
    },
  });
});
