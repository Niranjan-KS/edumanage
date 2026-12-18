import { useEffect, useState } from 'react';
import { CheckCircle2, Save } from 'lucide-react';
import { attendanceService } from '../services/attendanceService';
import { studentService } from '../services/studentService';
import { courseService } from '../services/courseService';
import { subjectService } from '../services/subjectService';
import { useAuth } from '../context/AuthContext';
import { Badge, Button, Loading, Toast } from '../components/common/UI';
import type { Entity } from '../types';
export function AttendancePage() {
  const { user } = useAuth();
  return user?.role === 'STUDENT' ? <StudentAttendance /> : <MarkAttendance />;
}
function StudentAttendance() {
  const { user } = useAuth();
  const [data, setData] = useState<any>(null);
  useEffect(() => {
    if (user?.student) studentService.attendance(user.student).then(setData);
  }, [user]);
  if (!data) return <Loading />;
  const s = data.summary;
  return (
    <>
      <header className="page-head">
        <div>
          <h1>My Attendance</h1>
          <p>Review your overall and subject-wise class attendance.</p>
        </div>
      </header>
      <div className="stats-grid">
        <article className="stat-card">
          <div>
            <b>{s.percentage}%</b>
            <small>Overall attendance</small>
          </div>
        </article>
        <article className="stat-card">
          <div>
            <b>{s.totalClasses}</b>
            <small>Total classes</small>
          </div>
        </article>
        <article className="stat-card">
          <div>
            <b>{s.present}</b>
            <small>Present</small>
          </div>
        </article>
        <article className="stat-card">
          <div>
            <b>{s.absent}</b>
            <small>Absent</small>
          </div>
        </article>
        <article className="stat-card">
          <div>
            <b>{s.leave}</b>
            <small>Leave</small>
          </div>
        </article>
      </div>
      <section className="card">
        <header className="card-head">
          <h3>Attendance history</h3>
        </header>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Subject</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {data.records.map((r: any) => (
                <tr key={r._id}>
                  <td>{new Date(r.date).toLocaleDateString('en-IN')}</td>
                  <td>{r.subjectId?.name}</td>
                  <td>
                    <Badge>{r.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
function MarkAttendance() {
  const [students, setStudents] = useState<Entity[]>([]);
  const [courses, setCourses] = useState<Entity[]>([]);
  const [subjects, setSubjects] = useState<Entity[]>([]);
  const [course, setCourse] = useState('');
  const [subject, setSubject] = useState('');
  const [semester, setSemester] = useState('1');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [status, setStatus] = useState<Record<string, string>>({});
  const [toast, setToast] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    Promise.all([
      studentService.list({ limit: 100 }),
      courseService.list({ limit: 100 }),
      subjectService.list({ limit: 100 }),
    ]).then(([s, c, u]) => {
      setStudents(s.data);
      setCourses(c.data);
      setSubjects(u.data);
      setStatus(Object.fromEntries(s.data.map((x: Entity) => [x._id, 'PRESENT'])));
    });
  }, []);
  async function save() {
    if (!course || !subject) return;
    setBusy(true);
    try {
      await attendanceService.save(
        students.map(s => ({
          studentId: s._id,
          courseId: course,
          subjectId: subject,
          semester: Number(semester),
          date,
          status: status[s._id],
        })),
      );
      setToast('Attendance saved successfully');
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <header className="page-head">
        <div>
          <h1>Attendance</h1>
          <p>Mark daily attendance by course, semester, and subject.</p>
        </div>
        <Button onClick={save} disabled={busy || !course || !subject}>
          <Save size={17} />
          {busy ? 'Saving…' : 'Save Attendance'}
        </Button>
      </header>
      <section className="card">
        <div className="toolbar">
          <input
            className="filter"
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
          />
          <select className="filter" value={course} onChange={e => setCourse(e.target.value)}>
            <option value="">Select course</option>
            {courses.map(x => (
              <option value={x._id} key={x._id}>
                {x.name}
              </option>
            ))}
          </select>
          <select className="filter" value={semester} onChange={e => setSemester(e.target.value)}>
            {[1, 2, 3, 4, 5, 6].map(x => (
              <option key={x}>{x}</option>
            ))}
          </select>
          <select className="filter" value={subject} onChange={e => setSubject(e.target.value)}>
            <option value="">Select subject</option>
            {subjects.map(x => (
              <option value={x._id} key={x._id}>
                {x.name}
              </option>
            ))}
          </select>
          <Button
            variant="secondary"
            onClick={() => setStatus(Object.fromEntries(students.map(x => [x._id, 'PRESENT'])))}
          >
            <CheckCircle2 size={16} />
            Mark all present
          </Button>
        </div>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Student ID</th>
                <th>Student</th>
                <th>Attendance status</th>
              </tr>
            </thead>
            <tbody>
              {students.map(s => (
                <tr key={s._id}>
                  <td>{s.studentId}</td>
                  <td>
                    <div className="cell-title">
                      {s.firstName} {s.lastName}
                    </div>
                    <div className="cell-sub">{s.email}</div>
                  </td>
                  <td>
                    <select
                      className="filter"
                      value={status[s._id]}
                      onChange={e => setStatus({ ...status, [s._id]: e.target.value })}
                    >
                      <option>PRESENT</option>
                      <option>ABSENT</option>
                      <option>LEAVE</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      {toast && <Toast message={toast} />}
    </>
  );
}
