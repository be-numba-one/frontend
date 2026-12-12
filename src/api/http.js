import axios from 'axios';

import {
  clearAdminToken,
  getAdminToken,
  handleUnauthorizedRedirect,
} from '../lib/auth.js';

export function createHttpApi(baseURL, options = {}) {
  const {
    adapter,
    // 60 detik: batas longgar. Chat yang AI-nya tidak terjangkau menunggu batas AI backend (15 detik) sebelum jatuh ke jawaban tiruan.
    client = axios.create({ baseURL, timeout: 60000, adapter }),
    getToken = getAdminToken,
    clearToken = clearAdminToken,
    onUnauthorized = handleUnauthorizedRedirect,
  } = options;

  async function request(config, { auth = false } = {}) {
    const headers = { ...config.headers };
    if (auth) {
      const token = getToken();
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
    }

    try {
      const response = await client({ ...config, headers });
      return response.data.data;
    } catch (error) {
      const status = error.response?.status;
      if (status === 401) {
        clearToken();
        if (auth) {
          onUnauthorized();
        }
      }

      const fallbackMessage =
        status === 429
          ? 'Terlalu banyak percobaan masuk. Silakan tunggu 15 menit sebelum mencoba lagi.'
          : 'Tidak bisa terhubung ke server. Coba lagi.';
      const failure = new Error(
        error.response?.data?.error?.message ?? fallbackMessage,
      );
      failure.status = status;
      failure.code = error.response?.data?.error?.code;
      failure.fields = error.response?.data?.error?.fields;
      throw failure;
    }
  }

  return {
    // Membangunkan server yang tidur selagi pelanggan mengisi form. Gagal tidak masalah.
    warmUp: () => client.get('/health').then(() => undefined, () => undefined),
    login: async ({ username, password }) => {
      const data = await request({
        method: 'post',
        url: '/api/v1/auth/login',
        data: { username, password },
      });
      if (typeof data?.token !== 'string' || !data.token.trim()) {
        throw new Error('Respons login tidak memuat token yang valid.');
      }
      return { token: data.token };
    },
    createOrder: (data) => request({ method: 'post', url: '/api/v1/orders', data }),
    listOrders: () => request({ method: 'get', url: '/api/v1/orders' }, { auth: true }),
    updateOrderStatus: (id, status) =>
      request(
        {
          method: 'patch',
          url: `/api/v1/orders/${encodeURIComponent(id)}/status`,
          data: { status },
        },
        { auth: true },
      ),
    sendChat: (message) => request({ method: 'post', url: '/api/v1/chat', data: { message } }),
  };
}
