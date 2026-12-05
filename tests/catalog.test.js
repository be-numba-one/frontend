import assert from 'node:assert/strict';
import { test } from 'node:test';

import { formatPrice, SERVICE_GROUPS, SERVICES } from '../src/lib/catalog.js';
import { isSameDayService } from '../src/lib/orderRules.js';

const items = SERVICE_GROUPS.flatMap((group) => group.items);

test('nama layanan unik dan muat di backend (maksimal 100 karakter)', () => {
  assert.equal(new Set(SERVICES).size, SERVICES.length);
  assert.ok(SERVICES.every((name) => name.length <= 100));
});

test('penanda same day di katalog cocok dengan aturan nama', () => {
  for (const item of items) {
    assert.equal(isSameDayService(item.name), Boolean(item.sameDay), item.name);
  }
});

test('harga yang belum dikonfirmasi tidak ditampilkan sebagai angka', () => {
  for (const name of ['Cuci lipat', 'Setrika saja']) {
    assert.equal(items.find((item) => item.name === name).price, null);
  }
  assert.equal(formatPrice(null, 'kg'), 'Tanya admin');
  assert.equal(formatPrice(12000, 'kg'), 'Rp12.000/kg');
});
