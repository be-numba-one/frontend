// Tiruan backend, bentuk datanya mengikuti docs/api-contract.md di repository backend.
import { isSameDayOpen } from '../lib/orderRules.js';

const KEY = 'cinta-laundry-mock-orders';
const wait = () => new Promise((resolve) => setTimeout(resolve, 600));
let memory = [];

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

export async function createOrder(input) {
  await wait();
  if (input.sameDay && !isSameDayOpen()) {
    throw new Error('Same day hanya diterima pukul 08.00 sampai 13.00 WIB.');
  }
  const order = { ...input, id: crypto.randomUUID(), status: 'dijemput' };
  save([order, ...load()]);
  return order;
}

export async function listOrders() {
  await wait();
  return load();
}

export async function updateOrderStatus(id, status) {
  await wait();
  const orders = load().map((order) => (order.id === id ? { ...order, status } : order));
  save(orders);
  return orders.find((order) => order.id === id);
}

// Pencocokan kata kunci sederhana. Bukan model AI.
const RULES = [
  [/komplain|rusak|hilang|luntur/i, 'komplain', 'escalate_admin'],
  [/status|nota|sudah selesai/i, 'status_pesanan', 'escalate_admin'],
  [/harga|berapa|biaya/i, 'harga', 'answer'],
  [/pesan|jemput|order/i, 'pemesanan', 'open_order_form'],
  [/jam|buka|tutup/i, 'jam_operasional', 'answer'],
  [/lokasi|alamat|di mana|dimana/i, 'lokasi', 'answer'],
  [/halo|hai|pagi|siang|sore|malam/i, 'sapaan_umum', 'answer'],
];

const ANSWERS = {
  answer: '(jawaban dummy)',
  open_order_form: 'Silakan isi form pesanan di atas.',
  escalate_admin: 'Pertanyaan ini akan diteruskan ke admin. (dummy)',
};

export async function sendChat(message) {
  await wait();
  const [, intent, action] = RULES.find(([pattern]) => pattern.test(message)) ?? [null, 'layanan', 'escalate_admin'];
  return { intent, confidence: 0.5, action, answer: ANSWERS[action] };
}
