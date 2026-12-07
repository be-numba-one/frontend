import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { Navigate, useNavigate } from 'react-router';

import { api } from '../api/index.js';
import Notice from '../components/Notice.jsx';
import {
  applyOrderStatusUpdate,
  formatOrderTime,
  isAdminLoggedIn,
  logoutAdmin,
  subscribeAdminAuth,
} from '../lib/auth.js';
import { ALL, ORDER_LIST_LIMIT, countByStatus, filterOrders } from '../lib/orderFilter.js';
import { STATUSES } from '../lib/orderRules.js';

const STATUS_BADGE = {
  dijemput: 'bg-amber-100 text-amber-900',
  diproses: 'bg-sky-100 text-sky-900',
  selesai: 'bg-green-100 text-green-900',
};

export function AdminDashboardView({
  orders,
  loading,
  savingId,
  notice,
  filter = ALL,
  onFilterChange = () => {},
  onRefresh,
  onLogout,
  onChangeStatus,
}) {
  const counts = countByStatus(orders);
  const visible = filterOrders(orders, filter);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-slate-900">Dashboard Admin</h1>
          <p className="text-sm text-slate-600">Daftar pesanan pelanggan Cinta Laundry</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="rounded border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
          >
            {loading ? 'Memuat...' : 'Muat ulang'}
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="rounded border border-red-200 bg-red-50 px-3 py-2.5 text-sm font-medium text-red-700 hover:bg-red-100"
          >
            Logout
          </button>
        </div>
      </div>

      {notice && <Notice type={notice.type}>{notice.message}</Notice>}
      {loading && <Notice>Memuat pesanan...</Notice>}
      {!loading && notice?.type !== 'error' && orders.length === 0 && (
        <Notice>Belum ada pesanan.</Notice>
      )}

      {!loading && orders.length > 0 && (
        <div role="group" aria-label="Saring pesanan menurut status" className="flex flex-wrap gap-2">
          {[ALL, ...STATUSES].map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={filter === value}
              onClick={() => onFilterChange(value)}
              className={`rounded-full border px-3 py-2 text-sm font-medium ${
                filter === value
                  ? 'border-sky-700 bg-sky-700 text-white'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              {value === ALL ? 'Semua' : value} ({counts[value]})
            </button>
          ))}
        </div>
      )}

      {!loading && orders.length >= ORDER_LIST_LIMIT && (
        <p className="text-xs text-slate-500">Menampilkan {ORDER_LIST_LIMIT} pesanan terbaru.</p>
      )}

      {!loading && orders.length > 0 && visible.length === 0 && (
        <Notice>Tidak ada pesanan dengan status {filter}.</Notice>
      )}

      {!loading && visible.length > 0 && (
        <ul className="space-y-3">
          {visible.map((order) => (
            <li
              key={order.id}
              className="space-y-3 rounded-lg border border-slate-200 bg-white p-4 text-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 max-w-full">
                  <p className="break-words font-semibold text-slate-900">{order.customerName}</p>
                  <p className="break-words text-slate-600">No. HP: {order.phone}</p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {order.sameDay && (
                    <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-900">
                      Same Day
                    </span>
                  )}
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_BADGE[order.status] ?? 'bg-slate-100 text-slate-800'}`}
                  >
                    Status: {order.status}
                  </span>
                </div>
              </div>

              <div className="space-y-1 text-slate-700">
                <p>
                  <span className="font-medium text-slate-900">Layanan:</span> {order.service}
                </p>
                <p className="break-words">
                  <span className="font-medium text-slate-900">Alamat:</span> {order.address}
                </p>
                {order.notes && (
                  <p className="whitespace-pre-line break-words">
                    <span className="font-medium text-slate-900">Catatan:</span> {order.notes}
                  </p>
                )}
                <p className="text-xs text-slate-500">
                  Waktu masuk: {formatOrderTime(order.createdAt)}
                </p>
              </div>

              <div className="border-t border-slate-100 pt-2">
                <label className="flex flex-wrap items-center gap-2 text-slate-800">
                  <span className="font-medium">Ubah status</span>
                  <select
                    aria-label={`Ubah status pesanan ${order.customerName}`}
                    className="rounded border border-slate-300 bg-white px-3 py-2 text-base font-normal disabled:opacity-60"
                    value={order.status}
                    disabled={savingId === order.id}
                    onChange={(event) => onChangeStatus(order.id, event.target.value)}
                  >
                    {STATUSES.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                  {savingId === order.id && (
                    <span className="text-xs text-slate-500">Menyimpan...</span>
                  )}
                </label>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function AdminPage({ apiClient = api }) {
  const navigate = useNavigate();
  const loggedIn = useSyncExternalStore(subscribeAdminAuth, isAdminLoggedIn, isAdminLoggedIn);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [notice, setNotice] = useState(null);
  const [filter, setFilter] = useState(ALL);

  const refresh = useCallback(async () => {
    setLoading(true);
    setNotice(null);
    try {
      const list = await apiClient.listOrders();
      setOrders(Array.isArray(list) ? list : []);
    } catch (error) {
      if (error?.status === 401 || !isAdminLoggedIn()) return;
      setNotice({ type: 'error', message: error.message });
    } finally {
      setLoading(false);
    }
  }, [apiClient]);

  useEffect(() => {
    if (!loggedIn) return;
    refresh();
  }, [loggedIn, refresh]);

  if (!loggedIn) {
    return <Navigate to="/admin/login" replace />;
  }

  function handleLogout() {
    logoutAdmin(navigate);
  }

  async function changeStatus(id, status) {
    setSavingId(id);
    setNotice(null);
    try {
      const updated = await apiClient.updateOrderStatus(id, status);
      setOrders((current) => applyOrderStatusUpdate(current, id, updated));
      setNotice({ type: 'success', message: 'Status pesanan berhasil diperbarui.' });
    } catch (error) {
      if (error?.status === 401 || !isAdminLoggedIn()) return;
      setNotice({ type: 'error', message: error.message });
    } finally {
      setSavingId(null);
    }
  }

  return (
    <AdminDashboardView
      orders={orders}
      loading={loading}
      savingId={savingId}
      notice={notice}
      filter={filter}
      onFilterChange={setFilter}
      onRefresh={refresh}
      onLogout={handleLogout}
      onChangeStatus={changeStatus}
    />
  );
}
