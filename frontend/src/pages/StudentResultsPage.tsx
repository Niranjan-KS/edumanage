import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { studentService } from '../services/studentService';
import { Badge, Loading } from '../components/common/UI';
import type { Entity } from '../types';
export function StudentResultsPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<Entity[] | null>(null);
  useEffect(() => {
    if (user?.student) studentService.results(user.student).then(setItems);
  }, [user]);
  if (!items) return <Loading />;
  const avg = items.length
    ? Math.round(
        items.reduce((a, x) => a + (x.marksObtained / x.maximumMarks) * 100, 0) / items.length,
      )
    : 0;
  return (
    <>
      <header className="page-head">
        <div>
          <h1>My Results</h1>
          <p>Your published grades and assessment performance.</p>
        </div>
      </header>
      <div className="stats-grid">
        <article className="stat-card">
          <div>
            <b>{avg}%</b>
            <small>Average score</small>
          </div>
        </article>
        <article className="stat-card">
          <div>
            <b>{items.filter(x => x.status === 'PASS').length}</b>
            <small>Subjects passed</small>
          </div>
        </article>
        <article className="stat-card">
          <div>
            <b>{items.length}</b>
            <small>Results published</small>
          </div>
        </article>
      </div>
      <section className="card">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Exam</th>
                <th>Subject</th>
                <th>Marks</th>
                <th>Grade</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {items.map(i => (
                <tr key={i._id}>
                  <td>{i.examId?.name}</td>
                  <td>{i.subjectId?.name}</td>
                  <td>
                    <strong>
                      {i.marksObtained} / {i.maximumMarks}
                    </strong>
                  </td>
                  <td>{i.grade}</td>
                  <td>
                    <Badge>{i.status}</Badge>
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
