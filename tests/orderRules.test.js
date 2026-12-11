import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  isSameDayOpen,
  isSameDayService,
  isSundayWib,
  serverFieldErrors,
  toOrderPayload,
  validateOrder,
} from '../src/lib/orderRules.js';

// WIB = UTC+7 (2026-12-04 = Jumat, 2026-12-06 = Minggu).
const wib = (time, day = '2026-12-04') => new Date(`${day}T${time}:00+07:00`);

test('same day mengikuti jam WIB dan nonaktif pada hari Minggu', () => {
  assert.equal(isSameDayOpen(wib('07:59')), false);
  assert.equal(isSameDayOpen(wib('08:00')), true);
  assert.equal(isSameDayOpen(wib('13:00')), true);
  assert.equal(isSameDayOpen(wib('13:01')), false);

  assert.equal(isSundayWib(wib('10:00', '2026-12-06')), true);
  assert.equal(isSameDayOpen(wib('10:00', '2026-12-06')), false);
});

test('form kosong menghasilkan empat error', () => {
  const errors = validateOrder({ customerName: '', phone: '', address: '', service: '' });
  assert.deepEqual(Object.keys(errors), ['customerName', 'phone', 'address', 'service']);
});

test('pesanan lengkap lolos validasi beserta catatan maksimal 500 karakter', () => {
  const order = {
    customerName: 'Budi',
    phone: '081200000000',
    address: 'Jalan Contoh 1',
    service: 'Same day kiloan',
    notes: 'Jemput depan gerbang hitam',
  };
  assert.deepEqual(validateOrder(order, wib('10:00')), {});

  const tooLongNotes = validateOrder(
    { ...order, notes: 'x'.repeat(501) },
    wib('10:00'),
  );
  assert.deepEqual(Object.keys(tooLongNotes), ['notes']);
});

const base = {
  customerName: 'Budi',
  phone: '081200000000',
  address: 'Jalan Contoh 1',
  sameDay: false,
};

test('layanan same day otomatis menandai pesanan sebagai same day dan merapikan payload', () => {
  assert.equal(isSameDayService('Same day kiloan'), true);
  assert.equal(isSameDayService('Cuci setrika kiloan 1 hari'), false);
  assert.equal(toOrderPayload({ ...base, service: 'Same day kiloan' }).sameDay, true);
  assert.equal(toOrderPayload({ ...base, service: 'Kemeja 3 hari' }).sameDay, false);

  const trimmed = toOrderPayload({
    customerName: '  Budi  ',
    phone: ' 081200000000 ',
    address: ' Jl. Melati 12 ',
    service: 'Kemeja 3 hari',
    notes: '  Pisahkan baju putih  ',
  });
  assert.equal(trimmed.address, 'Jl. Melati 12');
  assert.equal(trimmed.notes, 'Pisahkan baju putih');
});

test('di luar jam operasional atau hari Minggu, error menempel pada kolom penyebabnya', () => {
  const byService = validateOrder({ ...base, service: 'Same day kiloan' }, wib('14:00'));
  assert.deepEqual(Object.keys(byService), ['service']);

  const onSunday = validateOrder(
    { ...base, service: 'Cuci setrika kiloan same day' },
    wib('10:00', '2026-12-06'),
  );
  assert.deepEqual(Object.keys(onSunday), ['service']);
  assert.match(onSunday.service, /Minggu/);

  const byCheckbox = validateOrder(
    { ...base, service: 'Kemeja 3 hari', sameDay: true },
    wib('14:00'),
  );
  assert.deepEqual(Object.keys(byCheckbox), ['sameDay']);

  assert.deepEqual(validateOrder({ ...base, service: 'Kemeja 3 hari' }, wib('14:00')), {});
});

test('error dari server dipetakan ke kolom', () => {
  assert.deepEqual(serverFieldErrors({ fields: { phone: 'Nomor HP tidak valid.' } }), {
    phone: 'Nomor HP tidak valid.',
  });
  const closed = { code: 'SAME_DAY_CLOSED', message: 'Tutup.' };
  assert.deepEqual(serverFieldErrors(closed, { service: 'Kemeja 3 hari' }), {
    sameDay: 'Tutup.',
  });
  assert.deepEqual(serverFieldErrors(closed, { service: 'Same day kiloan' }), {
    service: 'Tutup.',
  });
  assert.deepEqual(serverFieldErrors(new Error('Tidak bisa terhubung.')), {});
});
