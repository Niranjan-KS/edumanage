import type { Request, Response } from 'express';
import { Notification } from '../models/Notification.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
export const listNotifications = asyncHandler(async (req: Request, res: Response) =>
  res.json({
    success: true,
    message: 'Notifications retrieved',
    data: await Notification.find({ userId: req.user?._id }).sort({ createdAt: -1 }).limit(30),
  }),
);
export const readNotification = asyncHandler(async (req: Request, res: Response) => {
  const item = await Notification.findOneAndUpdate(
    { _id: req.params.id, userId: req.user?._id },
    { read: true },
    { new: true },
  );
  if (!item) throw new ApiError(404, 'Notification not found');
  res.json({ success: true, message: 'Notification marked as read', data: item });
});
