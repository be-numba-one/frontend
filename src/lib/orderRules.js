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

export const SAME_DAY_CLOSED_MESSAGE = 'Same day hanya diterima pukul 08.00 sampai 13.00 WIB.';

// Sama dengan aturan backend: layanan bernama "same day" selalu dihitung same day.
export function isSameDayService(service = '') {
  return /same\s*day/i.test(service);
}

export function toOrderPayload(form) {
  return { ...form, sameDay: Boolean(form.sameDay) || isSameDayService(form.service) };
}

// Error dari server ditaruh di kolom yang sesuai.
export function serverFieldErrors(error, order) {
  if (error?.fields) return error.fields;
  if (error?.code === 'SAME_DAY_CLOSED') {
    // Kotak centang terkunci untuk layanan same day, jadi errornya ditaruh di pilihan layanan.
    return { [isSameDayService(order?.service) ? 'service' : 'sameDay']: error.message };
  }
  return {};
}

export function validateOrder(order, now = new Date()) {
  const errors = {};
  if (!order.customerName.trim()) errors.customerName = 'Nama wajib diisi.';
  if (!/^(\+62|0)8\d{7,11}$/.test(order.phone.trim())) {
    errors.phone = 'Isi nomor HP yang valid, contoh 08xxxxxxxxxx.';
  }
  if (!order.address.trim()) errors.address = 'Alamat jemput wajib diisi.';
  if (!order.service) errors.service = 'Pilih layanan.';
  if (!isSameDayOpen(now)) {
    if (isSameDayService(order.service)) {
      errors.service = `${SAME_DAY_CLOSED_MESSAGE} Pilih layanan lain.`;
    } else if (order.sameDay) {
      errors.sameDay = `${SAME_DAY_CLOSED_MESSAGE} Hapus centang untuk melanjutkan.`;
    }
  }
  return errors;
}
