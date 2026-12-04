import axios from 'axios';

export function createHttpApi(baseURL) {
  const client = axios.create({ baseURL, timeout: 15000 });

  async function request(config) {
    try {
      const response = await client(config);
      return response.data.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.error?.message ?? 'Tidak bisa terhubung ke server. Coba lagi.',
      );
    }
  }

  return {
    createOrder: (data) => request({ method: 'post', url: '/api/v1/orders', data }),
    listOrders: () => request({ url: '/api/v1/orders' }),
    updateOrderStatus: (id, status) =>
      request({ method: 'patch', url: `/api/v1/orders/${encodeURIComponent(id)}/status`, data: { status } }),
    sendChat: (message) => request({ method: 'post', url: '/api/v1/chat', data: { message } }),
  };
}
