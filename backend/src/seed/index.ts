import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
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
import { Notification } from '../models/Notification.js';
import { calculateGrade } from '../utils/grade.js';
const names = [
  'Arjun Mathew',
  'Ananya Nair',
  'Rahul Kumar',
  'Meera Joseph',
  'Aditya Sharma',
  'Neha Reddy',
  'Vishal Menon',
  'Aishwarya Nair',
  'Akash Raj',
  'Sneha Thomas',
  'Rohan Patel',
  'Diya Singh',
  'Nikhil Verma',
  'Lakshmi Iyer',
  'Abhinav Rao',
  'Priya Menon',
  'Kiran Das',
  'Ishita Kapoor',
  'Varun Nair',
  'Pooja Shah',
  'Siddharth Jain',
  'Riya Bose',
  'Harish Kumar',
  'Nandini Reddy',
  'Gokul Krishnan',
  'Tanya Mehta',
  'Aman Gupta',
  'Keerthana S',
  'Joel George',
  'Sanjana Pillai',
];
const facultyNames = [
  'Dr. Kavita Rao',
  'Prof. Sanjay Menon',
  'Dr. Farah Khan',
  'Prof. Vivek Nair',
  'Dr. Deepa Iyer',
  'Prof. Thomas George',
  'Dr. Manish Patel',
  'Prof. Anjali Reddy',
];
const courseDefs = [
  ['BCA', 'Bachelor of Computer Applications', 'Computer Applications', 3, 6],
  ['BSC-CS', 'BSc Computer Science', 'Computer Science', 3, 6],
  ['BCOM', 'Bachelor of Commerce', 'Commerce', 3, 6],
  ['BBA', 'Bachelor of Business Administration', 'Management', 3, 6],
  ['MCA', 'Master of Computer Applications', 'Computer Applications', 2, 4],
  ['MSC-CS', 'MSc Computer Science', 'Computer Science', 2, 4],
];
const subjectNames = [
  'Programming Fundamentals',
  'Data Structures',
  'Database Management Systems',
  'Operating Systems',
  'Computer Networks',
  'Web Development',
  'Software Engineering',
  'Cloud Computing',
  'Mobile Application Development',
  'Artificial Intelligence',
  'Discrete Mathematics',
  'Computer Architecture',
  'Cyber Security',
  'Machine Learning',
  'Project Management',
];
async function seed() {
  await connectDatabase();
  for (const m of [
    User,
    Student,
    Faculty,
    Course,
    Subject,
    Attendance,
    Timetable,
    Exam,
    Result,
    Fee,
    Announcement,
    Notification,
  ] as any[])
    await m.deleteMany({});
  const courses = await Course.insertMany(
    courseDefs.map(([code, name, department, duration, sems]) => ({
      courseCode: code,
      name,
      department,
      duration,
      totalSemesters: sems,
      description: `Industry-aligned ${name} programme`,
      isActive: true,
    })),
  );
  const faculty = await Faculty.insertMany(
    facultyNames.map((name, i) => ({
      employeeId: `FAC2026${String(i + 1).padStart(3, '0')}`,
      name,
      email: `faculty${i + 1}@edumanage.test`,
      phone: `9876500${String(i + 1).padStart(3, '0')}`,
      department: i % 2 ? 'Computer Science' : 'Computer Applications',
      designation: i < 3 ? 'Associate Professor' : 'Assistant Professor',
      qualification: i < 3 ? 'Ph.D.' : 'M.Tech',
      joiningDate: new Date(2018 + i, 5, 10),
      status: 'ACTIVE',
    })),
  );
  const subjects = await Subject.insertMany(
    subjectNames.map((name, i) => ({
      subjectCode: `CS${String(101 + i)}`,
      name,
      courseId: courses[i % courses.length]._id,
      semester: (i % 6) + 1,
      credits: (i % 3) + 2,
      facultyId: faculty[i % faculty.length]._id,
      description: `Core concepts and practical applications of ${name}`,
      isActive: true,
    })),
  );
  const students = await Student.insertMany(
    names.map((full, i) => {
      const [firstName, ...rest] = full.split(' ');
      return {
        studentId: `STU2026${String(i + 1).padStart(3, '0')}`,
        firstName,
        lastName: rest.join(' '),
        dateOfBirth: new Date(2003 + (i % 3), i % 12, (i % 27) + 1),
        gender: i % 2 ? 'FEMALE' : 'MALE',
        email: `student${i + 1}@edumanage.test`,
        phone: `900000${String(i + 1).padStart(4, '0')}`,
        address: `${12 + i}, College Road, Kochi`,
        program: courses[i % courses.length].courseCode,
        course: courses[i % courses.length]._id,
        semester: (i % 6) + 1,
        admissionYear: 2026 - (i % 3),
        guardianName: `Guardian of ${firstName}`,
        guardianPhone: `880000${String(i + 1).padStart(4, '0')}`,
        status: i === 28 ? 'INACTIVE' : 'ACTIVE',
      };
    }),
  );
  const [adminUser, facultyUser, studentUser] = await User.create([
    {
      name: 'ERP Administrator',
      email: 'admin@edumanage.test',
      password: 'Admin@123',
      role: 'ADMIN',
    },
    {
      name: faculty[0].name,
      email: 'faculty@edumanage.test',
      password: 'Faculty@123',
      role: 'FACULTY',
      faculty: faculty[0]._id,
    },
    {
      name: names[0],
      email: 'student@edumanage.test',
      password: 'Student@123',
      role: 'STUDENT',
      student: students[0]._id,
    },
  ]);
  const attendance = [] as any[];
  for (let d = 0; d < 12; d++)
    for (let i = 0; i < students.length; i++) {
      const date = new Date();
      date.setDate(date.getDate() - d);
      date.setHours(0, 0, 0, 0);
      attendance.push({
        studentId: students[i]._id,
        subjectId: subjects[i % subjects.length]._id,
        courseId: students[i].course,
        date,
        semester: students[i].semester,
        status: (i + d) % 13 === 0 ? 'LEAVE' : (i + d) % 7 === 0 ? 'ABSENT' : 'PRESENT',
        markedBy: facultyUser._id,
      });
    }
  await Attendance.insertMany(attendance);
  const days = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
  await Timetable.insertMany(
    days.flatMap((day, di) =>
      [0, 1].map(slot => ({
        courseId: courses[0]._id,
        semester: 1,
        subjectId: subjects[(di * 2 + slot) % subjects.length]._id,
        facultyId: faculty[(di + slot) % faculty.length]._id,
        day,
        startTime: slot ? '11:15' : '09:00',
        endTime: slot ? '12:15' : '10:00',
        room: `LAB-${di + 1}`,
      })),
    ),
  );
  const exams = await Exam.insertMany(
    subjects.slice(0, 5).map((subject, i) => ({
      name: `Semester Assessment ${i + 1}`,
      courseId: subject.courseId,
      semester: subject.semester,
      subjectId: subject._id,
      examType: i % 2 ? 'INTERNAL' : 'SEMESTER',
      examDate: new Date(Date.now() + (i + 3) * 86400000),
      startTime: '10:00',
      endTime: '12:00',
      maximumMarks: 100,
      minimumMarks: 40,
      room: `EX-${101 + i}`,
    })),
  );
  await Result.insertMany(
    students.slice(0, 20).map((student, i) => {
      const marks = 55 + ((i * 7) % 44);
      return {
        examId: exams[i % exams.length]._id,
        studentId: student._id,
        subjectId: exams[i % exams.length].subjectId,
        marksObtained: marks,
        maximumMarks: 100,
        grade: calculateGrade(marks, 100),
        status: marks >= 40 ? 'PASS' : 'FAIL',
      };
    }),
  );
  await Fee.insertMany(
    students.map((student, i) => {
      const total = 45000,
        paid = i % 4 === 0 ? 45000 : i % 3 === 0 ? 20000 : 0,
        balance = total - paid;
      return {
        studentId: student._id,
        academicYear: '2026-2027',
        semester: student.semester,
        feeType: 'TUITION',
        totalAmount: total,
        paidAmount: paid,
        balanceAmount: balance,
        dueDate: new Date(Date.now() + (15 - i) * 86400000),
        status: balance === 0 ? 'PAID' : paid ? 'PARTIALLY_PAID' : i > 15 ? 'OVERDUE' : 'PENDING',
        payments: [],
      };
    }),
  );
  await Announcement.insertMany([
    {
      title: 'Welcome to Academic Year 2026–27',
      description: 'Classes commence on Monday. View your timetable and assigned classrooms.',
      audience: 'ALL',
      priority: 'IMPORTANT',
      createdBy: adminUser._id,
    },
    {
      title: 'Innovation Club Registrations',
      description: 'Registrations are open for the campus innovation and entrepreneurship club.',
      audience: 'STUDENTS',
      priority: 'NORMAL',
      createdBy: adminUser._id,
    },
    {
      title: 'Semester Examination Schedule',
      description: 'The examination schedule is now available in the Exams module.',
      audience: 'ALL',
      priority: 'URGENT',
      createdBy: adminUser._id,
    },
  ]);
  await Notification.insertMany([
    {
      userId: studentUser._id,
      title: 'New exam scheduled',
      message: 'Your semester assessment is coming up.',
      type: 'EXAM',
      link: '/exams',
    },
    {
      userId: studentUser._id,
      title: 'Fee reminder',
      message: 'Review your current fee balance.',
      type: 'FEE',
      link: '/fees',
    },
    {
      userId: facultyUser._id,
      title: 'Attendance pending',
      message: 'Please mark today’s attendance.',
      type: 'ATTENDANCE',
      link: '/attendance',
    },
  ]);
  console.log(
    `Seed complete: ${students.length} students, ${faculty.length} faculty, ${courses.length} courses, ${subjects.length} subjects.`,
  );
  console.log(
    'Demo accounts: admin@edumanage.test / Admin@123, faculty@edumanage.test / Faculty@123, student@edumanage.test / Student@123',
  );
  await mongoose.disconnect();
}
seed().catch(async e => {
  console.error(e);
  await mongoose.disconnect();
  process.exit(1);
});
