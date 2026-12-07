import assert from 'node:assert/strict';
import { test } from 'node:test';

import { ALL, countByStatus, filterOrders } from '../src/lib/orderFilter.js';

const orders = [
  { id: '1', status: 'dijemput' },
  { id: '2', status: 'diproses' },
  { id: '3', status: 'dijemput' },
  { id: '4', status: 'selesai' },
];

test('filterOrders: semua mengembalikan semuanya, status memilih yang cocok', () => {
  assert.equal(filterOrders(orders, ALL).length, 4);
  assert.deepEqual(filterOrders(orders, 'dijemput').map((o) => o.id), ['1', '3']);
  assert.deepEqual(filterOrders(orders, 'selesai').map((o) => o.id), ['4']);
});

test('filterOrders: nilai asing tidak menyembunyikan pesanan', () => {
  assert.equal(filterOrders(orders, 'bukan-status').length, 4);
  assert.equal(filterOrders([], 'dijemput').length, 0);
});

test('countByStatus: jumlah per status dan total, status tak dikenal hanya masuk total', () => {
  assert.deepEqual(countByStatus(orders), { semua: 4, dijemput: 2, diproses: 1, selesai: 1 });
  assert.deepEqual(countByStatus([{ status: 'aneh' }]), { semua: 1, dijemput: 0, diproses: 0, selesai: 0 });
  assert.deepEqual(countByStatus([]), { semua: 0, dijemput: 0, diproses: 0, selesai: 0 });
});
