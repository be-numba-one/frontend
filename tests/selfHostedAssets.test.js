import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

// CSP produksi hanya mengizinkan font, gaya, dan skrip dari origin sendiri.
// Tes ini menjaga agar tidak ada sumber dari host luar (mis. Google Fonts) yang masuk lagi.
const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');

test('index.html tidak memuat sumber dari host luar', () => {
  const html = read('../index.html');
  assert.doesNotMatch(html, /https?:\/\//, 'index.html tidak boleh memuat URL absolut');
});

test('index.css tidak mengimpor stylesheet atau font dari host luar', () => {
  const css = read('../src/index.css');
  assert.doesNotMatch(css, /@import\s+url\(/);
  assert.doesNotMatch(css, /https?:\/\//);
});

test('font Nunito dimuat dari paket lokal di main.jsx', () => {
  const main = read('../src/main.jsx');
  for (const weight of [400, 500, 600, 700]) {
    assert.match(main, new RegExp(`@fontsource/nunito/latin-${weight}\\.css`));
  }
});
