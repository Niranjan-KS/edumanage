import type { Request, Response } from 'express';
import { Timetable } from '../models/Timetable.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
export const createTimetable = asyncHandler(async (req: Request, res: Response) => {
  const clash = await Timetable.findOne({
    courseId: req.body.courseId,
    semester: req.body.semester,
    day: req.body.day,
    startTime: { $lt: req.body.endTime },
    endTime: { $gt: req.body.startTime },
  });
  if (clash) throw new ApiError(409, 'This timetable slot overlaps an existing class');
  res.status(201).json({
    success: true,
    message: 'Timetable entry created successfully',
    data: await Timetable.create(req.body),
  });
});
