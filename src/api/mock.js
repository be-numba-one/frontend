// Tiruan backend, bentuk datanya mengikuti docs/api-contract.md di repository backend.
import {
  clearAdminToken,
  getAdminToken,
  handleUnauthorizedRedirect,
} from '../lib/auth.js';
import { BUSINESS } from '../lib/catalog.js';
import { getSameDayClosedMessage, isSameDayOpen } from '../lib/orderRules.js';

const KEY = 'cinta-laundry-mock-orders';
const wait = () => new Promise((resolve) => setTimeout(resolve, 450));
let memory = [];

function requireMockAdmin() {
  if (!getAdminToken()) {
    clearAdminToken();
    handleUnauthorizedRedirect();
    const error = new Error('Akses admin ditolak.');
    error.status = 401;
    throw error;
  }
}

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? memory;
  } catch {
    return memory;
  }
}

function save(orders) {
  memory = orders;
  try {
    localStorage.setItem(KEY, JSON.stringify(orders));
  } catch {
    // Penyimpanan browser tidak tersedia: cukup simpan di memori.
  }
}

export async function login({ username, password } = {}) {
  await wait();
  if (!username?.trim() || !password?.trim()) {
    throw new Error('Username dan password wajib diisi.');
  }
  return { token: 'mock-admin-token' };
}

export async function createOrder(input) {
  await wait();
  if (input.sameDay && !isSameDayOpen()) {
    const error = new Error(getSameDayClosedMessage());
    error.code = 'SAME_DAY_CLOSED';
    throw error;
  }
  const order = {
    ...input,
    notes: typeof input.notes === 'string' ? input.notes : '',
    id: crypto.randomUUID(),
    status: 'dijemput',
    createdAt: new Date().toISOString(),
  };
  save([order, ...load()]);
  return order;
}

export async function listOrders() {
  await wait();
  requireMockAdmin();
  return load();
}

export async function updateOrderStatus(id, status) {
  await wait();
  requireMockAdmin();
  const orders = load().map((order) => (order.id === id ? { ...order, status } : order));
  save(orders);
  return orders.find((order) => order.id === id);
}

// Pencocokan kata kunci sederhana untuk mode tiruan (mengikuti skema { intent, confidence, action, answer }).
function buildMockChatReply(message) {
  const text = String(message ?? '');

  if (/komplain|rusak|hilang|luntur/i.test(text)) {
    return {
      intent: 'komplain',
      action: 'escalate_admin',
      answer: `Mohon maaf atas ketidaknyamanannya. Komplain dilayani maksimal 24 jam setelah cucian diterima—silakan hubungi Admin via WhatsApp (${BUSINESS.whatsapp.label}) agar segera kami bantu.`,
    };
  }

  if (/status|nota|sudah selesai/i.test(text)) {
    return {
      intent: 'status_pesanan',
      action: 'escalate_admin',
      answer: `Untuk mengecek status cucian Anda, silakan chat Admin via WhatsApp (${BUSINESS.whatsapp.label}) dengan menyebutkan nama atau kode pesanan.`,
    };
  }

  if (/same\s*day|hari yang sama|hari ini/i.test(text)) {
    return {
      intent: 'pemesanan',
      action: 'open_order_form',
      answer:
        'Same Day selesai di hari yang sama (Rp12.000/kg). Maksimal order pukul 13.00 WIB, Senin–Sabtu (hari Minggu tutup).',
    };
  }

  if (/harga|berapa|biaya|tarif|kiloan|satuan/i.test(text)) {
    if (/satuan|kemeja|jaket|jas|celana|profesi/i.test(text)) {
      return {
        intent: 'harga',
        action: 'open_order_form',
        answer:
          'Layanan satuan mulai Rp12.000/pcs (Baju satuan, Kemeja 3 hari, Celana/jeans), Jaket/hoodie mulai Rp13.000/pcs, Jas/almamater Rp13.000/pcs, dan Jas tebal/pengantin Rp20.000/pcs.',
      };
    }
    return {
      intent: 'harga',
      action: 'open_order_form',
      answer:
        'Cuci setrika kiloan mulai Rp6.000/kg (3 hari), Rp7.000/kg (2 hari), Rp9.000/kg (1 hari), dan Rp12.000/kg (Same Day). Untuk Cuci Lipat & Setrika Saja dikonfirmasi via Admin.',
    };
  }

  if (/jemput|antar|ongkir|gratis|pesan|order/i.test(text)) {
    return {
      intent: 'pemesanan',
      action: 'open_order_form',
      answer: `${BUSINESS.pickup} Klik tombol di bawah untuk langsung mengisi Formulir Pemesanan.`,
    };
  }

  if (/jam|buka|tutup|minggu/i.test(text)) {
    return {
      intent: 'jam_operasional',
      action: 'answer',
      answer: `${BUSINESS.hours} ${BUSINESS.sameDayCutoff}`,
    };
  }

  if (/lokasi|alamat|di mana|dimana/i.test(text)) {
    return {
      intent: 'lokasi',
      action: 'answer',
      answer: `Lokasi Cinta Laundry: ${BUSINESS.address}.`,
    };
  }

  if (/halo|hai|pagi|siang|sore|malam/i.test(text)) {
    return {
      intent: 'sapaan_umum',
      action: 'answer',
      answer:
        'Halo! Saya Cinta. Mau tanya tarif kiloan, satuan, atau langsung jadwalkan penjemputan laundry hari ini?',
    };
  }

  return {
    intent: 'layanan',
    action: 'escalate_admin',
    answer:
      'Untuk pertanyaan khusus tersebut, silakan konfirmasi langsung ke Admin via WhatsApp atau buka Daftar Harga untuk rincian layanan.',
  };
}

export async function sendChat(message) {
  await wait();
  const reply = buildMockChatReply(message);
  return { ...reply, confidence: 0.5 };
}
