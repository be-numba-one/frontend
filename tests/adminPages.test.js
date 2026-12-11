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
let OrderForm;
let OrderConfirmation;
let ServicesPage;
let AdminLoginView;
let AdminDashboardView;
let buildCustomerWhatsappUrl;
let auth;
let catalog;
let serviceCatalogUi;

before(async () => {
  vite = await createServer({
    root: frontendRoot,
    logLevel: 'silent',
    server: { middlewareMode: true },
    appType: 'custom',
  });

  auth = await vite.ssrLoadModule('/src/lib/auth.js');
  catalog = await vite.ssrLoadModule('/src/lib/catalog.js');
  serviceCatalogUi = await vite.ssrLoadModule('/src/lib/serviceCatalogUi.js');
  ({ default: App } = await vite.ssrLoadModule('/src/App.jsx'));
  ({ default: OrderForm } = await vite.ssrLoadModule('/src/components/OrderForm.jsx'));
  ({ default: OrderConfirmation } = await vite.ssrLoadModule(
    '/src/components/OrderConfirmation.jsx',
  ));
  ({ default: ServicesPage } = await vite.ssrLoadModule('/src/pages/ServicesPage.jsx'));
  ({ AdminLoginView } = await vite.ssrLoadModule('/src/pages/AdminLoginPage.jsx'));
  ({ AdminDashboardView, buildCustomerWhatsappUrl } = await vite.ssrLoadModule(
    '/src/pages/AdminPage.jsx',
  ));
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

test('halaman pemesanan (/) menampilkan Navbar, 2 FolderCard3D, pb-28, dan Embedded Chatbot', () => {
  const html = renderRoute('/');

  assert.match(html, /Cinta Laundry/);
  assert.match(html, /Pesan Sekarang/);
  assert.match(html, /data-testid="nav-pesan"/);
  assert.match(html, /data-testid="nav-harga"/);
  assert.match(html, /data-testid="nav-admin"/);
  assert.match(html, /fixed bottom-4 left-1\/2/);

  assert.match(html, /pb-28/);
  assert.match(html, /data-testid="folder-form"/);
  assert.match(html, /Formulir Pemesanan/);
  assert.match(html, /data-testid="folder-harga"/);
  assert.match(html, /Daftar Harga/);
  assert.match(html, /href="\/harga"/);

  assert.match(html, /data-testid="chat-messages"/);
  assert.match(html, /overflow-y-auto/);
  assert.match(html, /overscroll-contain/);
  assert.match(html, /data-testid="chat-input"/);
  assert.match(html, /data-testid="chat-send"/);
  assert.match(html, /Harga kiloan\?/);
  assert.match(html, /Same day\?/);
  assert.match(html, /Gratis jemput\?/);
  assert.match(html, /Chat Admin via WhatsApp/);
});

test('OrderForm menyediakan catatan opsional (0/500), memetakan seluruh 17 layanan katalog, dan OrderConfirmation memiliki 1 tombol kembali', () => {
  const formHtml = renderToStaticMarkup(createElement(OrderForm, { onClose: () => {} }));
  assert.match(formHtml, /data-testid="input-customer-name"/);
  assert.match(formHtml, /data-testid="input-phone"/);
  assert.match(formHtml, /data-testid="input-address"/);
  assert.match(formHtml, /data-testid="tab-kiloan"/);
  assert.match(formHtml, /data-testid="tab-satuan"/);
  assert.match(formHtml, /Catatan \(Opsional\)/i);
  assert.match(formHtml, /data-testid="input-notes"/);
  assert.match(formHtml, /0\/500/);
  assert.match(formHtml, /data-testid="btn-submit-order"/);

  const cuciLipatHtml = renderToStaticMarkup(
    createElement(OrderForm, {
      preset: { category: 'kiloan', kiloanType: 'cuci-lipat' },
    }),
  );
  assert.match(cuciLipatHtml, /data-testid="btn-tanya-admin-wa"/);
  assert.match(cuciLipatHtml, /https:\/\/wa\.me\//);

  const mappedServices = new Set();
  for (const kiloan of serviceCatalogUi.KILOAN_TYPES) {
    if (kiloan.viaAdmin) mappedServices.add(kiloan.serviceName);
    for (const tier of kiloan.tiers ?? []) mappedServices.add(tier.serviceName);
  }
  for (const satuan of serviceCatalogUi.SATUAN_ITEMS) {
    for (const tier of satuan.tiers) mappedServices.add(tier.serviceName);
  }
  assert.equal(mappedServices.size, catalog.SERVICES.length);
  for (const name of catalog.SERVICES) {
    assert.ok(mappedServices.has(name), `Layanan belum terpetakan: ${name}`);
  }

  const sameDayPreset = serviceCatalogUi.inferPresetFromChat('Cara pesan same day?', {
    intent: 'pemesanan',
    action: 'open_order_form',
  });
  assert.equal(sameDayPreset.kiloanTier, 'same-day');

  const confirmHtml = renderToStaticMarkup(
    createElement(OrderConfirmation, {
      order: {
        id: '2049abcd-1111-2222-3333-444444444444',
        customerName: 'Budi Santoso',
        address: 'Jl. H. M. Tohir No. 14',
        service: 'Cuci setrika kiloan same day',
        sameDay: true,
      },
      onReset: () => {},
    }),
  );
  assert.match(confirmHtml, /Pesanan terkirim/);
  assert.match(confirmHtml, /#CL-2049/);
  assert.match(confirmHtml, /Budi Santoso/);
  assert.match(confirmHtml, /Cuci Setrika Kiloan/);
  assert.match(confirmHtml, /Same Day/);
  assert.match(confirmHtml, /Jl\. H\. M\. Tohir No\. 14/);
  assert.match(confirmHtml, /data-testid="btn-new-order"/);
  assert.equal((confirmHtml.match(/<button/g) ?? []).length, 1);
});

test('rute /harga dan /layanan menampilkan akordeon Figma Kiloan & Satuan lengkap dengan tab durasi, Tanya Admin WA, dan Pesan', () => {
  for (const route of ['/harga', '/layanan']) {
    const collapsedHtml = renderRoute(route);
    assert.match(collapsedHtml, /Layanan &amp; Harga/);
    assert.match(collapsedHtml, /data-testid="harga-folder-kiloan"/);
    assert.match(collapsedHtml, /data-testid="harga-folder-satuan"/);
    assert.match(collapsedHtml, /Ketuk untuk melihat daftar harga/);
    assert.doesNotMatch(collapsedHtml, /bg-slate-50/);
  }

  const kiloanHtml = renderToStaticMarkup(
    createElement(
      MemoryRouter,
      { initialEntries: ['/harga'] },
      createElement(ServicesPage, { initialCategory: 'kiloan' }),
    ),
  );
  assert.match(kiloanHtml, /data-testid="harga-kiloan-panel"/);
  assert.match(kiloanHtml, /Cuci Setrika Kiloan/);
  assert.match(kiloanHtml, /Rp6\.000/);
  assert.match(kiloanHtml, /\/kg/);
  assert.match(kiloanHtml, /data-testid="harga-tier-cuci-setrika-same-day"/);
  assert.match(kiloanHtml, /data-testid="harga-pesan-cuci-setrika"/);
  assert.match(kiloanHtml, /Cuci Lipat/);
  assert.match(kiloanHtml, /Setrika Saja/);
  assert.match(kiloanHtml, /data-testid="harga-wa-cuci-lipat"/);
  assert.match(kiloanHtml, /data-testid="harga-wa-setrika-saja"/);
  assert.match(kiloanHtml, /Tanya Admin/);

  const satuanHtml = renderToStaticMarkup(
    createElement(
      MemoryRouter,
      { initialEntries: ['/harga'] },
      createElement(ServicesPage, { initialCategory: 'satuan' }),
    ),
  );
  assert.match(satuanHtml, /data-testid="harga-satuan-panel"/);
  assert.match(satuanHtml, /11 layanan satuan/);
  assert.match(satuanHtml, /Kemeja/);
  assert.match(satuanHtml, /Jaket \/ Hoodie \/ Sweater/);
  assert.match(satuanHtml, /Baju Satuan/);
  assert.match(satuanHtml, /Celana Bahan \/ Jeans/);
  assert.match(satuanHtml, /Jas \/ Almamater/);
  assert.match(satuanHtml, /Paket Baju Profesi/);
  assert.match(satuanHtml, /Rp13\.000/);
  assert.match(satuanHtml, /\/set/);
  assert.match(satuanHtml, /Jas Tebal \/ Jas Pengantin/);
  assert.match(satuanHtml, /Rp20\.000/);
});

test('rute /admin/login menampilkan UI dark-glass Figma lengkap beserta rose-glass error banner (salah login & rate limit)', () => {
  const loginHtml = renderRoute('/admin/login');
  assert.match(loginHtml, /Login Admin/);
  assert.match(loginHtml, /name="username"/);
  assert.match(loginHtml, /name="password"/);
  assert.match(loginHtml, />Masuk</);
  assert.doesNotMatch(loginHtml, /bg-slate-50/);

  const errorAndLoadingHtml = renderToStaticMarkup(
    createElement(AdminLoginView, {
      username: 'admin',
      password: '123',
      error: 'Username atau password salah. Silakan coba lagi.',
      loading: true,
      onUsernameChange: () => {},
      onPasswordChange: () => {},
      onSubmit: () => {},
    }),
  );
  assert.match(errorAndLoadingHtml, /Username atau password salah\. Silakan coba lagi\./);
  assert.match(errorAndLoadingHtml, /role="alert"/);
  assert.match(errorAndLoadingHtml, /bg-\[#fca5a51a\]/);
  assert.match(errorAndLoadingHtml, />Memproses\.\.\.</);

  const rateLimitHtml = renderToStaticMarkup(
    createElement(AdminLoginView, {
      username: 'admin',
      password: '',
      error: 'Terlalu banyak percobaan masuk. Silakan tunggu 5 menit sebelum mencoba lagi.',
      loading: false,
      onUsernameChange: () => {},
      onPasswordChange: () => {},
      onSubmit: () => {},
    }),
  );
  assert.match(rateLimitHtml, /Terlalu banyak percobaan masuk/);
  assert.match(rateLimitHtml, /data-testid="admin-login-error"/);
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

test('rute /admin melindungi dashboard jika belum login dan menampilkan tombol Keluar & Dashboard Pesanan setelah ada token', () => {
  const unauthenticatedHtml = renderRoute('/admin');
  assert.doesNotMatch(unauthenticatedHtml, /Dashboard Pesanan/);
  assert.doesNotMatch(unauthenticatedHtml, /data-testid="admin-btn-logout"/);

  auth.setAdminToken('jwt-admin-aktif');
  const authenticatedHtml = renderRoute('/admin');
  assert.match(authenticatedHtml, /Dashboard Pesanan/);
  assert.match(authenticatedHtml, /data-testid="admin-btn-logout"/);
  assert.match(authenticatedHtml, /data-testid="admin-btn-refresh"/);
  assert.match(authenticatedHtml, /data-testid="admin-btn-undo"/);
  assert.match(authenticatedHtml, /Memuat pesanan\.\.\./);
});

test('AdminDashboardView menampilkan filter status, catatan opsional, dropdown Ubah status beropsi gelap, Kirim WA, dan Undo toast', () => {
  const emptyHtml = renderToStaticMarkup(
    createElement(AdminDashboardView, {
      orders: [],
      loading: false,
      savingId: null,
      notice: null,
    }),
  );
  assert.match(emptyHtml, /Belum ada pesanan\./);

  const sampleOrder = {
    id: '2049abcd-1111-2222-3333-444444444444',
    customerName: 'Rina Putri',
    phone: '081298765432',
    address: 'Jl. Sudirman No. 45, Bandung',
    service: 'Cuci setrika kiloan same day',
    notes: 'Pagar warna hijau',
    sameDay: true,
    status: 'diproses',
    createdAt: '2026-12-04T02:15:00.000Z',
  };

  const waUrl = buildCustomerWhatsappUrl(sampleOrder);
  assert.match(waUrl, /^https:\/\/wa\.me\/6281298765432\?text=/);

  const populatedHtml = renderToStaticMarkup(
    createElement(AdminDashboardView, {
      orders: [sampleOrder],
      loading: false,
      savingId: null,
      notice: null,
      lastUndo: {
        orderId: sampleOrder.id,
        customerName: sampleOrder.customerName,
        fromStatus: 'dijemput',
        toStatus: 'diproses',
      },
    }),
  );

  assert.match(populatedHtml, /#CL-2049/);
  assert.match(populatedHtml, /Rina Putri/);
  assert.match(populatedHtml, /081298765432/);
  assert.match(populatedHtml, /Jl\. Sudirman No\. 45, Bandung/);
  assert.match(populatedHtml, /Cuci Setrika Kiloan/);
  assert.match(populatedHtml, /Same Day/);
  assert.match(populatedHtml, /Catatan:/);
  assert.match(populatedHtml, /Pagar warna hijau/);
  assert.match(populatedHtml, /09[.:]15 WIB/);
  assert.match(populatedHtml, /data-testid="admin-status-tabs"/);
  assert.match(populatedHtml, /<option value="dijemput" class="bg-\[#151c23\] text-\[#f5f7fa\]"/);
  assert.match(
    populatedHtml,
    /<option value="diproses"[^>]*selected=""/,
  );
  assert.match(populatedHtml, /<option value="selesai" class="bg-\[#151c23\] text-\[#f5f7fa\]"/);
  assert.match(populatedHtml, /Kirim WA/);
  assert.match(populatedHtml, /data-testid="admin-undo-toast"/);
  assert.match(populatedHtml, /Rina Putri dipindahkan ke Diproses/);
  assert.match(populatedHtml, /data-testid="toast-btn-undo"/);
});

test('dashboard: filter status menyaring daftar dan menampilkan jumlah per status', () => {
  const orders = [
    {
      id: '1',
      customerName: 'Budi',
      phone: '0811',
      service: 'Cuci lipat',
      address: 'A',
      status: 'dijemput',
      sameDay: false,
      notes: '',
      createdAt: '2026-12-07T01:00:00Z',
    },
    {
      id: '2',
      customerName: 'Sari',
      phone: '0812',
      service: 'Cuci lipat',
      address: 'B',
      status: 'selesai',
      sameDay: false,
      notes: '',
      createdAt: '2026-12-07T02:00:00Z',
    },
  ];

  const html = renderToStaticMarkup(
    createElement(AdminDashboardView, {
      orders,
      loading: false,
      savingId: null,
      notice: null,
      filter: 'selesai',
    }),
  );
  assert.match(html, /<span>Menunggu<\/span><span>1<\/span>/);
  assert.match(html, /aria-pressed="true"[^>]*><span>Selesai<\/span><span>1<\/span>/);
  assert.match(html, /Sari/);
  assert.doesNotMatch(html, /Budi/);

  const none = renderToStaticMarkup(
    createElement(AdminDashboardView, {
      orders,
      loading: false,
      savingId: null,
      notice: null,
      filter: 'diproses',
    }),
  );
  assert.match(none, /Tidak ada pesanan dengan status diproses/);
});
