import { useEffect } from 'react';
import { Link, NavLink, Route, Routes, useNavigate } from 'react-router';

import { api, isMock } from './api/index.js';
import { registerUnauthorizedHandler } from './lib/auth.js';
import AdminLoginPage from './pages/AdminLoginPage.jsx';
import AdminPage from './pages/AdminPage.jsx';
import PublicPage from './pages/PublicPage.jsx';
import ServicesPage from './pages/ServicesPage.jsx';

const navClass = ({ isActive }) =>
  `rounded px-3 py-2.5 text-sm font-medium ${isActive ? 'bg-sky-700 text-white' : 'text-slate-700 hover:bg-slate-100'}`;

export default function App({ apiClient = api }) {
  const navigate = useNavigate();

  // Server gratis tidur saat sepi; satu panggilan ringan membangunkannya selagi pelanggan mengisi form.
  useEffect(() => {
    apiClient.warmUp?.();
  }, [apiClient]);

  useEffect(() => {
    return registerUnauthorizedHandler(() => {
      navigate('/admin/login', { replace: true });
    });
  }, [navigate]);

  return (
    <>
      {isMock && (
        <p className="bg-amber-100 px-4 py-2 text-center text-sm text-amber-900">
          Mode data tiruan: pesanan hanya tersimpan di browser ini.
        </p>
      )}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
          <Link to="/" className="font-semibold">Cinta Laundry</Link>
          <nav className="flex gap-2">
            <NavLink to="/" end className={navClass}>Pesan</NavLink>
            <NavLink to="/layanan" className={navClass}>Harga</NavLink>
            <NavLink to="/admin" className={navClass}>Admin</NavLink>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-6">
        <Routes>
          <Route path="/" element={<PublicPage />} />
          <Route path="/layanan" element={<ServicesPage />} />
          <Route path="/admin/login" element={<AdminLoginPage apiClient={apiClient} />} />
          <Route path="/admin" element={<AdminPage apiClient={apiClient} />} />
          <Route
            path="*"
            element={<p>Halaman tidak ditemukan. <Link to="/" className="text-sky-700 underline">Kembali</Link></p>}
          />
        </Routes>
      </main>
    </>
  );
}
