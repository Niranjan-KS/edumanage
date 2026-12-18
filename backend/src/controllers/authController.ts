import type { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
const tokenFor = (id: string) =>
  jwt.sign({ id }, process.env.JWT_SECRET || 'dev-secret', { expiresIn: '7d' });
export const login = asyncHandler(async (req: Request, res: Response) => {
  const user = await User.findOne({ email: String(req.body.email).toLowerCase() }).select(
    '+password',
  );
  if (!user || !(await user.comparePassword(req.body.password)))
    throw new ApiError(401, 'Invalid email or password');
  res.json({
    success: true,
    message: 'Login successful',
    data: { token: tokenFor(String(user._id)), user: user.toJSON() },
  });
});
export const me = asyncHandler(async (req: Request, res: Response) =>
  res.json({ success: true, message: 'Profile retrieved', data: req.user }),
);
