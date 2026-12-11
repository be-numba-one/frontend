// Nilai dan validasi di file ini mengikuti kontrak API backend Cinta Laundry.
import { SERVICE_GROUPS } from './catalog.js';

export const STATUSES = ['dijemput', 'diproses', 'selesai'];

const OPEN_MINUTE = 8 * 60;
const CUTOFF_MINUTE = 13 * 60; // Pukul 13.00 WIB tepat masih diterima.

function getWibParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Jakarta',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);

  const get = (type) => parts.find((part) => part.type === type)?.value;
  return {
    weekday: get('weekday'),
    hour: Number(get('hour')),
    minute: Number(get('minute')),
  };
}

export function isSundayWib(date = new Date()) {
  return getWibParts(date).weekday === 'Sun';
}

// Dihitung dalam WIB (Senin–Sabtu pukul 08.00–13.00 WIB), apa pun zona waktu perangkatnya. Hari Minggu libur.
export function isSameDayOpen(date = new Date()) {
  const { weekday, hour, minute } = getWibParts(date);
  if (weekday === 'Sun') return false;
  const totalMinutes = hour * 60 + minute;
  return totalMinutes >= OPEN_MINUTE && totalMinutes <= CUTOFF_MINUTE;
}

export const SAME_DAY_CLOSED_MESSAGE =
  'Same day hanya diterima Senin sampai Sabtu, pukul 08.00 sampai 13.00 WIB.';
export const SAME_DAY_SUNDAY_MESSAGE =
  'Layanan Same Day nonaktif pada hari Minggu (hanya Senin–Sabtu pukul 08.00 sampai 13.00 WIB).';

export function getSameDayClosedMessage(date = new Date()) {
  return isSundayWib(date) ? SAME_DAY_SUNDAY_MESSAGE : SAME_DAY_CLOSED_MESSAGE;
}

const SAME_DAY_SERVICES = new Set(
  SERVICE_GROUPS.flatMap((group) => group.items)
    .filter((item) => item.sameDay)
    .map((item) => item.name),
);

// Sama dengan aturan backend: penanda same day berasal dari katalog layanan.
export function isSameDayService(service = '') {
  return SAME_DAY_SERVICES.has(service);
}

export function toOrderPayload(form) {
  return {
    ...form,
    customerName: typeof form.customerName === 'string' ? form.customerName.trim() : '',
    phone: typeof form.phone === 'string' ? form.phone.trim() : '',
    address: typeof form.address === 'string' ? form.address.trim() : '',
    service: typeof form.service === 'string' ? form.service : '',
    notes: (form.notes ?? '').trim(),
    sameDay: Boolean(form.sameDay) || isSameDayService(form.service),
  };
}

// Error dari server ditaruh di kolom yang sesuai.
export function serverFieldErrors(error, order) {
  if (error?.fields) return error.fields;
  if (error?.code === 'SAME_DAY_CLOSED') {
    return { [isSameDayService(order?.service) ? 'service' : 'sameDay']: error.message };
  }
  return {};
}

export function validateOrder(order, now = new Date()) {
  const errors = {};
  const customerName = (order.customerName ?? '').trim();
  const phone = (order.phone ?? '').trim();
  const address = (order.address ?? '').trim();
  const notes = typeof order.notes === 'string' ? order.notes.trim() : '';

  if (!customerName) errors.customerName = 'Nama wajib diisi.';
  else if (customerName.length > 100) errors.customerName = 'Nama maksimal 100 karakter.';

  if (!/^(\+62|0)8\d{7,11}$/.test(phone)) {
    errors.phone = 'Isi nomor HP yang valid, contoh 08xxxxxxxxxx.';
  }

  if (!address) errors.address = 'Alamat jemput wajib diisi.';
  else if (address.length > 500) errors.address = 'Alamat jemput maksimal 500 karakter.';

  if (!order.service) errors.service = 'Pilih layanan.';

  if (!isSameDayOpen(now)) {
    const closedMessage = getSameDayClosedMessage(now);
    if (isSameDayService(order.service)) {
      errors.service = `${closedMessage} Pilih layanan lain.`;
    } else if (order.sameDay) {
      errors.sameDay = `${closedMessage} Hapus centang untuk melanjutkan.`;
    }
  }

  if (notes.length > 500) {
    errors.notes = 'Catatan maksimal 500 karakter.';
  }

  return errors;
}
