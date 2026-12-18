import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Plus, Eye, Pencil, Trash2 } from 'lucide-react';
import {
  Badge,
  Button,
  Empty,
  Loading,
  Modal,
  Pagination,
  SearchInput,
  Toast,
} from '../components/common/UI';
import { useAuth } from '../context/AuthContext';
import client from '../api/client';
import type { Entity } from '../types';
export type Field = {
  name: string;
  label: string;
  type?: 'text' | 'email' | 'number' | 'date' | 'textarea' | 'select' | 'boolean';
  required?: boolean;
  options?: string[];
  relation?: { path: string; label: string };
  placeholder?: string;
};
export type Column = { key: string; label: string; render?: (item: Entity) => React.ReactNode };
type Props = {
  title: string;
  description: string;
  entityName: string;
  service: any;
  columns: Column[];
  fields: Field[];
  writeRoles?: string[];
  statusOptions?: string[];
};
const get = (item: any, path: string) => path.split('.').reduce((v, k) => v?.[k], item);
export function ResourcePage({
  title,
  description,
  entityName,
  service,
  columns,
  fields,
  writeRoles = ['ADMIN'],
  statusOptions,
}: Props) {
  const { user } = useAuth();
  const [items, setItems] = useState<Entity[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [editing, setEditing] = useState<Entity | null | undefined>(undefined);
  const [viewing, setViewing] = useState<Entity | null>(null);
  const [deleting, setDeleting] = useState<Entity | null>(null);
  const [form, setForm] = useState<Record<string, any>>({});
  const [relations, setRelations] = useState<Record<string, Entity[]>>({});
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const canWrite = writeRoles.includes(user?.role || '');
  const params = useMemo(
    () => ({ page, limit: 10, search: search || undefined, status: status || undefined }),
    [page, search, status],
  );
  async function load() {
    setLoading(true);
    try {
      const r = await service.list(params);
      setItems(r.data);
      setTotalPages(r.totalPages || 1);
    } catch (e: any) {
      setError(e.response?.data?.message || `Could not load ${title.toLowerCase()}`);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    const t = setTimeout(load, search ? 300 : 0);
    return () => clearTimeout(t);
  }, [params]);
  useEffect(() => {
    const unique = [...new Set(fields.filter(f => f.relation).map(f => f.relation!.path))];
    Promise.all(
      unique.map(async path => {
        try {
          const r = await client.get(path, { params: { limit: 100 } });
          return [path, r.data.data] as const;
        } catch {
          return [path, []] as const;
        }
      }),
    ).then(rows => setRelations(Object.fromEntries(rows)));
  }, [fields]);
  function openForm(item: Entity | null) {
    setEditing(item);
    setError('');
    setForm(
      item
        ? Object.fromEntries(
            fields.map(f => {
              let value = get(item, f.name);
              if (f.relation && value && typeof value === 'object') value = value._id;
              if (f.type === 'date' && value) value = new Date(value).toISOString().slice(0, 10);
              return [f.name, value ?? (f.type === 'boolean' ? true : '')];
            }),
          )
        : Object.fromEntries(fields.map(f => [f.name, f.type === 'boolean' ? true : ''])),
    );
  }
  async function submit(e: FormEvent) {
    e.preventDefault();
    setError('');
    try {
      const payload = Object.fromEntries(
        fields.map(f => [
          f.name,
          f.type === 'number'
            ? Number(form[f.name])
            : f.type === 'boolean'
              ? Boolean(form[f.name])
              : form[f.name],
        ]),
      );
      if (editing) await service.update(editing._id, payload);
      else await service.create(payload);
      setEditing(undefined);
      setToast(`${entityName} ${editing ? 'updated' : 'created'} successfully`);
      load();
    } catch (e: any) {
      setError(e.response?.data?.message || `Could not save ${entityName.toLowerCase()}`);
    }
  }
  async function remove() {
    if (!deleting) return;
    try {
      await service.remove(deleting._id);
      setDeleting(null);
      setToast(`${entityName} deleted successfully`);
      load();
    } catch (e: any) {
      setError(e.response?.data?.message || `Could not delete ${entityName.toLowerCase()}`);
    }
  }
  return (
    <>
      <header className="page-head">
        <div>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
        {canWrite && (
          <div className="head-actions">
            <Button onClick={() => openForm(null)}>
              <Plus size={17} /> Add {entityName}
            </Button>
          </div>
        )}
      </header>
      <section className="card">
        <div className="toolbar">
          <SearchInput
            value={search}
            onChange={v => {
              setSearch(v);
              setPage(1);
            }}
            placeholder={`Search ${title.toLowerCase()}…`}
          />
          {statusOptions && (
            <select
              className="filter"
              value={status}
              onChange={e => {
                setStatus(e.target.value);
                setPage(1);
              }}
              aria-label="Status filter"
            >
              <option value="">All statuses</option>
              {statusOptions.map(x => (
                <option key={x}>{x}</option>
              ))}
            </select>
          )}
          <small style={{ marginLeft: 'auto' }}>{items.length} records on this page</small>
        </div>
        {loading ? (
          <Loading />
        ) : items.length === 0 ? (
          <Empty label={`No ${title.toLowerCase()} found`} />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  {columns.map(c => (
                    <th key={c.key}>{c.label}</th>
                  ))}
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map(item => (
                  <tr key={item._id}>
                    {columns.map(c => {
                      const value = get(item, c.key);
                      return (
                        <td key={c.key}>
                          {c.render ? (
                            c.render(item)
                          ) : c.key.toLowerCase().includes('status') ? (
                            <Badge>{value}</Badge>
                          ) : typeof value === 'boolean' ? (
                            value ? (
                              'Active'
                            ) : (
                              'Inactive'
                            )
                          ) : value && typeof value === 'object' ? (
                            value.name || value.title || value.studentId || '—'
                          ) : (
                            value || '—'
                          )}
                        </td>
                      );
                    })}
                    <td>
                      <div className="actions">
                        <button
                          className="icon-btn"
                          aria-label={`View ${entityName}`}
                          onClick={() => setViewing(item)}
                        >
                          <Eye size={16} />
                        </button>
                        {canWrite && (
                          <>
                            <button
                              className="icon-btn"
                              aria-label={`Edit ${entityName}`}
                              onClick={() => openForm(item)}
                            >
                              <Pencil size={16} />
                            </button>
                            <button
                              className="icon-btn"
                              aria-label={`Delete ${entityName}`}
                              onClick={() => setDeleting(item)}
                            >
                              <Trash2 size={16} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Pagination page={page} totalPages={totalPages} onChange={setPage} />
      </section>
      {editing !== undefined && (
        <Modal
          title={`${editing ? 'Edit' : 'Add'} ${entityName}`}
          onClose={() => setEditing(undefined)}
        >
          <form className="form-grid" onSubmit={submit}>
            {error && <div className="form-error">{error}</div>}
            {fields.map(f => (
              <div className={`field ${f.type === 'textarea' ? 'full' : ''}`} key={f.name}>
                <label htmlFor={f.name}>
                  {f.label}
                  {f.required ? ' *' : ''}
                </label>
                {f.type === 'textarea' ? (
                  <textarea
                    id={f.name}
                    value={form[f.name] || ''}
                    onChange={e => setForm({ ...form, [f.name]: e.target.value })}
                    required={f.required}
                  />
                ) : f.type === 'select' || f.relation ? (
                  <select
                    id={f.name}
                    value={form[f.name] || ''}
                    onChange={e => setForm({ ...form, [f.name]: e.target.value })}
                    required={f.required}
                  >
                    <option value="">Select {f.label.toLowerCase()}</option>
                    {f.relation
                      ? relations[f.relation.path]?.map(x => (
                          <option key={x._id} value={x._id}>
                            {get(x, f.relation!.label)}
                          </option>
                        ))
                      : f.options?.map(x => (
                          <option key={x} value={x}>
                            {x.replaceAll('_', ' ')}
                          </option>
                        ))}
                  </select>
                ) : f.type === 'boolean' ? (
                  <select
                    id={f.name}
                    value={String(form[f.name])}
                    onChange={e => setForm({ ...form, [f.name]: e.target.value === 'true' })}
                  >
                    <option value="true">Active</option>
                    <option value="false">Inactive</option>
                  </select>
                ) : (
                  <input
                    id={f.name}
                    type={f.type || 'text'}
                    placeholder={f.placeholder}
                    value={form[f.name] || ''}
                    onChange={e => setForm({ ...form, [f.name]: e.target.value })}
                    required={f.required}
                  />
                )}
              </div>
            ))}
            <div className="form-actions">
              <Button type="button" variant="secondary" onClick={() => setEditing(undefined)}>
                Cancel
              </Button>
              <Button type="submit">{editing ? 'Save changes' : `Add ${entityName}`}</Button>
            </div>
          </form>
        </Modal>
      )}
      {viewing && (
        <Modal title={`${entityName} details`} onClose={() => setViewing(null)}>
          <div className="card-body info-grid">
            {fields.map(f => (
              <div key={f.name}>
                <dt>{f.label}</dt>
                <dd>
                  {typeof get(viewing, f.name) === 'object'
                    ? get(viewing, f.name)?.name || get(viewing, f.name)?.studentId
                    : String(get(viewing, f.name) ?? '—')}
                </dd>
              </div>
            ))}
          </div>
        </Modal>
      )}
      {deleting && (
        <Modal title={`Delete ${entityName}?`} onClose={() => setDeleting(null)}>
          <div className="card-body">
            <p>
              This permanently removes this {entityName.toLowerCase()} record from the ERP. This
              action cannot be undone.
            </p>
            <div className="form-actions">
              <Button variant="secondary" onClick={() => setDeleting(null)}>
                Cancel
              </Button>
              <Button variant="danger" onClick={remove}>
                Delete {entityName}
              </Button>
            </div>
          </div>
        </Modal>
      )}
      {toast && <Toast message={toast} />}
    </>
  );
}
