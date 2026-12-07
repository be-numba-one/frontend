import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { after, before, beforeEach, test } from 'node:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { createServer } from 'vite';

const frontendRoot = fileURLToPath(new URL('..', import.meta.url));

let vite;
let App;
let AdminLoginView;
let AdminDashboardView;
let auth;

before(async () => {
  vite = await createServer({
    root: frontendRoot,
    logLevel: 'silent',
    server: { middlewareMode: true },
    appType: 'custom',
  });

  auth = await vite.ssrLoadModule('/src/lib/auth.js');
  ({ default: App } = await vite.ssrLoadModule('/src/App.jsx'));
  ({ AdminLoginView } = await vite.ssrLoadModule('/src/pages/AdminLoginPage.jsx'));
  ({ AdminDashboardView } = await vite.ssrLoadModule('/src/pages/AdminPage.jsx'));
});

after(async () => {
  await vite?.close();
});

beforeEach(() => {
  auth.clearAdminToken();
});

function renderRoute(initialPath, apiClient) {
  return renderToStaticMarkup(
    createElement(
      MemoryRouter,
      { initialEntries: [initialPath] },
      createElement(App, { apiClient }),
    ),
  );
}

test('halaman publik tetap utuh dan tidak terganggu oleh rute admin', () => {
  const html = renderRoute('/');
  assert.match(html, /Pesan jemput laundry/);
  assert.match(html, /Tanya Cinta Laundry/);
});

test('form pesanan menyediakan kolom catatan opsional', () => {
  assert.match(renderRoute('/'), /Catatan \(opsional\)/);
});

test('rute /layanan menampilkan harga, dan form memuat semua layanan', () => {
  const page = renderRoute('/layanan');
  assert.match(page, /Layanan dan harga/);
  assert.match(page, /Rp6\.000\/kg/);
  assert.match(page, /Rp13\.000\/set/);
  assert.match(page, /Tanya admin/);

  const form = renderRoute('/');
  assert.equal(form.match(/<option>/g).length, 17);
  assert.match(form, /href="\/layanan"/);
});

test('rute /admin/login menampilkan form login admin lengkap beserta state loading dan error', () => {
  const loginHtml = renderRoute('/admin/login');
  assert.match(loginHtml, /Login Admin/);
  assert.match(loginHtml, /name="username"/);
  assert.match(loginHtml, /name="password"/);
  assert.match(loginHtml, />Masuk</);

  const errorAndLoadingHtml = renderToStaticMarkup(
    createElement(AdminLoginView, {
      username: 'admin',
      password: '123',
      error: 'Username atau password salah.',
      loading: true,
      onUsernameChange: () => {},
      onPasswordChange: () => {},
      onSubmit: () => {},
    }),
  );
  assert.match(errorAndLoadingHtml, /Username atau password salah\./);
  assert.match(errorAndLoadingHtml, /role="alert"/);
  assert.match(errorAndLoadingHtml, />Memproses\.\.\.</);
});

test('tombol Show/Hide Password mengubah tipe input antara password dan text tanpa men-submit form', () => {
  function findToggleButton(node) {
    if (!node || typeof node !== 'object') return null;
    if (node.type === 'button' && node.props?.type === 'button') return node;
    const children = Array.isArray(node.props?.children)
      ? node.props.children
      : [node.props?.children];
    for (const child of children) {
      const found = findToggleButton(child);
      if (found) return found;
    }
    return null;
  }

  const defaultRouteHtml = renderRoute('/admin/login');
  assert.match(defaultRouteHtml, /type="password"[^>]*name="password"/);
  assert.match(defaultRouteHtml, /type="button"[^>]*aria-label="Tampilkan password"/);

  let showPassword = false;
  let submitted = false;
  const renderView = () =>
    AdminLoginView({
      username: 'admin',
      password: 'Rahasia123!',
      showPassword,
      error: '',
      loading: false,
      onUsernameChange: () => {},
      onPasswordChange: () => {},
      onTogglePassword: () => {
        showPassword = !showPassword;
      },
      onSubmit: () => {
        submitted = true;
      },
    });

  const initialTree = renderView();
  assert.match(renderToStaticMarkup(initialTree), /type="password"[^>]*name="password"/);
  assert.match(renderToStaticMarkup(initialTree), />Lihat</);

  const toggleBtn = findToggleButton(initialTree);
  assert.ok(toggleBtn);
  assert.equal(toggleBtn.props.type, 'button');
  toggleBtn.props.onClick();
  assert.equal(submitted, false);

  const visibleTree = renderView();
  const visibleHtml = renderToStaticMarkup(visibleTree);
  assert.match(visibleHtml, /type="text"[^>]*name="password"/);
  assert.match(visibleHtml, /aria-label="Sembunyikan password"/);
  assert.match(visibleHtml, />Tutup</);

  findToggleButton(visibleTree).props.onClick();
  assert.match(renderToStaticMarkup(renderView()), /type="password"[^>]*name="password"/);
});

test('rute /admin melindungi dashboard jika belum login dan menampilkannya setelah ada token', () => {
  const unauthenticatedHtml = renderRoute('/admin');
  assert.doesNotMatch(unauthenticatedHtml, /Dashboard Admin/);
  assert.doesNotMatch(unauthenticatedHtml, /Logout/);

  auth.setAdminToken('jwt-admin-aktif');
  const authenticatedHtml = renderRoute('/admin');
  assert.match(authenticatedHtml, /Dashboard Admin/);
  assert.match(authenticatedHtml, /Logout/);
  assert.match(authenticatedHtml, /Memuat pesanan\.\.\./);
});

test('AdminDashboardView menampilkan state kosong, detail pesanan lengkap, penanda Same Day, dan kontrol status', () => {
  const emptyHtml = renderToStaticMarkup(
    createElement(AdminDashboardView, {
      orders: [],
      loading: false,
      savingId: null,
      notice: null,
      onRefresh: () => {},
      onLogout: () => {},
      onChangeStatus: () => {},
    }),
  );
  assert.match(emptyHtml, /Belum ada pesanan\./);

  const populatedHtml = renderToStaticMarkup(
    createElement(AdminDashboardView, {
      orders: [
        {
          id: 'ord-101',
          customerName: 'Rina Putri',
          phone: '081298765432',
          address: 'Jl. Sudirman No. 45, Bandung',
          service: 'Cuci setrika kiloan same day',
          sameDay: true,
          notes: 'Pagar warna hijau',
          status: 'diproses',
          createdAt: '2026-12-04T02:15:00.000Z',
        },
      ],
      loading: false,
      savingId: null,
      notice: { type: 'success', message: 'Status pesanan berhasil diperbarui.' },
      onRefresh: () => {},
      onLogout: () => {},
      onChangeStatus: () => {},
    }),
  );

  assert.match(populatedHtml, /Rina Putri/);
  assert.match(populatedHtml, /Catatan:<\/span> Pagar warna hijau/);
  assert.match(populatedHtml, /081298765432/);
  assert.match(populatedHtml, /Jl\. Sudirman No\. 45, Bandung/);
  assert.match(populatedHtml, /Cuci setrika kiloan same day/);
  assert.match(populatedHtml, /Same Day/);
  assert.match(populatedHtml, /Status: diproses/);
  assert.match(populatedHtml, /09[.:]15 WIB/);
  assert.match(populatedHtml, /Status pesanan berhasil diperbarui\./);
  assert.match(populatedHtml, /<option value="dijemput"/);
  assert.match(populatedHtml, /<option value="diproses" selected=""/);
  assert.match(populatedHtml, /<option value="selesai"/);
});

test('dashboard: filter status menyaring daftar dan menampilkan jumlah per status', () => {
  const orders = [
    { id: '1', customerName: 'Budi', phone: '0811', service: 'Cuci lipat', address: 'A', status: 'dijemput', sameDay: false, notes: '', createdAt: '2026-12-07T01:00:00Z' },
    { id: '2', customerName: 'Sari', phone: '0812', service: 'Cuci lipat', address: 'B', status: 'selesai', sameDay: false, notes: '', createdAt: '2026-12-07T02:00:00Z' },
  ];
  const html = renderToStaticMarkup(
    createElement(AdminDashboardView, { orders, loading: false, savingId: null, notice: null, filter: 'selesai' }),
  );
  assert.match(html, /Semua \(2\)/);
  assert.match(html, /dijemput \(1\)/);
  assert.match(html, /aria-pressed="true"[^>]*>selesai \(1\)/);
  assert.match(html, /Sari/);
  assert.doesNotMatch(html, /Budi/);

  const none = renderToStaticMarkup(
    createElement(AdminDashboardView, { orders, loading: false, savingId: null, notice: null, filter: 'diproses' }),
  );
  assert.match(none, /Tidak ada pesanan dengan status diproses/);
});
