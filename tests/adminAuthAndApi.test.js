import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { AxiosError } from 'axios';

import { createHttpApi } from '../src/api/http.js';
import {
  ADMIN_TOKEN_KEY,
  applyOrderStatusUpdate,
  clearAdminToken,
  formatOrderTime,
  getAdminToken,
  isAdminLoggedIn,
  logoutAdmin,
  registerUnauthorizedHandler,
  setAdminToken,
  submitAdminLogin,
  subscribeAdminAuth,
  validateLoginInput,
} from '../src/lib/auth.js';

function createMockStorage() {
  const store = new Map();
  return {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => store.set(key, String(value)),
    removeItem: (key) => store.delete(key),
    clear: () => store.clear(),
  };
}

const mockStorage = createMockStorage();
Object.defineProperty(globalThis, 'localStorage', {
  value: mockStorage,
  configurable: true,
});

beforeEach(() => {
  mockStorage.clear();
  clearAdminToken();
});

test('manajemen token menyimpan, membaca, mengecek login, dan menghapus JWT di localStorage', () => {
  let changeCount = 0;
  const unsubscribe = subscribeAdminAuth(() => {
    changeCount += 1;
  });

  assert.equal(getAdminToken(), null);
  assert.equal(isAdminLoggedIn(), false);

  setAdminToken('  jwt-token-admin-123  ');
  assert.equal(getAdminToken(), 'jwt-token-admin-123');
  assert.equal(mockStorage.getItem(ADMIN_TOKEN_KEY), 'jwt-token-admin-123');
  assert.equal(isAdminLoggedIn(), true);
  assert.equal(changeCount, 1);

  clearAdminToken();
  assert.equal(getAdminToken(), null);
  assert.equal(mockStorage.getItem(ADMIN_TOKEN_KEY), null);
  assert.equal(isAdminLoggedIn(), false);
  assert.equal(changeCount, 2);

  unsubscribe();
});

test('validateLoginInput menolak input kosong dan formatOrderTime memformat ke WIB', () => {
  assert.deepEqual(validateLoginInput({ username: '', password: '' }), {
    error: 'Username dan password wajib diisi.',
  });
  assert.deepEqual(validateLoginInput({ username: '  admin ', password: 'rahasia' }), {
    value: { username: 'admin', password: 'rahasia' },
  });

  assert.equal(formatOrderTime(''), '-');
  assert.equal(formatOrderTime('bukan-tanggal'), '-');
  assert.match(formatOrderTime('2026-12-04T05:30:00.000Z'), /12[.:]30 WIB$/);
});

test('submitAdminLogin menyimpan token dan mengarahkan ke /admin saat berhasil', async () => {
  const navigated = [];
  const apiClient = {
    login: async (credentials) => {
      assert.deepEqual(credentials, { username: 'admin', password: 'Rahasia123!' });
      return { token: 'jwt-berhasil-login' };
    },
  };

  const outcome = await submitAdminLogin({
    username: ' admin ',
    password: 'Rahasia123!',
    apiClient,
    navigate: (path, options) => navigated.push({ path, options }),
  });

  assert.deepEqual(outcome, { ok: true, token: 'jwt-berhasil-login' });
  assert.equal(getAdminToken(), 'jwt-berhasil-login');
  assert.deepEqual(navigated, [{ path: '/admin', options: { replace: true } }]);
});

test('submitAdminLogin mengembalikan pesan error ramah saat gagal dan logoutAdmin menghapus sesi', async () => {
  const apiClient = {
    login: async () => {
      throw new Error('Username atau password salah.');
    },
  };

  const failed = await submitAdminLogin({
    username: 'admin',
    password: 'salah',
    apiClient,
  });
  assert.deepEqual(failed, { ok: false, error: 'Username atau password salah.' });
  assert.equal(isAdminLoggedIn(), false);

  setAdminToken('jwt-aktif');
  const navigated = [];
  logoutAdmin((path, options) => navigated.push({ path, options }));
  assert.equal(isAdminLoggedIn(), false);
  assert.deepEqual(navigated, [{ path: '/admin/login', options: { replace: true } }]);
});

test('applyOrderStatusUpdate memperbarui status satu pesanan secara real-time', () => {
  const initial = [
    { id: 'ord-1', customerName: 'Budi', status: 'dijemput' },
    { id: 'ord-2', customerName: 'Siti', status: 'dijemput' },
  ];
  const next = applyOrderStatusUpdate(initial, 'ord-1', { id: 'ord-1', status: 'diproses' });
  assert.equal(next[0].status, 'diproses');
  assert.equal(next[0].customerName, 'Budi');
  assert.equal(next[1].status, 'dijemput');
});

test('createHttpApi mengirim kredensial login, header Bearer, dan menangani respons 401 otomatis', async () => {
  const calls = [];
  let mode = 'ok';

  const adapter = async (config) => {
    calls.push({
      method: config.method,
      url: config.url,
      headers: config.headers,
      data: config.data ? JSON.parse(config.data) : undefined,
    });

    if (mode === 'invalid-login') {
      const response = {
        status: 401,
        statusText: 'Unauthorized',
        headers: {},
        config,
        data: {
          success: false,
          error: { code: 'INVALID_CREDENTIALS', message: 'Username atau password salah.' },
        },
      };
      throw new AxiosError('Request failed', 'ERR_BAD_REQUEST', config, null, response);
    }

    if (mode === 'expired-token') {
      const response = {
        status: 401,
        statusText: 'Unauthorized',
        headers: {},
        config,
        data: {
          success: false,
          error: { code: 'UNAUTHORIZED', message: 'Akses admin ditolak.' },
        },
      };
      throw new AxiosError('Request failed', 'ERR_BAD_REQUEST', config, null, response);
    }

    if (config.url === '/api/v1/auth/login') {
      return {
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
        data: { success: true, data: { token: 'jwt-server-24h' } },
      };
    }

    if (config.url === '/api/v1/orders' && config.method === 'get') {
      return {
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
        data: {
          success: true,
          data: [
            {
              id: '11111111-1111-1111-1111-111111111111',
              customerName: 'Andi',
              phone: '081234567890',
              address: 'Jl. Melati 10',
              service: 'Cuci setrika kiloan same day',
              sameDay: true,
              status: 'dijemput',
              createdAt: '2026-12-04T03:00:00.000Z',
            },
          ],
        },
      };
    }

    return {
      status: 200,
      statusText: 'OK',
      headers: {},
      config,
      data: {
        success: true,
        data: {
          id: '11111111-1111-1111-1111-111111111111',
          customerName: 'Andi',
          status: 'selesai',
        },
      },
    };
  };

  let redirectedCount = 0;
  const unregister = registerUnauthorizedHandler(() => {
    redirectedCount += 1;
  });

  try {
    const httpApi = createHttpApi('http://localhost:3000', { adapter });

    // 1. Login sukses membaca data.token
    const loginResult = await httpApi.login({ username: 'admin', password: 'secret' });
    assert.deepEqual(loginResult, { token: 'jwt-server-24h' });
    setAdminToken(loginResult.token);

    // 2. GET /api/v1/orders menyertakan Authorization: Bearer <token>
    const orders = await httpApi.listOrders();
    assert.equal(orders.length, 1);
    assert.equal(calls[1].headers.Authorization, 'Bearer jwt-server-24h');

    // 3. PATCH /api/v1/orders/:id/status menyertakan Authorization: Bearer <token>
    const updated = await httpApi.updateOrderStatus(
      '11111111-1111-1111-1111-111111111111',
      'selesai',
    );
    assert.equal(updated.status, 'selesai');
    assert.equal(calls[2].method, 'patch');
    assert.equal(
      calls[2].url,
      '/api/v1/orders/11111111-1111-1111-1111-111111111111/status',
    );
    assert.equal(calls[2].headers.Authorization, 'Bearer jwt-server-24h');
    assert.deepEqual(calls[2].data, { status: 'selesai' });

    // 4. Login gagal (401 INVALID_CREDENTIALS) melempar pesan ramah tanpa memicu redirect paksa
    mode = 'invalid-login';
    await assert.rejects(
      () => httpApi.login({ username: 'admin', password: 'salah' }),
      { message: 'Username atau password salah.' },
    );
    assert.equal(redirectedCount, 0);

    // 5. Endpoint admin 401 otomatis menghapus token lokal dan mengarahkan ke login admin
    setAdminToken('jwt-kedaluwarsa');
    mode = 'expired-token';
    await assert.rejects(() => httpApi.listOrders(), {
      message: 'Akses admin ditolak.',
    });
    assert.equal(getAdminToken(), null);
    assert.equal(redirectedCount, 1);

    setAdminToken('jwt-kedaluwarsa-2');
    await assert.rejects(
      () => httpApi.updateOrderStatus('11111111-1111-1111-1111-111111111111', 'diproses'),
      { message: 'Akses admin ditolak.' },
    );
    assert.equal(getAdminToken(), null);
    assert.equal(redirectedCount, 2);
  } finally {
    unregister();
  }
});

test('warmUp memanggil /health tanpa melempar galat, bahkan saat server tidak terjangkau', async () => {
  const calls = [];
  const okAdapter = async (config) => {
    calls.push(config.url);
    return { status: 200, statusText: 'OK', headers: {}, config, data: { success: true } };
  };
  assert.equal(await createHttpApi('http://localhost:3000', { adapter: okAdapter }).warmUp(), undefined);
  assert.deepEqual(calls, ['/health']);

  const failAdapter = async () => {
    throw new Error('jaringan putus');
  };
  assert.equal(await createHttpApi('http://localhost:3000', { adapter: failAdapter }).warmUp(), undefined);
});

test('batas waktu permintaan cukup panjang untuk server gratis yang baru bangun', async () => {
  let timeout;
  const adapter = async (config) => {
    timeout = config.timeout;
    return { status: 200, statusText: 'OK', headers: {}, config, data: { success: true, data: [] } };
  };
  await createHttpApi('http://localhost:3000', { adapter }).createOrder({});
  assert.equal(timeout, 60000);
});
