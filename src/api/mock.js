// Tiruan backend, bentuk datanya mengikuti docs/api-contract.md di repository backend.
import {
  clearAdminToken,
  getAdminToken,
  handleUnauthorizedRedirect,
} from '../lib/auth.js';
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

export async function warmUp() {
  return undefined;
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

// Tiruan chat, BUKAN model AI. Aturannya sama dengan mockChat di backend supaya mode tiruan
// dan produksi berperilaku serupa. Teksnya tampil ke pengunjung, jadi harus pantas dibaca.
// Tiruan tidak tahu harga, jam buka, atau lokasi; pertanyaan itu diarahkan ke admin, bukan dikarang.
const RULES = [
  [/komplain|rusak|hilang|luntur|kecewa/i, 'komplain'],
  [/status|nota|sudah selesai|udah selesai/i, 'status_pesanan'],
  [/harga|berapa|biaya|tarif/i, 'harga'],
  [/pesan|jemput|order/i, 'pemesanan'],
  [/\bjam\b|\bbuka\b|\btutup\b/i, 'jam_operasional'],
  [/lokasi|alamat|di ?mana/i, 'lokasi'],
  [/\b(halo|hai|pagi|siang|sore|malam)\b/i, 'sapaan_umum'],
];

// Hanya sapaan dan pemesanan yang bisa ditangani tiruan; sisanya diarahkan ke admin.
const ACTIONS = {
  sapaan_umum: 'answer',
  pemesanan: 'open_order_form',
};

const ANSWERS = {
  answer: 'Halo! Ada yang bisa kami bantu soal laundry Anda?',
  open_order_form: 'Silakan isi form pesanan di atas.',
  escalate_admin:
    'Maaf, asisten otomatis kami sedang tidak bisa menjawab ini. Silakan hubungi admin Cinta Laundry.',
};

export async function sendChat(message) {
  await wait();
  const intent = RULES.find(([pattern]) => pattern.test(message))?.[1] ?? 'layanan';
  const action = ACTIONS[intent] ?? 'escalate_admin';
  return { intent, confidence: 0.5, action, answer: ANSWERS[action] };
}
