import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';

import { api } from '../api/index.js';
import { SERVICE_GROUPS } from '../lib/catalog.js';
import {
  isSameDayOpen,
  isSameDayService,
  serverFieldErrors,
  toOrderPayload,
  validateOrder,
} from '../lib/orderRules.js';
import Notice from './Notice.jsx';

const EMPTY = { customerName: '', phone: '', address: '', service: '', sameDay: false, notes: '' };
const input =
  'mt-1 w-full rounded border border-slate-300 bg-white px-3 py-2 text-base font-normal aria-invalid:border-red-600';

function Field({ label, error, children }) {
  return (
    <label className="block text-sm font-medium">
      {label}
      {children}
      {error && <span className="mt-1 block font-normal text-red-700">{error}</span>}
    </label>
  );
}

function sameDayHint(open, fromService) {
  if (!open) return 'Hanya bisa dipilih pukul 08.00 sampai 13.00 WIB.';
  if (fromService) return 'Otomatis aktif untuk layanan ini.';
  return 'Tersedia sampai pukul 13.00 WIB.';
}

export default function OrderForm() {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const formRef = useRef(null);
  const focusError = useRef(false);
  const sameDayOpen = isSameDayOpen();
  const sameDayService = isSameDayService(form.service);
  const sameDayChecked = form.sameDay || sameDayService;

  // Setelah kirim gagal, arahkan pelanggan ke kolom pertama yang bermasalah.
  useEffect(() => {
    if (!focusError.current || loading) return;
    focusError.current = false;
    formRef.current?.querySelector('[aria-invalid="true"]')?.focus();
  }, [errors, loading]);

  function showErrors(found) {
    focusError.current = Object.keys(found).length > 0;
    setErrors(found);
  }

  const set = (name) => (event) => {
    const value = name === 'sameDay' ? event.target.checked : event.target.value;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => {
      const next = { ...current };
      delete next[name];
      // Pesan same day bergantung pada pilihan layanan.
      if (name === 'service') delete next.sameDay;
      return next;
    });
  };

  async function submit(event) {
    event.preventDefault();
    const order = toOrderPayload(form);
    const found = validateOrder(order);
    showErrors(found);
    setResult(null);
    if (Object.keys(found).length > 0) return;

    setLoading(true);
    try {
      await api.createOrder(order);
      setForm(EMPTY);
      setResult({ type: 'success', message: 'Pesanan diterima. Admin akan mengatur penjemputan.' });
    } catch (error) {
      showErrors(serverFieldErrors(error, order));
      setResult({ type: 'error', message: error.message });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form id="form-pesanan" ref={formRef} onSubmit={submit} noValidate className="space-y-4 rounded-lg border border-slate-200 bg-white p-4">
      <h2 className="text-lg font-semibold">Pesan jemput laundry</h2>
      <Field label="Nama" error={errors.customerName}>
        <input className={input} maxLength={100} aria-invalid={Boolean(errors.customerName)} value={form.customerName} onChange={set('customerName')} autoComplete="name" />
      </Field>
      <Field label="Nomor HP" error={errors.phone}>
        <input className={input} maxLength={16} aria-invalid={Boolean(errors.phone)} value={form.phone} onChange={set('phone')} inputMode="tel" autoComplete="tel" />
      </Field>
      <Field label="Alamat jemput" error={errors.address}>
        <textarea className={input} rows="3" maxLength={500} aria-invalid={Boolean(errors.address)} value={form.address} onChange={set('address')} />
      </Field>
      <Field label="Layanan" error={errors.service}>
        <select className={input} aria-invalid={Boolean(errors.service)} value={form.service} onChange={set('service')}>
          <option value="">Pilih layanan</option>
          {SERVICE_GROUPS.map((group) => (
            <optgroup key={group.title} label={group.title}>
              {group.items.map((item) => <option key={item.name}>{item.name}</option>)}
            </optgroup>
          ))}
        </select>
      </Field>
      <p className="text-sm">
        <Link to="/layanan" className="text-sky-700 underline">Lihat harga dan lama pengerjaan</Link>
      </p>
      <div>
        <label className="flex items-start gap-2.5 text-sm">
          <input
            type="checkbox"
            className="mt-0.5 h-5 w-5 shrink-0 accent-sky-700"
            checked={sameDayChecked}
            onChange={set('sameDay')}
            disabled={sameDayService || (!sameDayOpen && !form.sameDay)}
            aria-invalid={Boolean(errors.sameDay)}
          />
          <span>
            Selesai di hari yang sama
            <span className="block text-slate-500">{sameDayHint(sameDayOpen, sameDayService)}</span>
          </span>
        </label>
        {errors.sameDay && <span className="mt-1 block text-sm text-red-700">{errors.sameDay}</span>}
      </div>
      <Field label="Catatan (opsional)" error={errors.notes}>
        <textarea className={input} rows="2" maxLength={500} aria-invalid={Boolean(errors.notes)} value={form.notes} onChange={set('notes')} placeholder="Contoh: patokan rumah atau pakaian yang mudah luntur" />
      </Field>
      {result && <Notice type={result.type}>{result.message}</Notice>}
      <button disabled={loading} className="w-full rounded bg-sky-700 px-4 py-2 font-medium text-white disabled:opacity-60">
        {loading ? 'Mengirim...' : 'Kirim pesanan'}
      </button>
    </form>
  );
}
