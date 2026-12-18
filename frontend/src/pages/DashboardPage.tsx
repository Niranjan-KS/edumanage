import { useEffect, useState } from 'react';
import {
  Users,
  BookOpen,
  UserRoundCog,
  ClipboardCheck,
  WalletCards,
  CalendarDays,
  Megaphone,
  Plus,
  GraduationCap,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Link } from 'react-router-dom';
import { dashboardService } from '../services/dashboardService';
import { useAuth } from '../context/AuthContext';
import type { DashboardData } from '../types';
import { Loading } from '../components/common/UI';
const money = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});
const trend = [
  { month: 'Apr', attendance: 88 },
  { month: 'May', attendance: 91 },
  { month: 'Jun', attendance: 89 },
  { month: 'Jul', attendance: 93 },
  { month: 'Aug', attendance: 92 },
  { month: 'Sep', attendance: 94 },
];
export function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const { user } = useAuth();
  useEffect(() => {
    dashboardService.get().then(setData);
  }, []);
  if (!data) return <Loading />;
  const stats =
    user?.role === 'STUDENT'
      ? [
          ['Attendance', `${data.attendanceToday}%`, ClipboardCheck],
          ['Pending Fees', money.format(data.pendingFees), WalletCards],
          ['Upcoming Exams', data.upcomingExams.length, CalendarDays],
          ['Latest Results', data.latestResults.length, GraduationCap],
        ]
      : [
          ['Total Students', data.totalStudents.toLocaleString('en-IN'), Users],
          ['Active Courses', data.activeCourses, BookOpen],
          ['Teaching Staff', data.faculty, UserRoundCog],
          ['Attendance Today', `${data.attendanceToday}%`, ClipboardCheck],
          ['Pending Fees', money.format(data.pendingFees), WalletCards],
        ];
  const pie = [
    { name: 'Present', value: data.attendance.PRESENT || 0, color: '#10b981' },
    { name: 'Absent', value: data.attendance.ABSENT || 0, color: '#ef4444' },
    { name: 'Leave', value: data.attendance.LEAVE || 0, color: '#f59e0b' },
  ];
  return (
    <>
      <section className="welcome">
        <small>LEARN • MANAGE • GROW</small>
        <h1>
          {user?.role === 'STUDENT'
            ? `Welcome back, ${user.name.split(' ')[0]}`
            : `Good day, ${user?.name.split(' ')[0]}`}
        </h1>
        <p>
          {user?.role === 'ADMIN'
            ? 'Here’s what is happening across your institution today.'
            : user?.role === 'FACULTY'
              ? 'Your classes, students, and academic updates are ready.'
              : 'Keep track of your classes, progress, results, and campus updates.'}
        </p>
      </section>
      <div className="stats-grid">
        {stats.map(([label, value, Icon]: any) => (
          <article className="stat-card" key={label}>
            <span className="stat-icon">
              <Icon size={21} />
            </span>
            <div>
              <b>{value}</b>
              <small>{label}</small>
            </div>
          </article>
        ))}
      </div>
      <div className="dashboard-grid">
        <section className="card">
          <header className="card-head">
            <h3>Monthly attendance</h3>
            <small>Academic year 2026–27</small>
          </header>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend}>
                <defs>
                  <linearGradient id="attendance" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} fontSize={11} />
                <YAxis domain={[70, 100]} axisLine={false} tickLine={false} fontSize={11} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="attendance"
                  stroke="#2563eb"
                  strokeWidth={2.5}
                  fill="url(#attendance)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="card">
          <header className="card-head">
            <h3>Today’s attendance</h3>
            <small>{data.attendanceToday}% present</small>
          </header>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pie} dataKey="value" innerRadius={58} outerRadius={88} paddingAngle={4}>
                  {pie.map(x => (
                    <Cell key={x.name} fill={x.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
      <div className="dashboard-grid">
        <section className="card">
          <header className="card-head">
            <h3>Recent announcements</h3>
            <Link to="/announcements">
              <small>View all →</small>
            </Link>
          </header>
          <div className="list">
            {data.announcements.map(a => (
              <article className="list-item" key={a._id}>
                <span className="item-icon">
                  <Megaphone size={17} />
                </span>
                <div>
                  <b>{a.title}</b>
                  <p>{a.description}</p>
                </div>
                <time>{a.priority}</time>
              </article>
            ))}
          </div>
        </section>
        <section className="card">
          <header className="card-head">
            <h3>Upcoming exams</h3>
            <Link to="/exams">
              <small>Full schedule →</small>
            </Link>
          </header>
          <div className="list">
            {data.upcomingExams.map(e => (
              <article className="list-item" key={e._id}>
                <span className="item-icon">
                  <CalendarDays size={17} />
                </span>
                <div>
                  <b>{e.name}</b>
                  <p>{e.subjectId?.name || e.examType}</p>
                </div>
                <time>
                  {new Date(e.examDate).toLocaleDateString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                  })}
                </time>
              </article>
            ))}
          </div>
        </section>
      </div>
      {user?.role === 'ADMIN' && (
        <section className="card">
          <header className="card-head">
            <h3>Quick actions</h3>
            <small>Common administration tasks</small>
          </header>
          <div className="quick-actions">
            {[
              ['/students', 'Add student'],
              ['/faculty', 'Add faculty'],
              ['/courses', 'Add course'],
              ['/subjects', 'Add subject'],
              ['/exams', 'Schedule exam'],
              ['/announcements', 'Create announcement'],
            ].map(([to, label]) => (
              <Link className="quick-action" to={to} key={to}>
                <Plus size={18} />
                {label}
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
