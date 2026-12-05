import { useState, useSyncExternalStore } from 'react';
import { Navigate, useNavigate } from 'react-router';

import { api } from '../api/index.js';
import Notice from '../components/Notice.jsx';
import {
  isAdminLoggedIn,
  submitAdminLogin,
  subscribeAdminAuth,
} from '../lib/auth.js';

const baseInputClass =
  'w-full rounded border border-slate-300 bg-white px-3 py-2 text-base font-normal text-slate-900 focus:border-sky-700 focus:outline-none disabled:bg-slate-100';

export function AdminLoginView({
  username,
  password,
  showPassword = false,
  error,
  loading,
  onUsernameChange,
  onPasswordChange,
  onTogglePassword = () => {},
  onSubmit,
}) {
  return (
    <section className="mx-auto max-w-md rounded-lg border border-slate-200 bg-white p-4 sm:p-6">
      <div className="mb-4 space-y-1">
        <h1 className="text-lg font-semibold text-slate-900">Login Admin</h1>
        <p className="text-sm text-slate-600">
          Masuk untuk melihat daftar pesanan dan memperbarui status pengerjaan.
        </p>
      </div>

      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <label className="block text-sm font-medium text-slate-800">
          Username
          <input
            type="text"
            name="username"
            className={`mt-1 ${baseInputClass}`}
            value={username}
            onChange={onUsernameChange}
            autoComplete="username"
            placeholder="Masukkan username admin"
            disabled={loading}
          />
        </label>

        <div>
          <label htmlFor="admin-password" className="block text-sm font-medium text-slate-800">
            Password
          </label>
          <div className="relative mt-1">
            <input
              id="admin-password"
              type={showPassword ? 'text' : 'password'}
              name="password"
              className={`${baseInputClass} pr-20`}
              value={password}
              onChange={onPasswordChange}
              autoComplete="current-password"
              placeholder="Masukkan password"
              disabled={loading}
            />
            <button
              type="button"
              onClick={onTogglePassword}
              disabled={loading}
              aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
              aria-pressed={showPassword}
              className="absolute inset-y-0 right-0 flex min-w-14 items-center justify-center px-3 text-sm font-medium text-sky-700 hover:text-sky-800 disabled:opacity-60"
            >
              {showPassword ? 'Tutup' : 'Lihat'}
            </button>
          </div>
        </div>

        {error && <Notice type="error">{error}</Notice>}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded bg-sky-700 px-4 py-2.5 font-medium text-white hover:bg-sky-800 disabled:opacity-60"
        >
          {loading ? 'Memproses...' : 'Masuk'}
        </button>
      </form>
    </section>
  );
}

export default function AdminLoginPage({ apiClient = api }) {
  const navigate = useNavigate();
  const loggedIn = useSyncExternalStore(subscribeAdminAuth, isAdminLoggedIn, isAdminLoggedIn);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (loggedIn) {
    return <Navigate to="/admin" replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (loading) return;

    setError('');
    setLoading(true);
    try {
      const outcome = await submitAdminLogin({
        username,
        password,
        apiClient,
        navigate,
      });
      if (!outcome.ok) {
        setError(outcome.error);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <AdminLoginView
      username={username}
      password={password}
      showPassword={showPassword}
      error={error}
      loading={loading}
      onUsernameChange={(event) => setUsername(event.target.value)}
      onPasswordChange={(event) => setPassword(event.target.value)}
      onTogglePassword={() => setShowPassword((current) => !current)}
      onSubmit={handleSubmit}
    />
  );
}
