import type { Request, Response } from 'express';
import { Attendance } from '../models/Attendance.js';
import { Result } from '../models/Result.js';
import { Fee } from '../models/Fee.js';
import { Student } from '../models/Student.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
function permitted(req: Request, id: string) {
  if (req.user?.role !== 'STUDENT') return true;
  return String(req.user.student) === id;
}
export const studentAttendance = asyncHandler(async (req: Request, res: Response) => {
  const id = String(req.params.studentId);
  if (!permitted(req, id)) throw new ApiError(403, 'Students can only access their own attendance');
  const student = await Student.findById(id);
  if (!student) throw new ApiError(404, 'Student not found');
  const records = await Attendance.find({ studentId: student._id })
    .populate('subjectId')
    .sort({ date: -1 });
  const totals = records.reduce((a: any, r: any) => (a[r.status]++, a), {
    PRESENT: 0,
    ABSENT: 0,
    LEAVE: 0,
  });
  const total = records.length;
  res.json({
    success: true,
    message: 'Attendance retrieved',
    data: {
      records,
      summary: {
        totalClasses: total,
        present: totals.PRESENT,
        absent: totals.ABSENT,
        leave: totals.LEAVE,
        percentage: total ? Math.round((totals.PRESENT / total) * 100) : 0,
      },
    },
  });
});
export const studentResults = asyncHandler(async (req: Request, res: Response) => {
  const id = String(req.params.studentId);
  if (!permitted(req, id)) throw new ApiError(403, 'Students can only access their own results');
  res.json({
    success: true,
    message: 'Results retrieved',
    data: await Result.find({ studentId: id }).populate('examId subjectId'),
  });
});
export const studentFees = asyncHandler(async (req: Request, res: Response) => {
  const id = String(req.params.studentId);
  if (!permitted(req, id)) throw new ApiError(403, 'Students can only access their own fees');
  res.json({
    success: true,
    message: 'Fees retrieved',
    data: await Fee.find({ studentId: id }).sort({ dueDate: 1 }),
  });
});
