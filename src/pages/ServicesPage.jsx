import { Link } from 'react-router';

import { BUSINESS, formatDuration, formatPrice, SERVICE_GROUPS } from '../lib/catalog.js';

const INFO = [
  ['Jam buka', `${BUSINESS.hours} ${BUSINESS.sameDayCutoff}`],
  ['Antar-jemput', BUSINESS.pickup],
  ['Pembayaran', BUSINESS.payment],
  ['Pakaian luntur', BUSINESS.fading],
  ['Komplain', BUSINESS.complaint],
  ['Alamat', BUSINESS.address],
];

export default function ServicesPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold">Layanan dan harga</h1>
        <p className="text-sm text-slate-600">Untuk layanan yang belum tercantum, tanyakan ke admin.</p>
      </div>

      {SERVICE_GROUPS.map((group) => (
        <section key={group.title} className="rounded-lg border border-slate-200 bg-white p-4">
          <h2 className="font-semibold">{group.title}</h2>
          <ul className="mt-2 divide-y divide-slate-100">
            {group.items.map((item) => (
              <li key={item.name} className="flex items-start justify-between gap-3 py-2.5 text-sm">
                <div className="min-w-0">
                  <p className="break-words font-medium">{item.name}</p>
                  <p className="text-slate-500">{formatDuration(item)}</p>
                </div>
                <p className="shrink-0 font-medium">{formatPrice(item.price, item.unit ?? group.unit)}</p>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <dl className="space-y-3 rounded-lg border border-slate-200 bg-white p-4 text-sm">
        {INFO.map(([term, detail]) => (
          <div key={term}>
            <dt className="font-semibold">{term}</dt>
            <dd className="text-slate-600">{detail}</dd>
          </div>
        ))}
      </dl>

      <div className="flex flex-col gap-2 sm:flex-row">
        <Link to="/" className="rounded bg-sky-700 px-4 py-2.5 text-center font-medium text-white hover:bg-sky-800">
          Pesan jemput
        </Link>
        <a
          href={BUSINESS.whatsapp.url}
          target="_blank"
          rel="noreferrer"
          className="rounded border border-slate-300 bg-white px-4 py-2.5 text-center font-medium text-slate-700 hover:bg-slate-50"
        >
          WhatsApp {BUSINESS.whatsapp.label}
        </a>
      </div>
    </div>
  );
}
