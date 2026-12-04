import { useState } from 'react';

import { api } from '../api/index.js';
import { isSameDayOpen, SERVICES, validateOrder } from '../lib/orderRules.js';
import Notice from './Notice.jsx';

const EMPTY = { customerName: '', phone: '', address: '', service: '', sameDay: false };
const input = 'mt-1 w-full rounded border border-slate-300 bg-white px-3 py-2';

function Field({ label, error, children }) {
  return (
    <label className="block text-sm font-medium">
      {label}
      {children}
      {error && <span className="mt-1 block font-normal text-red-700">{error}</span>}
    </label>
  );
}

export default function OrderForm() {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const sameDayOpen = isSameDayOpen();

  const set = (name) => (event) => {
    const value = name === 'sameDay' ? event.target.checked : event.target.value;
    setForm((current) => ({ ...current, [name]: value }));
  };

  async function submit(event) {
    event.preventDefault();
    const found = validateOrder(form);
    setErrors(found);
    setResult(null);
    if (Object.keys(found).length > 0) return;

    setLoading(true);
    try {
      await api.createOrder(form);
      setForm(EMPTY);
      setResult({ type: 'success', message: 'Pesanan diterima. Admin akan mengatur penjemputan.' });
    } catch (error) {
      setResult({ type: 'error', message: error.message });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form id="form-pesanan" onSubmit={submit} noValidate className="space-y-4 rounded-lg border border-slate-200 bg-white p-4">
      <h2 className="text-lg font-semibold">Pesan jemput laundry</h2>
      <Field label="Nama" error={errors.customerName}>
        <input className={input} value={form.customerName} onChange={set('customerName')} autoComplete="name" />
      </Field>
      <Field label="Nomor HP" error={errors.phone}>
        <input className={input} value={form.phone} onChange={set('phone')} inputMode="tel" autoComplete="tel" />
      </Field>
      <Field label="Alamat jemput" error={errors.address}>
        <textarea className={input} rows="3" value={form.address} onChange={set('address')} />
      </Field>
      <Field label="Layanan" error={errors.service}>
        <select className={input} value={form.service} onChange={set('service')}>
          <option value="">Pilih layanan</option>
          {SERVICES.map((service) => <option key={service}>{service}</option>)}
        </select>
      </Field>
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" className="mt-1" checked={form.sameDay} onChange={set('sameDay')} disabled={!sameDayOpen && !form.sameDay} />
        <span>
          Selesai di hari yang sama
          <span className="block text-slate-500">
            {sameDayOpen ? 'Tersedia sampai pukul 13.00 WIB.' : 'Hanya bisa dipilih pukul 08.00 sampai 13.00 WIB.'}
          </span>
        </span>
      </label>
      {result && <Notice type={result.type}>{result.message}</Notice>}
      <button disabled={loading} className="w-full rounded bg-sky-700 px-4 py-2 font-medium text-white disabled:opacity-60">
        {loading ? 'Mengirim...' : 'Kirim pesanan'}
      </button>
    </form>
  );
}
