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
  assert.match(formHtml, /data-testid="estimasi-info"[^>]*>3 Hari<\/span>/);
  assert.doesNotMatch(formHtml, /hari kerja|Pilih kecepatan layanan/i);
  assert.match(formHtml, /Catatan \(Opsional\)/i);
  assert.match(formHtml, /data-testid="input-notes"/);
  assert.match(formHtml, /0\/500/);
  assert.match(formHtml, /data-testid="btn-submit-order"/);

  const satuanFormHtml = renderToStaticMarkup(
    createElement(OrderForm, {
      preset: { category: 'satuan', satuanKey: 'jas-tebal', satuanTier: '4-hari' },
    }),
  );
  assert.match(satuanFormHtml, /data-testid="estimasi-info"[^>]*>4 Hari<\/span>/);
  assert.doesNotMatch(satuanFormHtml, /hari kerja|Pilih kecepatan layanan|Estimasi tetap/i);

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
  assert.match(satuanHtml, /Estimasi 3 hari/);
  assert.match(satuanHtml, /Estimasi 4 hari/);
  assert.doesNotMatch(satuanHtml, />Formal<|>Seragam<|>Eksklusif<|penanganan khusus/i);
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
      error: 'Terlalu banyak percobaan masuk. Silakan tunggu 15 menit sebelum mencoba lagi.',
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

test('AdminDashboardView menampilkan kartu Kanban 1:1 Figma (tanpa dropdown/telepon/jam/potong teks), tombol status, Undo toast, dan Modal Detail Pesanan', () => {
  const emptyHtml = renderToStaticMarkup(
    createElement(AdminDashboardView, {
      orders: [],
      loading: false,
      savingId: null,
      notice: null,
    }),
  );
  assert.match(emptyHtml, /data-testid="admin-kanban-board"/);
  assert.match(emptyHtml, /Belum ada pesanan\./);
  assert.doesNotMatch(emptyHtml, /<select/);

  const waitingOrder = {
    id: '2049abcd-1111-2222-3333-444444444444',
    customerName: 'Budi Santoso',
    phone: '0857-1129-4430',
    address: 'Jl. H. M. Tohir No. 14, RT 03/RW 02, Kel. Pondok Cina, Kec. Beji, Depok 16424',
    service: 'Cuci setrika kiloan same day',
    notes: 'Tolong pisahkan kemeja putih dan jemput sebelum pukul 11.30 WIB.',
    sameDay: true,
    status: 'dijemput',
    createdAt: '2026-12-04T02:15:00.000Z',
  };

  const processingOrder = {
    id: '2048bcde-1111-2222-3333-444444444444',
    customerName: 'Rina Kusuma',
    phone: '081298765432',
    address: 'Jl. Melati No. 12, Kel. Sukamaju, Depok',
    service: 'Cuci setrika kiloan 1 hari',
    notes: 'Pagar warna hijau',
    sameDay: false,
    status: 'diproses',
    createdAt: '2026-12-04T02:15:00.000Z',
  };

  const completedOrder = {
    id: '2047efgh-1111-2222-3333-444444444444',
    customerName: 'Siti Aminah Rahmawati',
    phone: '081377778888',
    address: 'Jl. Kenanga Raya No. 8, Blok B2, Depok',
    service: 'Jas tebal/jas pengantin 4 hari',
    notes: '',
    sameDay: false,
    status: 'selesai',
    createdAt: '2026-12-04T01:00:00.000Z',
  };

  const waUrl = buildCustomerWhatsappUrl(processingOrder);
  assert.match(waUrl, /^https:\/\/wa\.me\/6281298765432\?text=/);

  const boardHtml = renderToStaticMarkup(
    createElement(AdminDashboardView, {
      orders: [waitingOrder, processingOrder, completedOrder],
      loading: false,
      savingId: null,
      notice: null,
      lastUndo: {
        orderId: processingOrder.id,
        customerName: processingOrder.customerName,
        fromStatus: 'dijemput',
        toStatus: 'diproses',
      },
    }),
  );

  // Aturan mutlak: tidak ada <select>, tidak ada nomor telepon/jam/catatan di preview card, dan tidak ada truncate/ellipsis
  assert.doesNotMatch(boardHtml, /<select/);
  assert.doesNotMatch(boardHtml, /0857-1129-4430/);
  assert.doesNotMatch(boardHtml, /081298765432/);
  assert.doesNotMatch(boardHtml, /09[.:]15 WIB/);
  assert.doesNotMatch(boardHtml, /Catatan:/);
  assert.doesNotMatch(boardHtml, /truncate|line-clamp|text-ellipsis/);

  // 5 info kartu preview + tombol per status sesuai Figma
  assert.match(boardHtml, /#CL-2049/);
  assert.match(boardHtml, /Budi Santoso/);
  assert.match(boardHtml, /Same Day/);
  assert.match(boardHtml, /Cuci Setrika Kiloan/);
  assert.match(
    boardHtml,
    /Jl\. H\. M\. Tohir No\. 14, RT 03\/RW 02, Kel\. Pondok Cina, Kec\. Beji, Depok 16424/,
  );
  assert.match(boardHtml, /Proses →/);
  assert.doesNotMatch(boardHtml, new RegExp(`btn-prev-status-${waitingOrder.id}`));
  assert.doesNotMatch(boardHtml, new RegExp(`btn-kirim-wa-${waitingOrder.id}`));

  assert.match(boardHtml, /#CL-2048/);
  assert.match(boardHtml, /Rina Kusuma/);
  assert.match(boardHtml, /1 Hari/);
  assert.match(boardHtml, new RegExp(`btn-prev-status-${processingOrder.id}`));
  assert.match(boardHtml, /Selesai →/);
  assert.doesNotMatch(boardHtml, new RegExp(`btn-kirim-wa-${processingOrder.id}`));

  assert.match(boardHtml, /#CL-2047/);
  assert.match(boardHtml, /Siti Aminah Rahmawati/);
  assert.match(boardHtml, /4 Hari/);
  assert.match(boardHtml, /Jas Tebal \/ Jas Pengantin/);
  assert.match(boardHtml, new RegExp(`btn-prev-status-${completedOrder.id}`));
  assert.match(boardHtml, new RegExp(`btn-kirim-wa-${completedOrder.id}`));
  assert.match(boardHtml, />Kirim WA</);

  // Filter tab mobile & Undo toast
  assert.match(boardHtml, /data-testid="admin-status-tabs"/);
  assert.match(boardHtml, /data-testid="admin-undo-toast"/);
  assert.match(boardHtml, /Rina Kusuma dipindahkan ke Diproses/);
  assert.match(boardHtml, /data-testid="toast-btn-undo"/);

  // Modal Detail Pesanan (saat kartu diklik)
  const modalHtml = renderToStaticMarkup(
    createElement(AdminDashboardView, {
      orders: [waitingOrder, completedOrder],
      loading: false,
      savingId: null,
      notice: null,
      initialSelectedOrderId: waitingOrder.id,
    }),
  );

  assert.match(modalHtml, /data-testid="admin-order-detail-modal"/);
  assert.match(modalHtml, /data-testid="btn-close-order-detail"/);
  assert.match(modalHtml, /0857-1129-4430/);
  assert.doesNotMatch(modalHtml, /09[.:]15 WIB/);
  assert.match(modalHtml, />Layanan</);
  assert.match(modalHtml, />Alamat Jemput</);
  assert.match(modalHtml, /data-testid="modal-order-notes"/);
  assert.match(modalHtml, /Catatan:/);
  assert.match(modalHtml, /Tolong pisahkan kemeja putih dan jemput sebelum pukul 11\.30 WIB\./);
  assert.match(modalHtml, /data-testid="modal-btn-kirim-wa"/);
  assert.match(modalHtml, /Kirim WA ke Pelanggan/);

  // Modal tanpa catatan tidak menampilkan baris Catatan:
  const modalNoNotesHtml = renderToStaticMarkup(
    createElement(AdminDashboardView, {
      orders: [completedOrder],
      loading: false,
      savingId: null,
      notice: null,
      initialSelectedOrderId: completedOrder.id,
    }),
  );
  assert.doesNotMatch(modalNoNotesHtml, /data-testid="modal-order-notes"/);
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
