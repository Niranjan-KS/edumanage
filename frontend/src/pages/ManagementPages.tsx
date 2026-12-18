import { ResourcePage, type Field } from './ResourcePage';
import { studentService } from '../services/studentService';
import { facultyService } from '../services/facultyService';
import { courseService } from '../services/courseService';
import { subjectService } from '../services/subjectService';
import { timetableService } from '../services/timetableService';
import { examService } from '../services/examService';
import { resultService } from '../services/resultService';
import { announcementService } from '../services/announcementService';
import { Badge } from '../components/common/UI';
const courseRel = { path: '/courses', label: 'name' };
const facultyRel = { path: '/faculty', label: 'name' };
const subjectRel = { path: '/subjects', label: 'name' };
const studentRel = { path: '/students', label: 'studentId' };
const examRel = { path: '/exams', label: 'name' };
const studentFields: Field[] = [
  { name: 'studentId', label: 'Student ID', required: true },
  { name: 'firstName', label: 'First name', required: true },
  { name: 'lastName', label: 'Last name', required: true },
  { name: 'dateOfBirth', label: 'Date of birth', type: 'date' },
  { name: 'gender', label: 'Gender', type: 'select', options: ['MALE', 'FEMALE', 'OTHER'] },
  { name: 'email', label: 'Email', type: 'email', required: true },
  { name: 'phone', label: 'Phone' },
  { name: 'address', label: 'Address', type: 'textarea' },
  { name: 'program', label: 'Program' },
  { name: 'course', label: 'Course', type: 'select', relation: courseRel },
  { name: 'semester', label: 'Semester', type: 'number' },
  { name: 'admissionYear', label: 'Admission year', type: 'number' },
  { name: 'guardianName', label: 'Guardian name' },
  { name: 'guardianPhone', label: 'Guardian phone' },
  {
    name: 'status',
    label: 'Status',
    type: 'select',
    options: ['ACTIVE', 'INACTIVE', 'GRADUATED', 'SUSPENDED'],
    required: true,
  },
];
export const StudentsPage = () => (
  <ResourcePage
    title="Students"
    description="Manage student profiles, programmes, enrolment and status."
    entityName="Student"
    service={studentService}
    fields={studentFields}
    statusOptions={['ACTIVE', 'INACTIVE', 'GRADUATED', 'SUSPENDED']}
    columns={[
      { key: 'studentId', label: 'Student ID' },
      {
        key: 'firstName',
        label: 'Student',
        render: i => (
          <div>
            <div className="cell-title">
              {i.firstName} {i.lastName}
            </div>
            <div className="cell-sub">{i.email}</div>
          </div>
        ),
      },
      { key: 'program', label: 'Program' },
      { key: 'semester', label: 'Semester' },
      { key: 'phone', label: 'Phone' },
      { key: 'status', label: 'Status' },
    ]}
  />
);
const facultyFields: Field[] = [
  { name: 'employeeId', label: 'Employee ID', required: true },
  { name: 'name', label: 'Full name', required: true },
  { name: 'email', label: 'Email', type: 'email', required: true },
  { name: 'phone', label: 'Phone' },
  { name: 'department', label: 'Department', required: true },
  { name: 'designation', label: 'Designation' },
  { name: 'qualification', label: 'Qualification' },
  { name: 'joiningDate', label: 'Joining date', type: 'date' },
  {
    name: 'status',
    label: 'Status',
    type: 'select',
    options: ['ACTIVE', 'INACTIVE'],
    required: true,
  },
];
export const FacultyPage = () => (
  <ResourcePage
    title="Faculty"
    description="Manage teaching staff, departments, and academic assignments."
    entityName="Faculty member"
    service={facultyService}
    fields={facultyFields}
    statusOptions={['ACTIVE', 'INACTIVE']}
    columns={[
      { key: 'employeeId', label: 'Employee ID' },
      {
        key: 'name',
        label: 'Faculty',
        render: i => (
          <div>
            <div className="cell-title">{i.name}</div>
            <div className="cell-sub">{i.email}</div>
          </div>
        ),
      },
      { key: 'department', label: 'Department' },
      { key: 'designation', label: 'Designation' },
      { key: 'qualification', label: 'Qualification' },
      { key: 'status', label: 'Status' },
    ]}
  />
);
const courseFields: Field[] = [
  { name: 'courseCode', label: 'Course code', required: true },
  { name: 'name', label: 'Course name', required: true },
  { name: 'department', label: 'Department', required: true },
  { name: 'duration', label: 'Duration (years)', type: 'number', required: true },
  { name: 'totalSemesters', label: 'Total semesters', type: 'number', required: true },
  { name: 'description', label: 'Description', type: 'textarea' },
  { name: 'isActive', label: 'Status', type: 'boolean' },
];
export const CoursesPage = () => (
  <ResourcePage
    title="Courses"
    description="Structure academic programmes and their duration."
    entityName="Course"
    service={courseService}
    fields={courseFields}
    columns={[
      { key: 'courseCode', label: 'Code' },
      { key: 'name', label: 'Course name' },
      { key: 'department', label: 'Department' },
      { key: 'duration', label: 'Years' },
      { key: 'totalSemesters', label: 'Semesters' },
      {
        key: 'isActive',
        label: 'Status',
        render: i => <Badge>{i.isActive ? 'ACTIVE' : 'INACTIVE'}</Badge>,
      },
    ]}
  />
);
const subjectFields: Field[] = [
  { name: 'subjectCode', label: 'Subject code', required: true },
  { name: 'name', label: 'Subject name', required: true },
  { name: 'courseId', label: 'Course', type: 'select', relation: courseRel, required: true },
  { name: 'semester', label: 'Semester', type: 'number', required: true },
  { name: 'credits', label: 'Credits', type: 'number', required: true },
  { name: 'facultyId', label: 'Faculty', type: 'select', relation: facultyRel },
  { name: 'description', label: 'Description', type: 'textarea' },
  { name: 'isActive', label: 'Status', type: 'boolean' },
];
export const SubjectsPage = () => (
  <ResourcePage
    title="Subjects"
    description="Organise subjects, credits, semesters, and faculty ownership."
    entityName="Subject"
    service={subjectService}
    fields={subjectFields}
    columns={[
      { key: 'subjectCode', label: 'Code' },
      { key: 'name', label: 'Subject' },
      { key: 'courseId', label: 'Course' },
      { key: 'semester', label: 'Semester' },
      { key: 'credits', label: 'Credits' },
      { key: 'facultyId', label: 'Faculty' },
      {
        key: 'isActive',
        label: 'Status',
        render: i => <Badge>{i.isActive ? 'ACTIVE' : 'INACTIVE'}</Badge>,
      },
    ]}
  />
);
const timetableFields: Field[] = [
  { name: 'courseId', label: 'Course', type: 'select', relation: courseRel, required: true },
  { name: 'semester', label: 'Semester', type: 'number', required: true },
  { name: 'subjectId', label: 'Subject', type: 'select', relation: subjectRel, required: true },
  { name: 'facultyId', label: 'Faculty', type: 'select', relation: facultyRel, required: true },
  {
    name: 'day',
    label: 'Day',
    type: 'select',
    options: ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'],
    required: true,
  },
  { name: 'startTime', label: 'Start time', required: true, placeholder: '09:00' },
  { name: 'endTime', label: 'End time', required: true, placeholder: '10:00' },
  { name: 'room', label: 'Room', required: true },
];
export const TimetablePage = () => (
  <ResourcePage
    title="Timetable"
    description="Coordinate weekly classes, rooms, faculty, and conflict-free time slots."
    entityName="Timetable entry"
    service={timetableService}
    fields={timetableFields}
    columns={[
      { key: 'day', label: 'Day' },
      {
        key: 'startTime',
        label: 'Time',
        render: i => (
          <span>
            {i.startTime} – {i.endTime}
          </span>
        ),
      },
      { key: 'subjectId', label: 'Subject' },
      { key: 'courseId', label: 'Course' },
      { key: 'facultyId', label: 'Faculty' },
      { key: 'room', label: 'Room' },
    ]}
  />
);
const examFields: Field[] = [
  { name: 'name', label: 'Exam name', required: true },
  { name: 'courseId', label: 'Course', type: 'select', relation: courseRel, required: true },
  { name: 'semester', label: 'Semester', type: 'number', required: true },
  { name: 'subjectId', label: 'Subject', type: 'select', relation: subjectRel, required: true },
  {
    name: 'examType',
    label: 'Exam type',
    type: 'select',
    options: ['INTERNAL', 'MIDTERM', 'SEMESTER', 'PRACTICAL', 'ASSIGNMENT'],
    required: true,
  },
  { name: 'examDate', label: 'Exam date', type: 'date', required: true },
  { name: 'startTime', label: 'Start time', placeholder: '10:00' },
  { name: 'endTime', label: 'End time', placeholder: '12:00' },
  { name: 'maximumMarks', label: 'Maximum marks', type: 'number', required: true },
  { name: 'minimumMarks', label: 'Minimum marks', type: 'number', required: true },
  { name: 'room', label: 'Room' },
];
export const ExamsPage = () => (
  <ResourcePage
    title="Exams"
    description="Schedule assessments and publish a clear examination calendar."
    entityName="Exam"
    service={examService}
    fields={examFields}
    columns={[
      { key: 'name', label: 'Exam' },
      { key: 'examType', label: 'Type', render: i => <Badge>{i.examType}</Badge> },
      { key: 'subjectId', label: 'Subject' },
      {
        key: 'examDate',
        label: 'Date',
        render: i => new Date(i.examDate).toLocaleDateString('en-IN'),
      },
      { key: 'startTime', label: 'Time' },
      { key: 'room', label: 'Room' },
    ]}
  />
);
const resultFields: Field[] = [
  { name: 'examId', label: 'Exam', type: 'select', relation: examRel, required: true },
  { name: 'studentId', label: 'Student', type: 'select', relation: studentRel, required: true },
  { name: 'subjectId', label: 'Subject', type: 'select', relation: subjectRel, required: true },
  { name: 'marksObtained', label: 'Marks obtained', type: 'number', required: true },
  { name: 'maximumMarks', label: 'Maximum marks', type: 'number', required: true },
];
export const ResultsManagementPage = () => (
  <ResourcePage
    title="Results"
    description="Enter marks; grades and pass status are calculated automatically."
    entityName="Result"
    service={resultService}
    fields={resultFields}
    writeRoles={['ADMIN', 'FACULTY']}
    columns={[
      { key: 'studentId', label: 'Student' },
      { key: 'examId', label: 'Exam' },
      { key: 'subjectId', label: 'Subject' },
      {
        key: 'marksObtained',
        label: 'Marks',
        render: i => (
          <strong>
            {i.marksObtained} / {i.maximumMarks}
          </strong>
        ),
      },
      { key: 'grade', label: 'Grade' },
      { key: 'status', label: 'Status' },
    ]}
  />
);
const announcementFields: Field[] = [
  { name: 'title', label: 'Title', required: true },
  { name: 'description', label: 'Description', type: 'textarea', required: true },
  {
    name: 'audience',
    label: 'Audience',
    type: 'select',
    options: ['ALL', 'STUDENTS', 'FACULTY', 'COURSE'],
    required: true,
  },
  {
    name: 'priority',
    label: 'Priority',
    type: 'select',
    options: ['NORMAL', 'IMPORTANT', 'URGENT'],
    required: true,
  },
  { name: 'publishedAt', label: 'Publish date', type: 'date' },
  { name: 'expiresAt', label: 'Expiry date', type: 'date' },
];
export const AnnouncementsPage = () => (
  <ResourcePage
    title="Announcements"
    description="Share timely updates with the right campus audience."
    entityName="Announcement"
    service={announcementService}
    fields={announcementFields}
    columns={[
      { key: 'title', label: 'Announcement' },
      { key: 'audience', label: 'Audience' },
      { key: 'priority', label: 'Priority', render: i => <Badge>{i.priority}</Badge> },
      {
        key: 'publishedAt',
        label: 'Published',
        render: i => new Date(i.publishedAt).toLocaleDateString('en-IN'),
      },
      {
        key: 'expiresAt',
        label: 'Expires',
        render: i =>
          i.expiresAt ? new Date(i.expiresAt).toLocaleDateString('en-IN') : 'No expiry',
      },
    ]}
  />
);
