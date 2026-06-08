import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { updateProfile, ApiError } from '@/api/creditorClient';
import { useAuth } from '@/hooks/useAuth';
import { reduxSetUser } from '@/store/authSlice';
import type { AppDispatch } from '@/store';
import type { User } from '@/types';
import { updateStoredUser } from '@/utils/api';
import u from '@/styles/ui.module.css';

export default function Profile() {
  const { user } = useAuth();
  const dispatch = useDispatch<AppDispatch>();
  const [form, setForm] = useState({
    email: '',
    firstName: '',
    lastName: '',
    phone: '',
    businessName: '',
    address: '',
  });
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    setForm({
      email: user.email ?? '',
      firstName: user.firstName ?? '',
      lastName: user.lastName ?? '',
      phone: user.phone ?? '',
      businessName: user.businessName ?? '',
      address: user.address ?? '',
    });
  }, [user]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      const body: Record<string, unknown> = {};
      if (form.email.trim()) body.email = form.email.trim().toLowerCase();
      if (form.firstName.trim()) body.firstName = form.firstName.trim();
      if (form.lastName.trim()) body.lastName = form.lastName.trim();
      if (form.phone.replace(/\s/g, '')) body.phone = form.phone.replace(/\s/g, '');
      if (form.businessName.trim()) body.businessName = form.businessName.trim();
      if (form.address.trim()) body.address = form.address.trim();
      const data = await updateProfile(body);
      const next = { ...(user as User), ...(data as User) };
      delete (next as { token?: string }).token;
      dispatch(reduxSetUser(next));
      updateStoredUser(data as Record<string, unknown>);
      setMessage('Profile saved.');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    return (
      <div className={u.page}>
        <p className={u.muted}>No profile loaded.</p>
      </div>
    );
  }

  return (
    <div className={u.page}>
      <h1 className={u.title}>Profile</h1>
      <p className={u.subtitle}>Update your creditor record via <code>PUT /v2/creditor/api/profile</code>.</p>
      {error ? <p className={u.error}>{error}</p> : null}
      {message ? <p className={u.messageSuccess}>{message}</p> : null}

      <div className={u.card}>
        <form onSubmit={submit}>
          <div className={u.row}>
            <div className={u.field}>
              <span className={u.label}>Email</span>
              <input
                className={u.input}
                type="email"
                value={form.email}
                onChange={(ev) => setForm({ ...form, email: ev.target.value })}
              />
            </div>
            <div className={u.field}>
              <span className={u.label}>Phone</span>
              <input
                className={u.input}
                value={form.phone}
                onChange={(ev) => setForm({ ...form, phone: ev.target.value })}
              />
            </div>
          </div>
          <div className={u.row}>
            <div className={u.field}>
              <span className={u.label}>First name</span>
              <input
                className={u.input}
                value={form.firstName}
                onChange={(ev) => setForm({ ...form, firstName: ev.target.value })}
              />
            </div>
            <div className={u.field}>
              <span className={u.label}>Last name</span>
              <input
                className={u.input}
                value={form.lastName}
                onChange={(ev) => setForm({ ...form, lastName: ev.target.value })}
              />
            </div>
          </div>
          <div className={u.field}>
            <span className={u.label}>Business name</span>
            <input
              className={u.input}
              value={form.businessName}
              onChange={(ev) => setForm({ ...form, businessName: ev.target.value })}
            />
          </div>
          <div className={u.field}>
            <span className={u.label}>Address</span>
            <textarea
              className={u.textarea}
              value={form.address}
              onChange={(ev) => setForm({ ...form, address: ev.target.value })}
            />
          </div>
          <button type="submit" className={u.btnPrimary} disabled={saving}>
            {saving ? 'Saving…' : 'Save profile'}
          </button>
        </form>
      </div>
    </div>
  );
}
