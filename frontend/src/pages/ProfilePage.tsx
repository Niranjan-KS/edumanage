import { useEffect, useState } from 'react';
import { Mail, ShieldCheck, UserCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { studentService } from '../services/studentService';
import { Badge, Loading } from '../components/common/UI';
import type { Entity } from '../types';
export function ProfilePage() {
  const { user } = useAuth();
  const [student, setStudent] = useState<Entity | null>(null);
  useEffect(() => {
    if (user?.role === 'STUDENT' && user.student) studentService.get(user.student).then(setStudent);
  }, [user]);
  if (!user) return <Loading />;
  return (
    <>
      <header className="page-head">
        <div>
          <h1>Profile</h1>
          <p>Your identity and academic information.</p>
        </div>
      </header>
      <section className="welcome" style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
        <span
          className="avatar"
          style={{ width: 68, height: 68, fontSize: 20, background: '#fff' }}
        >
          {user.name
            .split(' ')
            .map(x => x[0])
            .slice(0, 2)
            .join('')}
        </span>
        <div>
          <small>{user.role} PROFILE</small>
          <h1>{user.name}</h1>
          <p style={{ margin: 0 }}>
            {student?.studentId || user.email}{' '}
            {student && `• ${student.program} • Semester ${student.semester}`}
          </p>
        </div>
      </section>
      <div className="profile-grid">
        <section className="card">
          <header className="card-head">
            <h3>
              <UserCircle size={18} /> Personal information
            </h3>
          </header>
          <dl className="card-body info-grid">
            <div>
              <dt>Full name</dt>
              <dd>{user.name}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>{user.email}</dd>
            </div>
            <div>
              <dt>Role</dt>
              <dd>
                <Badge>{user.role}</Badge>
              </dd>
            </div>
            {student && (
              <>
                <div>
                  <dt>Date of birth</dt>
                  <dd>
                    {student.dateOfBirth
                      ? new Date(student.dateOfBirth).toLocaleDateString('en-IN')
                      : '—'}
                  </dd>
                </div>
                <div>
                  <dt>Phone</dt>
                  <dd>{student.phone}</dd>
                </div>
                <div>
                  <dt>Gender</dt>
                  <dd>{student.gender}</dd>
                </div>
              </>
            )}
          </dl>
        </section>
        <section className="card">
          <header className="card-head">
            <h3>
              <ShieldCheck size={18} /> Academic & account
            </h3>
          </header>
          <dl className="card-body info-grid">
            {student ? (
              <>
                <div>
                  <dt>Student ID</dt>
                  <dd>{student.studentId}</dd>
                </div>
                <div>
                  <dt>Programme</dt>
                  <dd>{student.program}</dd>
                </div>
                <div>
                  <dt>Semester</dt>
                  <dd>{student.semester}</dd>
                </div>
                <div>
                  <dt>Admission year</dt>
                  <dd>{student.admissionYear}</dd>
                </div>
                <div>
                  <dt>Guardian</dt>
                  <dd>{student.guardianName}</dd>
                </div>
                <div>
                  <dt>Status</dt>
                  <dd>
                    <Badge>{student.status}</Badge>
                  </dd>
                </div>
              </>
            ) : (
              <>
                <div>
                  <dt>Account email</dt>
                  <dd>
                    <Mail size={14} /> {user.email}
                  </dd>
                </div>
                <div>
                  <dt>Access level</dt>
                  <dd>{user.role}</dd>
                </div>
              </>
            )}
          </dl>
        </section>
      </div>
    </>
  );
}
export function SettingsPage() {
  return (
    <>
      <header className="page-head">
        <div>
          <h1>Settings</h1>
          <p>Institution preferences and security overview.</p>
        </div>
      </header>
      <section className="card">
        <header className="card-head">
          <h3>Academic configuration</h3>
        </header>
        <div className="form-grid">
          <div className="field">
            <label>Institution name</label>
            <input value="EduManage University" readOnly />
          </div>
          <div className="field">
            <label>Academic year</label>
            <input value="2026–2027" readOnly />
          </div>
          <div className="field">
            <label>Default currency</label>
            <input value="Indian Rupee (INR)" readOnly />
          </div>
          <div className="field">
            <label>Timezone</label>
            <input value="Asia/Kolkata" readOnly />
          </div>
        </div>
      </section>
    </>
  );
}
