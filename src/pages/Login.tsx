import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useAuth } from '@/hooks/useAuth';
import { reduxLogin } from '@/store/authSlice';
import type { AppDispatch } from '@/store';
import type { User } from '@/types';
import { loginCreditor, ApiError } from '@/api/creditorClient';
import { persistCreditorSession } from '@/utils/api';
import layout from '@/styles/layouts.authLayout.module.css';

export default function Login() {
  const { isAuthenticated } = useAuth();
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/home';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/home" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const data = await loginCreditor(email.trim(), password);
      persistCreditorSession(data as Record<string, unknown>);
      const { token: _t, password: _p, ...rest } = data as Record<string, unknown>;
      dispatch(reduxLogin(rest as User));
      navigate(from.startsWith('/') ? from : `/${from}`, { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Sign-in failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <h2 className={layout.brand}>Creditor sign in</h2>
      <p className={layout.sub}>Use the email and password for your creditor account.</p>
      {error ? <p className={layout.error}>{error}</p> : null}
      <form onSubmit={handleSubmit}>
        <div className={layout.field}>
          <label className={layout.label} htmlFor="email">
            Email
          </label>
          <input
            id="email"
            className={layout.input}
            type="email"
            autoComplete="email"
            value={email}
            onChange={(ev) => setEmail(ev.target.value)}
            required
          />
        </div>
        <div className={layout.field}>
          <label className={layout.label} htmlFor="password">
            Password
          </label>
          <input
            id="password"
            className={layout.input}
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(ev) => setPassword(ev.target.value)}
            required
          />
        </div>
        <button className={layout.submit} type="submit" disabled={loading}>
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
      <p className={layout.hint}>
        API: <code>{import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:5000'}</code> — set{' '}
        <code>VITE_API_BASE_URL</code> in <code>.env</code> if needed.
      </p>
    </>
  );
}
