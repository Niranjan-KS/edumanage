import type { Request, Response } from 'express';
import { Student } from '../models/Student.js';
import { Course } from '../models/Course.js';
import { Faculty } from '../models/Faculty.js';
import { Fee } from '../models/Fee.js';
import { Attendance } from '../models/Attendance.js';
import { Exam } from '../models/Exam.js';
import { Announcement } from '../models/Announcement.js';
import { Timetable } from '../models/Timetable.js';
import { Result } from '../models/Result.js';
import { asyncHandler } from '../utils/asyncHandler.js';
export const dashboard = asyncHandler(async (req: Request, res: Response) => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  const studentFilter =
    req.user?.role === 'STUDENT' && req.user.student ? { _id: req.user.student } : {};
  const [
    totalStudents,
    activeCourses,
    faculty,
    pending,
    today,
    upcomingExams,
    announcements,
    todaysClasses,
    latestResults,
  ] = await Promise.all([
    Student.countDocuments(studentFilter),
    Course.countDocuments({ isActive: true }),
    Faculty.countDocuments({ status: 'ACTIVE' }),
    Fee.aggregate([
      {
        $match: {
          ...(req.user?.role === 'STUDENT' && req.user.student && { studentId: req.user.student }),
          status: { $ne: 'PAID' },
        },
      },
      { $group: { _id: null, total: { $sum: '$balanceAmount' } } },
    ]),
    Attendance.aggregate([
      {
        $match: {
          date: { $gte: start, $lt: end },
          ...(req.user?.role === 'STUDENT' && req.user.student
            ? { studentId: req.user.student }
            : {}),
        },
      },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Exam.find({ examDate: { $gte: start } })
      .populate('subjectId')
      .sort({ examDate: 1 })
      .limit(5),
    Announcement.find({ $or: [{ expiresAt: null }, { expiresAt: { $gte: start } }] })
      .sort({ publishedAt: -1 })
      .limit(4),
    Timetable.find().populate('subjectId facultyId').limit(5),
    Result.find(
      req.user?.role === 'STUDENT' && req.user.student ? { studentId: req.user.student } : {},
    )
      .populate('subjectId examId')
      .sort({ createdAt: -1 })
      .limit(5),
  ]);
  const attendance = Object.fromEntries(today.map((x: any) => [x._id, x.count]));
  const total = (attendance.PRESENT || 0) + (attendance.ABSENT || 0) + (attendance.LEAVE || 0);
  res.json({
    success: true,
    message: 'Dashboard statistics retrieved',
    data: {
      totalStudents,
      activeCourses,
      faculty,
      pendingFees: pending[0]?.total || 0,
      attendanceToday: total ? Math.round(((attendance.PRESENT || 0) / total) * 100) : 0,
      attendance,
      upcomingExams,
      announcements,
      todaysClasses,
      latestResults,
    },
  });
});
