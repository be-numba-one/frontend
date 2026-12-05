// Sumber: knowledge_base/kb.json repo data-science, commit 96cfc49 (kb versi 0.2).
// price null = belum dikonfirmasi PIC (bertanda [TEBAKAN] di sumber). Jangan diisi tebakan.

export const SERVICE_GROUPS = [
  {
    title: 'Kiloan',
    unit: 'kg',
    items: [
      { name: 'Cuci setrika kiloan 3 hari', price: 6000, days: 3 },
      { name: 'Cuci setrika kiloan 2 hari', price: 7000, days: 2 },
      { name: 'Cuci setrika kiloan 1 hari', price: 9000, days: 1 },
      { name: 'Cuci setrika kiloan same day', price: 12000, sameDay: true },
      { name: 'Cuci lipat', price: null },
      { name: 'Setrika saja', price: null },
    ],
  },
  {
    title: 'Satuan',
    unit: 'pcs',
    items: [
      { name: 'Baju satuan 3 hari', price: 12000, days: 3 },
      { name: 'Kemeja 1 hari', price: 16000, days: 1 },
      { name: 'Kemeja 2 hari', price: 14000, days: 2 },
      { name: 'Kemeja 3 hari', price: 12000, days: 3 },
      { name: 'Jaket/hoodie/sweater 1 hari', price: 17000, days: 1 },
      { name: 'Jaket/hoodie/sweater 2 hari', price: 15000, days: 2 },
      { name: 'Jaket/hoodie/sweater 3 hari', price: 13000, days: 3 },
      { name: 'Jas/almamater 3 hari', price: 13000, days: 3 },
      { name: 'Paket baju profesi 3 hari', price: 13000, days: 3, unit: 'set' },
      { name: 'Jas tebal/jas pengantin 4 hari', price: 20000, days: 4 },
      { name: 'Celana bahan/jeans 3 hari', price: 12000, days: 3 },
    ],
  },
];

export const BUSINESS = {
  address: 'Jl. H. M. Tohir 002/001, seberang Wisma Agung Tohir',
  whatsapp: { label: '0823-1807-2723', url: 'https://wa.me/6282318072723' },
  hours: 'Senin sampai Sabtu, 08.00–22.00 WIB. Minggu dan tanggal merah tutup.',
  sameDayCutoff: 'Order same day paling lambat pukul 13.00 WIB.',
  pickup: 'Antar-jemput gratis dalam radius sekitar 500 m. Di luar itu Rp5.000, dapat disesuaikan dengan jarak. Minimal order 2 kg.',
  payment: 'Tunai atau QRIS.',
  fading: 'Khusus kiloan: beri tahu kami jika ada pakaian baru berwarna atau yang pernah luntur. Laundry tidak bertanggung jawab atas pakaian luntur yang tidak diberitahukan, bahan susut, kusut, atau kerusakan akibat sifat bahan.',
  complaint: 'Khusus kiloan: komplain paling lambat 24 jam setelah cucian diterima.',
};

export const SERVICES = SERVICE_GROUPS.flatMap((group) => group.items.map((item) => item.name));

export function formatPrice(price, unit) {
  if (price === null) return 'Tanya admin';
  return `Rp${price.toLocaleString('id-ID')}/${unit}`;
}

export function formatDuration({ days, sameDay }) {
  if (sameDay) return 'Selesai hari yang sama';
  return days ? `Estimasi ${days} hari` : 'Estimasi: tanya admin';
}
