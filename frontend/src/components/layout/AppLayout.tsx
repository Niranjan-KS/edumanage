import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  UserRoundCog,
  BookOpen,
  Library,
  ClipboardCheck,
  CalendarDays,
  FileText,
  Award,
  WalletCards,
  Megaphone,
  UserCircle,
  Settings,
  LogOut,
  Menu,
  Search,
  Bell,
  ChevronDown,
} from 'lucide-react';
import { Logo } from './Logo';
import { useAuth } from '../../context/AuthContext';
const links = [
  ['/dashboard', 'Dashboard', LayoutDashboard],
  ['/students', 'Students', Users],
  ['/faculty', 'Faculty', UserRoundCog],
  ['/courses', 'Courses', BookOpen],
  ['/subjects', 'Subjects', Library],
  ['/attendance', 'Attendance', ClipboardCheck],
  ['/timetable', 'Timetable', CalendarDays],
  ['/exams', 'Exams', FileText],
  ['/results', 'Results', Award],
  ['/fees', 'Fees', WalletCards],
  ['/announcements', 'Announcements', Megaphone],
  ['/profile', 'Profile', UserCircle],
  ['/settings', 'Settings', Settings],
] as const;
export function AppLayout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const current = links.find(([path]) => location.pathname.startsWith(path))?.[1] || 'EduManage';
  const visible = links.filter(
    ([path]) =>
      !(user?.role === 'STUDENT' && ['/students', '/faculty', '/subjects'].includes(path)) &&
      !(user?.role === 'FACULTY' && ['/faculty', '/fees', '/settings'].includes(path)),
  );
  return (
    <div className="app-shell">
      <button className="mobile-menu" onClick={() => setOpen(true)} aria-label="Open navigation">
        <Menu />
      </button>
      {open && <div className="drawer-shade" onClick={() => setOpen(false)} />}
      <aside className={open ? 'sidebar open' : 'sidebar'}>
        <Logo />
        <nav>
          {visible.map(([path, label, Icon]) => (
            <NavLink
              key={path}
              to={path}
              onClick={() => setOpen(false)}
              className={({ isActive }) => (isActive ? 'active' : '')}
            >
              <Icon size={19} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <button className="logout" onClick={logout}>
          <LogOut size={19} />
          Logout
        </button>
      </aside>
      <div className="main-area">
        <header className="topbar">
          <div>
            <small>Workspace</small>
            <h2>{current}</h2>
          </div>
          <label className="top-search">
            <Search size={17} />
            <input placeholder="Search students, courses, staff…" />
          </label>
          <div className="academic">
            <small>Academic Year</small>
            <b>2026–2027</b>
            <ChevronDown size={15} />
          </div>
          <button className="icon-btn notify" aria-label="Notifications">
            <Bell size={20} />
            <i />
          </button>
          <div className="user-chip">
            <span>
              {user?.name
                ?.split(' ')
                .map(s => s[0])
                .slice(0, 2)
                .join('')}
            </span>
            <div>
              <b>{user?.name}</b>
              <small>{user?.role}</small>
            </div>
          </div>
        </header>
        <main>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
