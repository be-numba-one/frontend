import { useState, useSyncExternalStore } from 'react';
import { Navigate, useNavigate } from 'react-router';

import { api } from '../api/index.js';
import alertIcon from '../assets/icons/alert.svg';
import eyeIcon from '../assets/icons/eye.svg';
import {
  isAdminLoggedIn,
  submitAdminLogin,
  subscribeAdminAuth,
} from '../lib/auth.js';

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
    <div
      data-testid="admin-login-page"
      className="mx-auto flex min-h-[calc(100vh-84px)] w-full items-center justify-center px-[20px] pb-28 lg:px-[32px] lg:pb-[64px]"
    >
      {/* 29:13 / 30:13 Mobile (w-350px gap-20px) & 58:24 / 41:24 Desktop (w-384px gap-24px) */}
      <section className="flex w-full max-w-[350px] flex-col gap-[20px] lg:max-w-[384px] lg:gap-[24px]">
        <h1 className="text-center text-[30px] leading-[38px] font-semibold tracking-[-0.75px] text-[#f5f7fa]">
          Login Admin
        </h1>

        <form onSubmit={onSubmit} noValidate className="flex w-full flex-col gap-[16px]">
          <label className="flex w-full flex-col gap-[6px]">
            <span className="text-[14px] leading-[20px] font-medium text-[#f5f7fa]">
              Username
            </span>
            <input
              type="text"
              name="username"
              data-testid="admin-input-username"
              value={username}
              onChange={onUsernameChange}
              autoComplete="username"
              placeholder="Masukkan username admin"
              disabled={loading}
              className="h-[44px] min-h-[44px] w-full rounded-full border-0 bg-[#ffffff0f] px-[20px] py-[8px] text-[16px] leading-[24px] font-normal text-[#f5f7fa] placeholder:text-[#5e6d7c] focus:bg-[#ffffff14] focus:outline-none disabled:opacity-60"
            />
          </label>

          <div className="flex w-full flex-col gap-[6px]">
            <label
              htmlFor="admin-password"
              className="text-[14px] leading-[20px] font-medium text-[#f5f7fa]"
            >
              Password
            </label>
            <div className="relative flex w-full items-center">
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                name="password"
                data-testid="admin-input-password"
                value={password}
                onChange={onPasswordChange}
                autoComplete="current-password"
                placeholder="Masukkan password"
                disabled={loading}
                className="h-[44px] min-h-[44px] w-full rounded-full border-0 bg-[#ffffff0f] py-[8px] pr-[48px] pl-[20px] text-[16px] leading-[24px] font-normal text-[#f5f7fa] placeholder:text-[#5e6d7c] focus:bg-[#ffffff14] focus:outline-none disabled:opacity-60"
              />
              <button
                type="button"
                onClick={onTogglePassword}
                disabled={loading}
                data-testid="admin-toggle-password"
                aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                aria-pressed={showPassword}
                className="absolute top-0 right-[4px] flex size-[44px] min-h-[44px] cursor-pointer items-center justify-center rounded-full border-0 bg-transparent transition-opacity hover:opacity-100 disabled:opacity-60"
              >
                <img
                  src={eyeIcon}
                  alt=""
                  width="20"
                  height="20"
                  className={`block size-[20px] ${showPassword ? 'opacity-100' : 'opacity-75'}`}
                />
                <span className="sr-only">{showPassword ? 'Tutup' : 'Lihat'}</span>
              </button>
            </div>
          </div>

          <div className="w-full pt-[8px]">
            <button
              type="submit"
              disabled={loading}
              data-testid="admin-btn-login"
              className="flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-full border-0 bg-[#c5d7e8] px-[20px] text-center text-[14px] leading-[20px] font-medium text-[#0f172a] transition-opacity hover:opacity-90 disabled:opacity-60"
            >
              {loading ? 'Memproses...' : 'Masuk'}
            </button>
          </div>
        </form>

        {/* Rose-Glass Error Alert — 30:36 / 31:36 Mobile & 41:47 Desktop */}
        {error && (
          <div
            role="alert"
            data-testid="admin-login-error"
            className="flex w-full items-start gap-[10px] rounded-[24px] border-0 bg-[#fca5a51a] px-[16px] py-[12px] backdrop-blur-[20px]"
          >
            <span className="flex shrink-0 items-start pt-[2px]">
              <img src={alertIcon} alt="" width="16" height="16" className="block size-[16px]" />
            </span>
            <p className="break-words text-[12px] leading-[16px] font-medium tracking-[0.1px] text-[#fca5a5]">
              {error}
            </p>
          </div>
        )}
      </section>
    </div>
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
