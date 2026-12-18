import type { Request, Response } from 'express';
import { Attendance } from '../models/Attendance.js';
import { asyncHandler } from '../utils/asyncHandler.js';
export const saveAttendance = asyncHandler(async (req: Request, res: Response) => {
  const rows = Array.isArray(req.body.records) ? req.body.records : [req.body];
  const operations = rows.map((row: any) => ({
    updateOne: {
      filter: { studentId: row.studentId, subjectId: row.subjectId, date: new Date(row.date) },
      update: { $set: { ...row, markedBy: req.user?._id } },
      upsert: true,
    },
  }));
  await Attendance.bulkWrite(operations);
  res.status(201).json({
    success: true,
    message: `Attendance saved for ${rows.length} student(s)`,
    data: await Attendance.find({
      studentId: { $in: rows.map((r: any) => r.studentId) },
      date: new Date(rows[0].date),
    }).populate('studentId subjectId'),
  });
});
