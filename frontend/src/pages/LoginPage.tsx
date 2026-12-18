import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, BarChart3, Users } from 'lucide-react';
import { Logo } from '../components/layout/Logo';
import { Button } from '../components/common/UI';
import { useAuth } from '../context/AuthContext';
const demos = [
  ['Admin', 'admin@edumanage.test', 'Admin@123'],
  ['Faculty', 'faculty@edumanage.test', 'Faculty@123'],
  ['Student', 'student@edumanage.test', 'Student@123'],
];
export function LoginPage() {
  const [email, setEmail] = useState('admin@edumanage.test');
  const [password, setPassword] = useState('Admin@123');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const nav = useNavigate();
  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(email, password);
      nav('/dashboard');
    } catch (e: any) {
      setError(e.response?.data?.message || 'Unable to sign in. Is the backend running?');
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="login-page">
      <section className="login-brand">
        <Logo />
        <h1>
          Education that moves <span>everyone forward.</span>
        </h1>
        <p>
          One calm, connected workspace for students, faculty, and administrators to learn, manage,
          and grow.
        </p>
        <div className="feature-row">
          <span className="feature-pill">
            <ShieldCheck size={16} /> Secure by design
          </span>
          <span className="feature-pill">
            <BarChart3 size={16} /> Insightful reports
          </span>
          <span className="feature-pill">
            <Users size={16} /> One campus
          </span>
        </div>
      </section>
      <section className="login-panel">
        <form className="login-box" onSubmit={submit}>
          <h2>Welcome back</h2>
          <p>Sign in to continue to your EduManage workspace.</p>
          {error && <div className="login-error">{error}</div>}
          <div className="field">
            <label htmlFor="email">Email address</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@college.edu"
              required
            />
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>
          <Button type="submit" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in to EduManage'}
          </Button>
          <div className="demo-title">DEMO ACCOUNTS</div>
          <div className="demo-users">
            {demos.map(([label, mail, pass]) => (
              <button
                type="button"
                className="demo-user"
                key={label}
                onClick={() => {
                  setEmail(mail);
                  setPassword(pass);
                }}
              >
                <b>{label}</b>Use credentials
              </button>
            ))}
          </div>
        </form>
      </section>
    </div>
  );
}
