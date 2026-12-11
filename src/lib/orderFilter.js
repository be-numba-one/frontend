import { STATUSES } from './orderRules.js';

export const ALL = 'semua';

// Batas tampilan dari API (backend mengembalikan paling banyak 100 pesanan terbaru).
export const ORDER_LIST_LIMIT = 100;

export function filterOrders(orders, filter) {
  return filter === ALL || !STATUSES.includes(filter) ? orders : orders.filter((order) => order.status === filter);
}

export function countByStatus(orders) {
  const counts = { [ALL]: orders.length };
  for (const status of STATUSES) counts[status] = 0;
  for (const order of orders) if (order.status in counts) counts[order.status] += 1;
  return counts;
}
