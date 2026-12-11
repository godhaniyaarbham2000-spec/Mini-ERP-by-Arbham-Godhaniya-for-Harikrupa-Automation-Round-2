import { Role } from '@prisma/client';
import { NextFunction, Request, Response } from 'express';
import { AppError } from '../utils/AppError';

export const authorize = (...allowedRoles: Role[]) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      throw new AppError(401, 'Authentication required.');
    }

    if (!allowedRoles.includes(req.user.role)) {
      throw new AppError(
        403,
        'Access denied. You do not have permission to perform this action.'
      );
    }

    next();
  };
};
