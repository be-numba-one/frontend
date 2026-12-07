import assert from 'node:assert/strict';
import { test } from 'node:test';

import { sendChat } from '../src/api/mock.js';

const CASES = [
  ['halo kak', 'sapaan_umum', 'answer'],
  ['mau pesan jemput cucian', 'pemesanan', 'open_order_form'],
  ['harga cuci kiloan berapa?', 'harga', 'escalate_admin'],
  ['jam buka kapan?', 'jam_operasional', 'escalate_admin'],
  ['alamat laundry di mana', 'lokasi', 'escalate_admin'],
  ['baju saya luntur', 'komplain', 'escalate_admin'],
  ['apa kabar cuaca hari ini', 'layanan', 'escalate_admin'],
];

for (const [message, intent, action] of CASES) {
  test(`chat tiruan: "${message}" menghasilkan ${intent} / ${action}`, async () => {
    const result = await sendChat(message);
    assert.equal(result.intent, intent);
    assert.equal(result.action, action);
  });
}

test('chat tiruan tidak menampilkan teks dummy kepada pengunjung', async () => {
  for (const [message] of CASES) {
    const { answer } = await sendChat(message);
    assert.doesNotMatch(answer, /dummy/i);
    assert.ok(answer.length > 0);
  }
});
