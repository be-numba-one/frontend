import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';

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

// Penjaga agar daftar layanan frontend sama dengan backend (src/orders/services.js).
// Backend dicari di folder sebelah (../backend) atau lewat BACKEND_SERVICES_PATH.
// Dilewati jika repo backend tidak ditemukan.
const backendPath = new URL(
  process.env.BACKEND_SERVICES_PATH
    ? pathToFileURL(process.env.BACKEND_SERVICES_PATH)
    : '../../backend/src/orders/services.js',
  import.meta.url,
);

test(
  'daftar layanan sama dengan backend',
  { skip: existsSync(backendPath) ? false : 'repo backend tidak ditemukan' },
  async () => {
    const { SERVICES: backendServices } = await import(backendPath.href);
    const sortByName = (list) => [...list].sort((a, b) => a.name.localeCompare(b.name));
    assert.deepEqual(
      sortByName(backendServices.map((item) => ({ name: item.name, sameDay: item.sameDay === true }))),
      sortByName(items.map((item) => ({ name: item.name, sameDay: item.sameDay === true }))),
      'Daftar layanan frontend (src/lib/catalog.js) berbeda dari backend (src/orders/services.js).',
    );
  },
);
