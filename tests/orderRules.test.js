import assert from 'node:assert/strict';
import { test } from 'node:test';

import { isSameDayOpen, validateOrder } from '../src/lib/orderRules.js';

// WIB = UTC+7.
const wib = (time) => new Date(`2026-12-04T${time}:00+07:00`);

test('same day mengikuti jam WIB', () => {
  assert.equal(isSameDayOpen(wib('07:59')), false);
  assert.equal(isSameDayOpen(wib('08:00')), true);
  assert.equal(isSameDayOpen(wib('13:00')), true);
  assert.equal(isSameDayOpen(wib('13:01')), false);
});

test('form kosong menghasilkan empat error', () => {
  const errors = validateOrder({ customerName: '', phone: '', address: '', service: '' });
  assert.deepEqual(Object.keys(errors), ['customerName', 'phone', 'address', 'service']);
});

test('pesanan lengkap lolos validasi', () => {
  const order = { customerName: 'Budi', phone: '081200000000', address: 'Jalan Contoh 1', service: 'Same day kiloan' };
  assert.deepEqual(validateOrder(order), {});
});
