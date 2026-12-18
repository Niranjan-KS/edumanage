import { Router, type RequestHandler } from 'express';
import type { Model } from 'mongoose';
import { User } from '../models/User.js';
import { Student } from '../models/Student.js';
import { Faculty } from '../models/Faculty.js';
import { Course } from '../models/Course.js';
import { Subject } from '../models/Subject.js';
import { Attendance } from '../models/Attendance.js';
import { Timetable } from '../models/Timetable.js';
import { Exam } from '../models/Exam.js';
import { Result } from '../models/Result.js';
import { Fee } from '../models/Fee.js';
import { Announcement } from '../models/Announcement.js';
import { crudController } from '../controllers/crudController.js';
import { login, me } from '../controllers/authController.js';
import { dashboard } from '../controllers/dashboardController.js';
import {
  studentAttendance,
  studentFees,
  studentResults,
} from '../controllers/studentRecordsController.js';
import { saveAttendance } from '../controllers/attendanceController.js';
import { createResult, updateResult } from '../controllers/resultController.js';
import { payFee, prepareFee } from '../controllers/feeController.js';
import { createTimetable } from '../controllers/timetableController.js';
import { listNotifications, readNotification } from '../controllers/notificationController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { loginRules, mongoId, studentRules } from '../validators/common.js';
import { ApiError } from '../utils/ApiError.js';
const router = Router();
router.post('/auth/login', loginRules, validate, login);
router.get('/health', (_q, r) => r.json({ success: true, message: 'EduManage API is healthy' }));
router.use(authenticate);
router.get('/auth/me', me);
router.get('/dashboard/stats', dashboard);
const admin = authorize('ADMIN'),
  staff = authorize('ADMIN', 'FACULTY');
const ownerOrStaff: RequestHandler = (req, _res, next) => {
  if (req.user?.role === 'STUDENT' && String(req.user.student) !== String(req.params.id))
    return next(new ApiError(403, 'Students can only access their own profile'));
  next();
};
function resource(
  path: string,
  model: Model<any>,
  write: RequestHandler = admin,
  read: RequestHandler | undefined = undefined,
) {
  const c = crudController(model);
  const r = Router();
  if (read) r.use(read);
  r.get('/', c.list);
  r.get('/:id', mongoId(), validate, c.get);
  r.post('/', write, c.create);
  r.put('/:id', write, mongoId(), validate, c.update);
  r.delete('/:id', write, mongoId(), validate, c.remove);
  router.use(path, r);
}
const students = crudController(Student);
router.get('/students', staff, students.list);
router.post('/students', admin, studentRules, validate, students.create);
router.get('/students/:id', mongoId(), validate, ownerOrStaff, students.get);
router.put('/students/:id', admin, mongoId(), validate, students.update);
router.delete('/students/:id', admin, mongoId(), validate, students.remove);
router.get('/students/:studentId/attendance', mongoId('studentId'), validate, studentAttendance);
router.get('/students/:studentId/results', mongoId('studentId'), validate, studentResults);
router.get('/students/:studentId/fees', mongoId('studentId'), validate, studentFees);
resource('/faculty', Faculty, admin, authorize('ADMIN', 'FACULTY'));
resource('/courses', Course);
resource('/subjects', Subject, admin);
resource('/exams', Exam, admin);
resource('/announcements', Announcement, admin);
const attendance = crudController(Attendance);
router.get('/attendance', staff, attendance.list);
router.post('/attendance', staff, saveAttendance);
router.put('/attendance/:id', staff, mongoId(), validate, attendance.update);
router.delete('/attendance/:id', admin, mongoId(), validate, attendance.remove);
const timetable = crudController(Timetable);
router.get('/timetable', timetable.list);
router.get('/timetable/:id', mongoId(), validate, timetable.get);
router.post('/timetable', admin, createTimetable);
router.put('/timetable/:id', admin, mongoId(), validate, timetable.update);
router.delete('/timetable/:id', admin, mongoId(), validate, timetable.remove);
const results = crudController(Result);
router.get('/results', staff, results.list);
router.post('/results', staff, createResult);
router.put('/results/:id', staff, mongoId(), validate, updateResult);
router.delete('/results/:id', admin, mongoId(), validate, results.remove);
const fees = crudController(Fee);
router.get('/fees', admin, fees.list);
router.post(
  '/fees',
  admin,
  (req, _res, next) => {
    req.body = prepareFee(req.body);
    next();
  },
  fees.create,
);
router.put(
  '/fees/:id',
  admin,
  mongoId(),
  validate,
  (req, _res, next) => {
    req.body = prepareFee(req.body);
    next();
  },
  fees.update,
);
router.delete('/fees/:id', admin, mongoId(), validate, fees.remove);
router.post('/fees/:id/pay', mongoId(), validate, payFee);
router.get('/notifications', listNotifications);
router.patch('/notifications/:id/read', mongoId(), validate, readNotification);
router.get('/users', admin, async (_q, res, next) => {
  try {
    res.json({ success: true, message: 'Users retrieved', data: await User.find() });
  } catch (e) {
    next(e);
  }
});
export default router;
