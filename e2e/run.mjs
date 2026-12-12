// Uji end-to-end alur utama: form pesanan -> database -> dashboard admin -> ubah status -> saring -> chat.
// Memakai browser Chrome yang sudah terpasang. Lihat e2e/README.md untuk cara menjalankan.
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const FRONT = (process.env.E2E_FRONT_URL ?? '').replace(/\/+$/, '');
const USER = process.env.E2E_ADMIN_USER ?? '';
const PASS = process.env.E2E_ADMIN_PASSWORD ?? '';
const OUT = fileURLToPath(new URL('./output/', import.meta.url));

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

await step('1. halaman pesan tampil, folder form terbuka dan form siap', async () => {
  await page.goto(`${FRONT}/`);
  await page.locator('[data-testid="folder-form"]').click({ timeout: 60000 }); // 60 dtk: server bisa lambat bangun
  await page.waitForSelector('form#form-pesanan', { timeout: 30000 });
});

await step('2. form kosong ditolak dengan pesan per kolom, tanpa mengirim', async () => {
  await page.locator('[data-testid="btn-submit-order"]').click();
  await page.waitForSelector('[aria-invalid="true"]');
  expect((await page.locator('[aria-invalid="true"]').count()) >= 3, 'kolom wajib tidak ditandai');
  await shot('01-validasi-form');
});

await step('3. pesanan valid terkirim dan layar konfirmasi tampil', async () => {
  await page.locator('[data-testid="input-customer-name"]').fill(name);
  await page.locator('[data-testid="input-phone"]').fill('081234567890');
  await page.locator('[data-testid="input-address"]').fill('Jl. Uji Otomatis No. 1');
  await page.locator('[data-testid="btn-submit-order"]').click();
  await page.locator('[data-testid="order-confirmation"]').waitFor({ timeout: 60000 });
  expect((await page.locator('[data-testid="confirm-customer-name"]').innerText()).includes(name), 'nama pada konfirmasi tidak sesuai');
  await shot('02-pesanan-berhasil');
});

await step('4. login admin dengan sandi salah ditolak', async () => {
  await page.goto(`${FRONT}/admin/login`);
  await page.locator('[data-testid="admin-input-username"]').fill(USER);
  await page.locator('[data-testid="admin-input-password"]').fill(`${PASS}-salah`);
  await page.locator('[data-testid="admin-btn-login"]').click();
  await page.locator('[data-testid="admin-login-error"]').waitFor({ timeout: 30000 });
  expect(page.url().includes('/admin/login'), 'seharusnya tetap di halaman login');
  await shot('03-login-gagal');
});

// Hanya kartu yang tampil: kartu di tab lain tetap ada di DOM tetapi tersembunyi.
const visibleCards = () => page.locator('[data-testid^="admin-order-card-"]:visible', { hasText: name });
const orderCard = () => visibleCards().first();

await step('5. login admin benar, pesanan uji muncul di tab Menunggu (dijemput)', async () => {
  await page.locator('[data-testid="admin-input-password"]').fill(PASS);
  await page.locator('[data-testid="admin-btn-login"]').click();
  await page.waitForURL('**/admin', { timeout: 30000 });
  await orderCard().waitFor({ timeout: 30000 });
  await shot('04-dashboard-pesanan-baru');
});

await step('6. ubah status ke diproses dan tersimpan setelah muat ulang', async () => {
  await orderCard().locator('[data-testid^="btn-next-status-"]').click();
  // Setelah ubah status, dashboard menampilkan toast Urungkan (atau notifikasi biasa bila tidak ada yang bisa diurungkan).
  await page.locator('[data-testid="admin-undo-toast"], [data-testid="admin-status-notice"]').first().waitFor({ timeout: 30000 });
  await page.reload();
  await page.locator('[data-testid="admin-tab-diproses"]').click();
  await orderCard().waitFor({ timeout: 30000 });
  await shot('05-status-diproses-tersimpan');
});

await step('7. tab status: diproses memuat pesanan uji, dijemput tidak', async () => {
  await page.locator('[data-testid="admin-tab-diproses"]').click();
  expect((await visibleCards().count()) === 1, 'pesanan uji tidak tampil di tab diproses');
  await page.locator('[data-testid="admin-tab-dijemput"]').click();
  expect((await visibleCards().count()) === 0, 'pesanan uji tampil di tab dijemput');
  await shot('06-tab-status');
});

await step('8. logout menutup dashboard', async () => {
  await page.locator('[data-testid="admin-btn-logout-inline"], [data-testid="admin-btn-logout"]').first().click();
  await page.waitForURL('**/admin/login', { timeout: 15000 });
  await page.goto(`${FRONT}/admin`);
  await page.waitForURL('**/admin/login', { timeout: 15000 });
});

await step('9. chat: pertanyaan dibalas tanpa galat', async () => {
  await page.goto(`${FRONT}/`);
  await page.locator('[data-testid="chat-input"]').fill('saya mau pesan jemput');
  await page.locator('[data-testid="chat-send"]').click();
  await page.locator('[data-testid="chat-loading"]').waitFor({ state: 'detached', timeout: 60000 }).catch(() => {});
  await page.locator('[data-testid="chat-messages"] >> text=saya mau pesan jemput').waitFor({ timeout: 60000 });
  expect((await page.locator('[data-testid="chat-error-banner"]').count()) === 0, 'chat menampilkan galat');
  expect((await page.locator('[data-testid="chat-messages"] > *').count()) >= 2, 'balasan chat tidak muncul');
  await shot('07-chat');
});

await step('10. tidak ada error JavaScript di halaman', async () => {
  expect(pageErrors.length === 0, pageErrors.join(' | '));
});

await browser.close();
const failed = results.filter(([, ok]) => !ok).length;
console.log(`\n${results.length - failed}/${results.length} langkah lulus. Screenshot: ${OUT}`);
process.exit(failed ? 1 : 0);
