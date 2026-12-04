import { Link, NavLink, Route, Routes } from 'react-router';

import { isMock } from './api/index.js';
import AdminPage from './pages/AdminPage.jsx';
import PublicPage from './pages/PublicPage.jsx';

const navClass = ({ isActive }) =>
  `rounded px-3 py-2 text-sm font-medium ${isActive ? 'bg-sky-700 text-white' : 'text-slate-700 hover:bg-slate-100'}`;

export default function App() {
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
          <nav className="flex gap-1">
            <NavLink to="/" end className={navClass}>Pesan</NavLink>
            <NavLink to="/admin" className={navClass}>Admin</NavLink>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-6">
        <Routes>
          <Route path="/" element={<PublicPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route
            path="*"
            element={<p>Halaman tidak ditemukan. <Link to="/" className="text-sky-700 underline">Kembali</Link></p>}
          />
        </Routes>
      </main>
    </>
  );
}
