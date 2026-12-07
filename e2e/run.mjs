// Uji end-to-end alur utama: form pesanan -> database -> dashboard admin -> ubah status -> saring -> chat.
// Memakai browser Chrome yang sudah terpasang. Lihat e2e/README.md untuk cara menjalankan.
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright-core';

const FRONT = (process.env.E2E_FRONT_URL ?? '').replace(/\/+$/, '');
const USER = process.env.E2E_ADMIN_USER ?? '';
const PASS = process.env.E2E_ADMIN_PASSWORD ?? '';
const OUT = new URL('./output/', import.meta.url).pathname;

if (process.env.E2E_CONFIRM_TEST_DB !== 'yes') {
  console.error('Uji ini MEMBUAT pesanan nyata di database yang disambungkan backend.\nJalankan hanya terhadap database uji (mis. branch Neon "dev"), lalu isi E2E_CONFIRM_TEST_DB=yes.');
  process.exit(2);
}
if (!FRONT || !USER || !PASS) {
  console.error('Isi E2E_FRONT_URL, E2E_ADMIN_USER, dan E2E_ADMIN_PASSWORD.');
  process.exit(2);
}
mkdirSync(OUT, { recursive: true });

const name = `E2E Uji ${new Date().toISOString().slice(11, 19).replace(/:/g, '')}`;
const results = [];
const step = async (title, fn) => {
  try {
    await fn();
    results.push([title, true]);
    console.log(`  LULUS  ${title}`);
  } catch (error) {
    results.push([title, false]);
    console.log(`  GAGAL  ${title}\n         ${String(error.message).split('\n')[0]}`);
  }
};
const expect = (condition, message) => {
  if (!condition) throw new Error(message);
};

const browser = await chromium.launch({
  channel: process.env.E2E_CHROME_PATH ? undefined : 'chrome',
  executablePath: process.env.E2E_CHROME_PATH,
  args: ['--no-sandbox'],
});
const page = await browser.newPage({ viewport: { width: 390, height: 900 } });
const pageErrors = [];
page.on('pageerror', (error) => pageErrors.push(error.message));
const shot = (file) => page.screenshot({ path: `${OUT}${file}.png`, fullPage: true });

console.log(`E2E terhadap ${FRONT} (pesanan uji bernama "${name}")`);

await step('1. halaman pesan tampil dan form siap', async () => {
  await page.goto(`${FRONT}/`);
  await page.waitForSelector('form#form-pesanan', { timeout: 60000 }); // 60 dtk: server gratis bisa tidur
});

await step('2. form kosong ditolak dengan pesan per kolom, tanpa mengirim', async () => {
  await page.click('form#form-pesanan button');
  await page.waitForSelector('[aria-invalid="true"]');
  expect((await page.locator('[aria-invalid="true"]').count()) >= 3, 'kolom wajib tidak ditandai');
  await shot('01-validasi-form');
});

await step('3. pesanan valid terkirim dan ada tanda berhasil', async () => {
  await page.fill('input[autocomplete=name]', name);
  await page.fill('input[autocomplete=tel]', '081234567890');
  await page.locator('form#form-pesanan textarea').first().fill('Jl. Uji Otomatis No. 1');
  await page.selectOption('form#form-pesanan select', { index: 1 });
  await page.click('form#form-pesanan button');
  await page.getByText('Pesanan diterima').waitFor({ timeout: 60000 });
  await shot('02-pesanan-berhasil');
});

await step('4. login admin dengan sandi salah ditolak', async () => {
  await page.goto(`${FRONT}/admin/login`);
  await page.fill('input[name=username]', USER);
  await page.fill('input[name=password]', `${PASS}-salah`);
  await page.locator('form button[type=submit]').click();
  await page.locator('[role=alert], .text-red-700, .border-red-200').first().waitFor({ timeout: 30000 });
  expect(page.url().includes('/admin/login'), 'seharusnya tetap di halaman login');
});

await step('5. login admin benar, pesanan uji muncul dengan status dijemput', async () => {
  await page.fill('input[name=password]', PASS);
  await page.locator('form button[type=submit]').click();
  await page.waitForURL('**/admin', { timeout: 30000 });
  const card = page.locator('ul > li', { hasText: name });
  await card.first().waitFor({ timeout: 30000 });
  expect((await card.first().innerText()).includes('dijemput'), 'status awal bukan dijemput');
  await shot('03-dashboard-pesanan-baru');
});

await step('6. ubah status ke diproses dan tersimpan setelah muat ulang', async () => {
  await page.selectOption(`select[aria-label="Ubah status pesanan ${name}"]`, 'diproses');
  await page.getByText('Status pesanan berhasil diperbarui').waitFor({ timeout: 30000 });
  await page.reload();
  const card = page.locator('ul > li', { hasText: name }).first();
  await card.waitFor({ timeout: 30000 });
  expect((await card.innerText()).includes('Status: diproses'), 'status tidak tersimpan di database');
  await shot('04-status-diproses-tersimpan');
});

await step('7. saringan status: diproses memuat pesanan uji, dijemput tidak', async () => {
  await page.getByRole('button', { name: /^diproses \(/ }).click();
  expect((await page.locator('ul > li', { hasText: name }).count()) === 1, 'pesanan uji tidak ada di saringan diproses');
  await page.getByRole('button', { name: /^dijemput \(/ }).click();
  expect((await page.locator('ul > li', { hasText: name }).count()) === 0, 'pesanan uji muncul di saringan dijemput');
  await shot('05-saringan-status');
});

await step('8. logout menutup dashboard', async () => {
  await page.getByRole('button', { name: 'Logout' }).click();
  await page.waitForURL('**/admin/login', { timeout: 15000 });
  await page.goto(`${FRONT}/admin`);
  await page.waitForURL('**/admin/login', { timeout: 15000 });
});

await step('9. chat: pertanyaan pemesanan dibalas dan mengarah ke form', async () => {
  await page.goto(`${FRONT}/`);
  await page.fill('input[aria-label="Pesan untuk chatbot"]', 'saya mau pesan jemput');
  await page.getByRole('button', { name: 'Kirim', exact: true }).click();
  await page.getByText('Buka form pesanan').waitFor({ timeout: 60000 });
  await shot('06-chat');
});

await step('10. tidak ada error JavaScript di halaman', async () => {
  expect(pageErrors.length === 0, pageErrors.join(' | '));
});

await browser.close();
const failed = results.filter(([, ok]) => !ok).length;
console.log(`\n${results.length - failed}/${results.length} langkah lulus. Screenshot: ${OUT}`);
process.exit(failed ? 1 : 0);
