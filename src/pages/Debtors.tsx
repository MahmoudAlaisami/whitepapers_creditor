import { useCallback, useEffect, useState } from 'react';
import { createDebtor, listDebtors, updateDebtor, ApiError } from '@/api/creditorClient';
import type { Debtor } from '@/types';
import u from '@/styles/ui.module.css';

function isDebtor(x: unknown): x is Debtor {
  return !!x && typeof x === 'object' && typeof (x as Debtor)._id === 'string';
}

const emptyCreate = {
  username: '',
  email: '',
  password: '',
  firstName: '',
  lastName: '',
  phone: '',
  birthDate: '',
  gender: '' as '' | 'male' | 'female',
  address: '',
};

export default function Debtors() {
  const [rows, setRows] = useState<Debtor[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [create, setCreate] = useState(emptyCreate);
  const [editing, setEditing] = useState<Debtor | null>(null);
  const [editForm, setEditForm] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    setError(null);
    const list = await listDebtors();
    setRows(list.filter(isDebtor));
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        await load();
      } catch (e) {
        if (!cancelled) setError(e instanceof ApiError ? e.message : 'Failed to load debtors');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [load]);

  const openEdit = (d: Debtor) => {
    setEditing(d);
    setEditForm({
      username: d.username ?? '',
      email: d.email ?? '',
      firstName: d.firstName ?? '',
      lastName: d.lastName ?? '',
      phone: d.phone ?? '',
      birthDate: d.birthDate ? String(d.birthDate).slice(0, 10) : '',
      gender: d.gender ?? '',
      address: d.address ?? '',
      status: d.status ?? 'active',
    });
  };

  const submitCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const body: Record<string, unknown> = {
        username: create.username.trim().toLowerCase(),
        password: create.password,
        firstName: create.firstName.trim(),
        lastName: create.lastName.trim(),
      };
      if (create.email.trim()) body.email = create.email.trim().toLowerCase();
      if (create.phone.replace(/\s/g, '')) body.phone = create.phone.replace(/\s/g, '');
      if (create.birthDate) body.birthDate = create.birthDate;
      if (create.gender) body.gender = create.gender;
      if (create.address.trim()) body.address = create.address.trim();
      await createDebtor(body);
      setCreate(emptyCreate);
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not create debtor');
    } finally {
      setSaving(false);
    }
  };

  const submitEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError(null);
    try {
      const body: Record<string, unknown> = {};
      if (editForm.username !== undefined) body.username = editForm.username.trim().toLowerCase();
      if (editForm.email !== undefined) body.email = editForm.email.trim().toLowerCase();
      if (editForm.firstName !== undefined) body.firstName = editForm.firstName.trim();
      if (editForm.lastName !== undefined) body.lastName = editForm.lastName.trim();
      if (editForm.phone !== undefined) body.phone = editForm.phone.replace(/\s/g, '');
      if (editForm.birthDate) body.birthDate = editForm.birthDate;
      if (editForm.gender) body.gender = editForm.gender;
      if (editForm.address !== undefined) body.address = editForm.address.trim();
      if (editForm.status) body.status = editForm.status;
      await updateDebtor(editing._id, body);
      setEditing(null);
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not update debtor');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={u.page}>
      <h1 className={u.title}>Debtors</h1>
      <p className={u.subtitle}>List, create, and update debtors via <code>/v2/creditor/api/debtor</code>.</p>
      {error ? <p className={u.error}>{error}</p> : null}

      <div className={u.card}>
        <h2 className={u.cardTitle}>Add debtor</h2>
        <form onSubmit={submitCreate}>
          <div className={u.row}>
            <div className={u.field}>
              <span className={u.label}>Username *</span>
              <input
                className={u.input}
                value={create.username}
                onChange={(ev) => setCreate({ ...create, username: ev.target.value })}
                required
              />
            </div>
            <div className={u.field}>
              <span className={u.label}>Password * (min 8)</span>
              <input
                className={u.input}
                type="password"
                value={create.password}
                onChange={(ev) => setCreate({ ...create, password: ev.target.value })}
                required
                minLength={8}
              />
            </div>
          </div>
          <div className={u.row}>
            <div className={u.field}>
              <span className={u.label}>First name *</span>
              <input
                className={u.input}
                value={create.firstName}
                onChange={(ev) => setCreate({ ...create, firstName: ev.target.value })}
                required
              />
            </div>
            <div className={u.field}>
              <span className={u.label}>Last name *</span>
              <input
                className={u.input}
                value={create.lastName}
                onChange={(ev) => setCreate({ ...create, lastName: ev.target.value })}
                required
              />
            </div>
          </div>
          <div className={u.row}>
            <div className={u.field}>
              <span className={u.label}>Email</span>
              <input
                className={u.input}
                type="email"
                value={create.email}
                onChange={(ev) => setCreate({ ...create, email: ev.target.value })}
              />
            </div>
            <div className={u.field}>
              <span className={u.label}>Phone</span>
              <input
                className={u.input}
                value={create.phone}
                onChange={(ev) => setCreate({ ...create, phone: ev.target.value })}
              />
            </div>
          </div>
          <div className={u.row}>
            <div className={u.field}>
              <span className={u.label}>Birth date</span>
              <input
                className={u.input}
                type="date"
                value={create.birthDate}
                onChange={(ev) => setCreate({ ...create, birthDate: ev.target.value })}
              />
            </div>
            <div className={u.field}>
              <span className={u.label}>Gender</span>
              <select
                className={u.select}
                value={create.gender}
                onChange={(ev) =>
                  setCreate({ ...create, gender: ev.target.value as typeof create.gender })
                }
              >
                <option value="">—</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </div>
            <div className={u.field}>
              <span className={u.label}>Address</span>
              <input
                className={u.input}
                value={create.address}
                onChange={(ev) => setCreate({ ...create, address: ev.target.value })}
              />
            </div>
          </div>
          <button type="submit" className={u.btnPrimary} disabled={saving}>
            {saving ? 'Saving…' : 'Create debtor'}
          </button>
        </form>
      </div>

      <div className={u.card}>
        <h2 className={u.cardTitle}>All debtors</h2>
        {loading ? (
          <p className={u.muted}>Loading…</p>
        ) : rows.length === 0 ? (
          <p className={u.muted}>No debtors returned.</p>
        ) : (
          <div className={u.tableWrap}>
            <table className={u.table}>
              <thead>
                <tr>
                  <th>Username</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Status</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {rows.map((d) => (
                  <tr key={d._id}>
                    <td>{d.username}</td>
                    <td>
                      {[d.firstName, d.lastName].filter(Boolean).join(' ') || '—'}
                    </td>
                    <td>{d.email ?? '—'}</td>
                    <td>{d.phone ?? '—'}</td>
                    <td>
                      <span className={d.status === 'active' ? u.badge : u.badgeWarn}>
                        {d.status ?? '—'}
                      </span>
                    </td>
                    <td>
                      <button type="button" className={u.btnGhost} onClick={() => openEdit(d)}>
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {editing ? (
        <div className={u.modalOverlay} role="dialog" aria-modal aria-labelledby="edit-debtor-title">
          <div className={u.modal}>
            <h2 id="edit-debtor-title" className={u.cardTitle}>
              Edit debtor
            </h2>
            <form onSubmit={submitEdit}>
              <div className={u.row}>
                <div className={u.field}>
                  <span className={u.label}>Username</span>
                  <input
                    className={u.input}
                    value={editForm.username}
                    onChange={(ev) => setEditForm({ ...editForm, username: ev.target.value })}
                  />
                </div>
                <div className={u.field}>
                  <span className={u.label}>Email</span>
                  <input
                    className={u.input}
                    type="email"
                    value={editForm.email}
                    onChange={(ev) => setEditForm({ ...editForm, email: ev.target.value })}
                  />
                </div>
              </div>
              <div className={u.row}>
                <div className={u.field}>
                  <span className={u.label}>First name</span>
                  <input
                    className={u.input}
                    value={editForm.firstName}
                    onChange={(ev) => setEditForm({ ...editForm, firstName: ev.target.value })}
                  />
                </div>
                <div className={u.field}>
                  <span className={u.label}>Last name</span>
                  <input
                    className={u.input}
                    value={editForm.lastName}
                    onChange={(ev) => setEditForm({ ...editForm, lastName: ev.target.value })}
                  />
                </div>
              </div>
              <div className={u.row}>
                <div className={u.field}>
                  <span className={u.label}>Phone</span>
                  <input
                    className={u.input}
                    value={editForm.phone}
                    onChange={(ev) => setEditForm({ ...editForm, phone: ev.target.value })}
                  />
                </div>
                <div className={u.field}>
                  <span className={u.label}>Status</span>
                  <select
                    className={u.select}
                    value={editForm.status}
                    onChange={(ev) => setEditForm({ ...editForm, status: ev.target.value })}
                  >
                    <option value="active">active</option>
                    <option value="blocked">blocked</option>
                  </select>
                </div>
              </div>
              <div className={u.field}>
                <span className={u.label}>Address</span>
                <input
                  className={u.input}
                  value={editForm.address}
                  onChange={(ev) => setEditForm({ ...editForm, address: ev.target.value })}
                />
              </div>
              <div className={u.modalActions}>
                <button type="button" className={u.btn} onClick={() => setEditing(null)} disabled={saving}>
                  Cancel
                </button>
                <button type="submit" className={u.btnPrimary} disabled={saving}>
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
