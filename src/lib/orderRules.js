// Nilai di file ini masih sementara, menunggu kesepakatan tim (lihat kontrak API).

// Contoh saja. Acuan resmi: knowledge_base/kb.json di repository data-science.
export const SERVICES = [
  'Cuci setrika kiloan 3 hari',
  'Cuci setrika kiloan 2 hari',
  'Cuci setrika kiloan 1 hari',
  'Same day kiloan',
  'Kemeja 3 hari',
];

export const STATUSES = ['dijemput', 'diproses', 'selesai'];

const OPEN_MINUTE = 8 * 60;
const CUTOFF_MINUTE = 13 * 60; // Asumsi: pukul 13.00 tepat masih diterima.

// Dihitung dalam WIB, apa pun zona waktu perangkatnya.
export function isSameDayOpen(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Jakarta',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const get = (type) => Number(parts.find((part) => part.type === type).value);
  const minute = get('hour') * 60 + get('minute');

  return minute >= OPEN_MINUTE && minute <= CUTOFF_MINUTE;
}

export function validateOrder(order) {
  const errors = {};
  if (!order.customerName.trim()) errors.customerName = 'Nama wajib diisi.';
  if (!/^(\+62|0)8\d{7,11}$/.test(order.phone.trim())) {
    errors.phone = 'Isi nomor HP yang valid, contoh 08xxxxxxxxxx.';
  }
  if (!order.address.trim()) errors.address = 'Alamat jemput wajib diisi.';
  if (!order.service) errors.service = 'Pilih layanan.';
  return errors;
}
