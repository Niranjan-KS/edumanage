import { useEffect, useState } from 'react';
import { CreditCard, IndianRupee } from 'lucide-react';
import { feeService } from '../services/feeService';
import { studentService } from '../services/studentService';
import { ResourcePage, type Field } from './ResourcePage';
import { useAuth } from '../context/AuthContext';
import { Badge, Button, Loading, Modal, Toast } from '../components/common/UI';
import type { Entity } from '../types';
const studentRel = { path: '/students', label: 'studentId' };
const fields: Field[] = [
  { name: 'studentId', label: 'Student', type: 'select', relation: studentRel, required: true },
  { name: 'academicYear', label: 'Academic year', required: true },
  { name: 'semester', label: 'Semester', type: 'number', required: true },
  {
    name: 'feeType',
    label: 'Fee type',
    type: 'select',
    options: ['TUITION', 'EXAM', 'LIBRARY', 'HOSTEL', 'TRANSPORT', 'OTHER'],
    required: true,
  },
  { name: 'totalAmount', label: 'Total amount', type: 'number', required: true },
  { name: 'paidAmount', label: 'Paid amount', type: 'number' },
  { name: 'dueDate', label: 'Due date', type: 'date', required: true },
];
const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });
export function FeesPage() {
  const { user } = useAuth();
  return user?.role === 'STUDENT' ? (
    <StudentFees />
  ) : (
    <ResourcePage
      title="Fees"
      description="Monitor dues, collections, and payment status in Indian Rupees."
      entityName="Fee record"
      service={feeService}
      fields={fields}
      columns={[
        { key: 'studentId', label: 'Student' },
        { key: 'feeType', label: 'Fee type' },
        { key: 'totalAmount', label: 'Total', render: i => money.format(i.totalAmount) },
        { key: 'paidAmount', label: 'Paid', render: i => money.format(i.paidAmount) },
        {
          key: 'balanceAmount',
          label: 'Balance',
          render: i => <strong>{money.format(i.balanceAmount)}</strong>,
        },
        {
          key: 'dueDate',
          label: 'Due date',
          render: i => new Date(i.dueDate).toLocaleDateString('en-IN'),
        },
        { key: 'status', label: 'Status' },
      ]}
    />
  );
}
function StudentFees() {
  const { user } = useAuth();
  const [fees, setFees] = useState<Entity[]>([]);
  const [paying, setPaying] = useState<Entity | null>(null);
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('UPI');
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState('');
  const load = () => {
    if (user?.student) studentService.fees(user.student).then(setFees);
  };
  useEffect(() => {
    load();
  }, [user]);
  if (!user) return <Loading />;
  async function pay() {
    if (!paying) return;
    setBusy(true);
    try {
      const r = await feeService.pay(paying._id, Number(amount), method);
      setPaying(null);
      setToast(`Payment successful · ${r.data.transactionId}`);
      load();
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <header className="page-head">
        <div>
          <h1>My Fees</h1>
          <p>Review balances and complete secure demo payments.</p>
        </div>
      </header>
      <div className="profile-grid">
        {fees.map(f => (
          <section className="card" key={f._id}>
            <div className="card-body">
              <div
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}
              >
                <span className="stat-icon">
                  <IndianRupee size={21} />
                </span>
                <Badge>{f.status}</Badge>
              </div>
              <h3 style={{ marginTop: 15 }}>{f.feeType.replaceAll('_', ' ')} Fee</h3>
              <div className="info-grid">
                <div>
                  <dt>Total amount</dt>
                  <dd>{money.format(f.totalAmount)}</dd>
                </div>
                <div>
                  <dt>Balance</dt>
                  <dd>{money.format(f.balanceAmount)}</dd>
                </div>
                <div>
                  <dt>Academic year</dt>
                  <dd>{f.academicYear}</dd>
                </div>
                <div>
                  <dt>Due date</dt>
                  <dd>{new Date(f.dueDate).toLocaleDateString('en-IN')}</dd>
                </div>
              </div>
              {f.balanceAmount > 0 && (
                <Button
                  style={{ marginTop: 18, width: '100%' }}
                  onClick={() => {
                    setPaying(f);
                    setAmount(String(f.balanceAmount));
                  }}
                >
                  <CreditCard size={17} />
                  Pay now
                </Button>
              )}
            </div>
          </section>
        ))}
      </div>
      {paying && (
        <Modal title="Demo fee payment" onClose={() => setPaying(null)}>
          <div className="form-grid">
            <div className="field full">
              <label>Payment amount</label>
              <input
                type="number"
                max={paying.balanceAmount}
                min="1"
                value={amount}
                onChange={e => setAmount(e.target.value)}
              />
            </div>
            <div className="field full">
              <label>Payment method</label>
              <select value={method} onChange={e => setMethod(e.target.value)}>
                <option value="CREDIT_CARD">Credit Card</option>
                <option value="DEBIT_CARD">Debit Card</option>
                <option value="UPI">UPI</option>
                <option value="NET_BANKING">Net Banking</option>
              </select>
            </div>
            <small className="field full">
              Demo only. No card number, CVV, PIN, or bank password is requested or stored.
            </small>
            <div className="form-actions">
              <Button variant="secondary" onClick={() => setPaying(null)}>
                Cancel
              </Button>
              <Button onClick={pay} disabled={busy}>
                {busy ? 'Processing…' : `Pay ${money.format(Number(amount) || 0)}`}
              </Button>
            </div>
          </div>
        </Modal>
      )}
      {toast && <Toast message={toast} />}
    </>
  );
}
