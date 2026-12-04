import { useCallback, useEffect, useState } from 'react';

import { api } from '../api/index.js';
import Notice from '../components/Notice.jsx';
import { STATUSES } from '../lib/orderRules.js';

// PERHATIAN: halaman ini belum memakai login. Jangan dipakai dengan data asli.
export default function AdminPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [notice, setNotice] = useState(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setNotice(null);
    try {
      setOrders(await api.listOrders());
    } catch (error) {
      setNotice({ type: 'error', message: error.message });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  async function changeStatus(id, status) {
    setSavingId(id);
    setNotice(null);
    try {
      const updated = await api.updateOrderStatus(id, status);
      setOrders((current) => current.map((order) => (order.id === id ? updated : order)));
      setNotice({ type: 'success', message: 'Status diperbarui.' });
    } catch (error) {
      setNotice({ type: 'error', message: error.message });
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold">Daftar pesanan</h1>
        <button onClick={refresh} disabled={loading} className="rounded border border-slate-300 bg-white px-3 py-2 text-sm disabled:opacity-60">
          Muat ulang
        </button>
      </div>
      {notice && <Notice type={notice.type}>{notice.message}</Notice>}
      {loading && <Notice>Memuat pesanan...</Notice>}
      {!loading && notice?.type !== 'error' && orders.length === 0 && <Notice>Belum ada pesanan.</Notice>}
      {!loading && (
        <ul className="space-y-3">
          {orders.map((order) => (
            <li key={order.id} className="rounded-lg border border-slate-200 bg-white p-4 text-sm">
              <p className="font-semibold">{order.customerName} · {order.phone}</p>
              <p>{order.service}{order.sameDay && ' · same day'}</p>
              <p className="break-words text-slate-600">{order.address}</p>
              <label className="mt-2 flex items-center gap-2">
                Status
                <select
                  className="rounded border border-slate-300 bg-white px-2 py-1"
                  value={order.status}
                  disabled={savingId === order.id}
                  onChange={(event) => changeStatus(order.id, event.target.value)}
                >
                  {STATUSES.map((status) => <option key={status}>{status}</option>)}
                </select>
                {savingId === order.id && <span>Menyimpan...</span>}
              </label>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
