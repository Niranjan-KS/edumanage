import type { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
type Payload = { id: string };
export const authenticate = asyncHandler(
  async (req: Request, _res: Response, next: NextFunction) => {
    const token = req.headers.authorization?.startsWith('Bearer ')
      ? req.headers.authorization.slice(7)
      : undefined;
    if (!token) throw new ApiError(401, 'Authentication required');
    let payload: Payload;
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET || 'dev-secret') as Payload;
    } catch {
      throw new ApiError(401, 'Invalid or expired token');
    }
    const user = await User.findById(payload.id);
    if (!user) throw new ApiError(401, 'User no longer exists');
    req.user = user;
    next();
  },
);
export const authorize =
  (...roles: string[]) =>
  (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role))
      return next(new ApiError(403, 'You do not have permission for this action'));
    next();
  };
