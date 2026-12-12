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

const base = {
  customerName: 'Budi',
  phone: '081200000000',
  address: 'Jalan Contoh 1',
  sameDay: false,
};

test('same day mengikuti jam WIB dan nonaktif pada hari Minggu', () => {
  assert.equal(isSameDayOpen(wib('07:59')), false);
  assert.equal(isSameDayOpen(wib('08:00')), true);
  assert.equal(isSameDayOpen(wib('13:00')), true);
  assert.equal(isSameDayOpen(wib('13:01')), false);

  assert.equal(isSundayWib(wib('10:00', '2026-12-06')), true);
  assert.equal(isSameDayOpen(wib('10:00', '2026-12-06')), false);
});

test('hari Minggu same day selalu tutup, hari lain mengikuti jam', () => {
  const at = (day, time) => new Date(`2026-12-${day}T${time}:00+07:00`);
  assert.equal(isSameDayOpen(at('06', '10:00')), false); // Minggu
  assert.equal(isSameDayOpen(at('05', '10:00')), true); // Sabtu
  assert.equal(isSameDayOpen(at('07', '10:00')), true); // Senin
  // Zona waktu perangkat tidak berpengaruh: Minggu 00.30 WIB masih Sabtu 17.30 UTC.
  assert.equal(isSameDayOpen(new Date('2026-12-05T17:30:00Z')), false);

  const sameDay = { ...base, service: 'Cuci setrika kiloan same day' };
  assert.deepEqual(Object.keys(validateOrder(sameDay, at('06', '10:00'))), ['service']);
  assert.deepEqual(validateOrder({ ...base, service: 'Kemeja 3 hari' }, at('06', '10:00')), {});
});

test('catatan dirapikan sebelum dikirim', () => {
  const payload = toOrderPayload({ ...base, service: 'Kemeja 3 hari', notes: '   ' });
  assert.equal(payload.notes, '');
  assert.equal(
    toOrderPayload({ ...base, service: 'Kemeja 3 hari', notes: '  Pagar hitam  ' }).notes,
    'Pagar hitam',
  );
  assert.equal(toOrderPayload({ ...base, service: 'Kemeja 3 hari' }).notes, '');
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
    service: 'Cuci setrika kiloan same day',
    notes: 'Jemput depan gerbang hitam',
  };
  assert.deepEqual(validateOrder(order, wib('10:00')), {});

  const tooLongNotes = validateOrder(
    { ...order, notes: 'x'.repeat(501) },
    wib('10:00'),
  );
  assert.deepEqual(Object.keys(tooLongNotes), ['notes']);
});

test('layanan same day otomatis menandai pesanan sebagai same day dan merapikan payload', () => {
  assert.equal(isSameDayService('Cuci setrika kiloan same day'), true);
  assert.equal(isSameDayService('Cuci setrika kiloan 1 hari'), false);
  assert.equal(
    toOrderPayload({ ...base, service: 'Cuci setrika kiloan same day' }).sameDay,
    true,
  );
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
  const byService = validateOrder(
    { ...base, service: 'Cuci setrika kiloan same day' },
    wib('14:00'),
  );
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
  assert.deepEqual(
    serverFieldErrors(closed, { service: 'Cuci setrika kiloan same day' }),
    { service: 'Tutup.' },
  );
  assert.deepEqual(serverFieldErrors(new Error('Tidak bisa terhubung.')), {});
});
