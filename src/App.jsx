import { useEffect, useState, useSyncExternalStore } from 'react';
import { Link, Route, Routes, useLocation, useNavigate } from 'react-router';

import { api, isMock } from './api/index.js';
import logoutIcon from './assets/icons/logout.svg';
import Navbar from './components/Navbar.jsx';
import {
  isAdminLoggedIn,
  logoutAdmin,
  registerUnauthorizedHandler,
  subscribeAdminAuth,
} from './lib/auth.js';
import AdminLoginPage from './pages/AdminLoginPage.jsx';
import AdminPage from './pages/AdminPage.jsx';
import PublicPage from './pages/PublicPage.jsx';
import ServicesPage from './pages/ServicesPage.jsx';

export default function App({ apiClient = api }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [orderOpenSignal, setOrderOpenSignal] = useState(0);
  const adminLoggedIn = useSyncExternalStore(
    subscribeAdminAuth,
    isAdminLoggedIn,
    isAdminLoggedIn,
  );

  // Server gratis tidur saat sepi; satu panggilan ringan membangunkannya selagi pelanggan mengisi form.
  useEffect(() => {
    apiClient.warmUp?.();
  }, [apiClient]);

  useEffect(() => {
    return registerUnauthorizedHandler(() => {
      navigate('/admin/login', { replace: true });
    });
  }, [navigate]);

  function handleOrderNow() {
    setOrderOpenSignal((count) => count + 1);
    if (location.pathname !== '/') {
      navigate('/');
    }
  }

  function handleAdminLogout() {
    logoutAdmin(navigate);
  }

  const isAuthenticatedAdminDashboard = location.pathname === '/admin' && adminLoggedIn;

  const adminLogoutSlot = isAuthenticatedAdminDashboard ? (
    <button
      type="button"
      onClick={handleAdminLogout}
      aria-label="Keluar"
      title="Keluar"
      data-testid="admin-btn-logout"
      className="flex size-[44px] min-h-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-[#ffffff12] backdrop-blur-[20px] transition-colors hover:bg-[#ffffff1f]"
    >
      <img src={logoutIcon} alt="" width="20" height="20" className="block size-[20px]" />
      <span className="sr-only">Keluar</span>
    </button>
  ) : null;

  return (
    <div className="atmosphere-bg flex min-h-screen flex-col text-on-surface">
      {isMock && (
        <p className="border-0 bg-[#ffffff0a] px-4 py-2 text-center text-xs text-on-surface-variant">
          Mode data tiruan: pesanan hanya tersimpan di browser ini.
        </p>
      )}

      <Navbar onOrderNow={handleOrderNow} rightSlot={adminLogoutSlot} />

      <main className="flex-1">
        <Routes>
          <Route
            path="/"
            element={<PublicPage apiClient={apiClient} orderOpenSignal={orderOpenSignal} />}
          />
          <Route path="/harga" element={<ServicesPage />} />
          <Route path="/layanan" element={<ServicesPage />} />
          <Route path="/admin/login" element={<AdminLoginPage apiClient={apiClient} />} />
          <Route
            path="/admin"
            element={<AdminPage apiClient={apiClient} hideHeaderLogout />}
          />
          <Route
            path="*"
            element={
              <div className="mx-auto max-w-md px-5 pt-16 pb-28 text-center">
                <p className="text-sm text-on-surface-variant">
                  Halaman tidak ditemukan.{' '}
                  <Link to="/" className="font-medium text-primary underline">
                    Kembali ke beranda
                  </Link>
                </p>
              </div>
            }
          />
        </Routes>
      </main>
    </div>
  );
}
