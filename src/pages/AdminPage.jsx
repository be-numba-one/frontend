import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { Navigate, useNavigate } from 'react-router';

import { api } from '../api/index.js';
import alertIcon from '../assets/icons/alert.svg';
import closeIcon from '../assets/icons/close.svg';
import logoutIcon from '../assets/icons/logout.svg';
import pinIcon from '../assets/icons/pin.svg';
import refreshIcon from '../assets/icons/refresh.svg';
import undoCardIcon from '../assets/icons/undo-card.svg';
import undoIcon from '../assets/icons/undo.svg';
import {
  applyOrderStatusUpdate,
  formatOrderTime,
  isAdminLoggedIn,
  logoutAdmin,
  subscribeAdminAuth,
} from '../lib/auth.js';
import {
  ALL,
  countByStatus,
  filterOrders,
  ORDER_LIST_LIMIT,
} from '../lib/orderFilter.js';
import { STATUSES } from '../lib/orderRules.js';
import { describeServiceSummary, formatOrderCode } from '../lib/serviceCatalogUi.js';

export const STATUS_META = {
  dijemput: {
    status: 'dijemput',
    label: 'Menunggu',
    optionLabel: 'Menunggu (Dijemput)',
    tabActiveClass: 'bg-[#fcd34d] text-[#0f172a]',
    nextStatus: 'diproses',
    nextLabel: 'Proses →',
    nextButtonClass: 'bg-[#fcd34d] text-[#0f172a]',
    prevStatus: null,
    prevLabel: null,
  },
  diproses: {
    status: 'diproses',
    label: 'Diproses',
    optionLabel: 'Diproses',
    tabActiveClass: 'bg-[#7dd3fc] text-[#0f172a]',
    nextStatus: 'selesai',
    nextLabel: 'Selesai →',
    nextButtonClass: 'bg-[#7dd3fc] text-[#0f172a]',
    prevStatus: 'dijemput',
    prevLabel: 'Menunggu',
  },
  selesai: {
    status: 'selesai',
    label: 'Selesai',
    optionLabel: 'Selesai',
    tabActiveClass: 'bg-[#6ee7b7] text-[#0f172a]',
    nextStatus: null,
    nextLabel: 'Kirim WA',
    nextButtonClass: 'bg-[#6ee7b7] text-[#0f172a]',
    prevStatus: 'diproses',
    prevLabel: 'Diproses',
  },
};

export function normalizeWhatsappPhone(phone = '') {
  const digits = String(phone).replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  return digits;
}

export function buildCustomerWhatsappUrl(order = {}) {
  const waPhone = normalizeWhatsappPhone(order.phone);
  const code = formatOrderCode(order.id);
  const { summaryService } = describeServiceSummary(order.service, order.sameDay);
  const statusText =
    order.status === 'selesai'
      ? 'sudah *Selesai* dan siap diantar/diambil'
      : order.status === 'diproses'
        ? 'sedang *Diproses*'
        : 'sudah tercatat dan *Menunggu* penjemputan';

  const message = `Halo Kak ${order.customerName || ''}, pesanan Cinta Laundry ${code} (${summaryService}) saat ini ${statusText}. Terima kasih!`;
  const base = waPhone ? `https://wa.me/${waPhone}` : 'https://wa.me/';
  return `${base}?text=${encodeURIComponent(message)}`;
}

function getOrderBadge(order) {
  if (order.sameDay) return 'Same Day';
  const { summaryEst } = describeServiceSummary(order.service, order.sameDay);
  return summaryEst || 'Reguler';
}

function OrderCard({
  order,
  savingId,
  onChangeStatus,
  onOpenDetail,
}) {
  const meta = STATUS_META[order.status] ?? STATUS_META.dijemput;
  const code = formatOrderCode(order.id);
  const { summaryService } = describeServiceSummary(order.service, order.sameDay);
  const badgeLabel = getOrderBadge(order);
  const isSaving = savingId === order.id;
  const waHref = buildCustomerWhatsappUrl(order);

  return (
    <article
      data-testid={`admin-order-card-${order.id}`}
      className="flex w-full flex-col gap-[14px] rounded-[24px] border-0 bg-[#ffffff0d] p-[20px] shadow-[0px_16px_38px_0px_rgba(0,0,0,0.24)] backdrop-blur-[20px]"
    >
      {/* Clickable Summary Region -> Opens Detail Pesanan Modal (34:64 / 59:137) */}
      <div
        role="button"
        tabIndex={0}
        data-testid={`admin-open-detail-${order.id}`}
        onClick={() => onOpenDetail(order)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            onOpenDetail(order);
          }
        }}
        className="flex w-full cursor-pointer flex-col gap-[14px] text-left focus:outline-none"
      >
        <div className="flex w-full items-start justify-between gap-2">
          <div className="flex min-w-0 flex-col gap-[2px]">
            <p className="text-[12px] leading-[16px] font-medium tracking-[0.1px] text-[#9fb0c0]">
              {code}
            </p>
            <h3 className="break-words text-[16px] leading-[22px] font-semibold text-[#f5f7fa]">
              {order.customerName}
            </h3>
          </div>
          <span className="shrink-0 rounded-full border-0 bg-[#ffffff12] px-[10px] py-[2px] text-[12px] leading-[16px] font-medium tracking-[0.1px] text-[#f5f7fa] backdrop-blur-[20px]">
            {badgeLabel}
          </span>
        </div>

        <div className="flex flex-col gap-[2px]">
          <p className="break-words text-[14px] leading-[20px] font-semibold text-[#f5f7fa]">
            {summaryService}
          </p>
          <p className="break-words text-[12px] leading-[16px] text-[#9fb0c0]">
            {order.phone}
            {order.createdAt ? ` • ${formatOrderTime(order.createdAt)}` : ''}
          </p>
        </div>

        <div className="flex w-full items-center gap-[8px]">
          <img
            src={pinIcon}
            alt=""
            width="16"
            height="16"
            className="block size-[16px] shrink-0"
          />
          <p className="min-w-0 flex-1 truncate text-[12px] leading-[16px] font-medium tracking-[0.1px] text-[#9fb0c0]">
            {order.address}
          </p>
        </div>

        {order.notes && (
          <div
            data-testid={`admin-order-notes-${order.id}`}
            className="w-full rounded-[16px] border-0 bg-[#ffffff0a] px-[12px] py-[8px] text-[12px] leading-[16px] tracking-[0.1px]"
          >
            <span className="font-medium text-[#f5f7fa]">Catatan: </span>
            <span className="whitespace-pre-line break-words text-[#9fb0c0]">{order.notes}</span>
          </div>
        )}
      </div>

      {/* Dropdown Ubah Status (dark <option> bg-[#151c23] text-[#f5f7fa]) */}
      <div className="flex w-full items-center gap-[8px]">
        <label htmlFor={`select-status-${order.id}`} className="sr-only">
          Ubah status pesanan {order.customerName}
        </label>
        <select
          id={`select-status-${order.id}`}
          aria-label={`Ubah status pesanan ${order.customerName}`}
          data-testid={`select-status-${order.id}`}
          value={order.status}
          disabled={isSaving}
          onChange={(event) => onChangeStatus(order.id, event.target.value)}
          className="glass-select h-[44px] min-h-[44px] w-full cursor-pointer rounded-full border-0 bg-[#ffffff12] px-[16px] text-[16px] font-medium text-[#f5f7fa] disabled:opacity-60"
        >
          {STATUSES.map((statusKey) => (
            <option
              key={statusKey}
              value={statusKey}
              className="bg-[#151c23] text-[#f5f7fa]"
            >
              {STATUS_META[statusKey]?.optionLabel ?? statusKey}
            </option>
          ))}
        </select>
      </div>

      {/* Figma Kanban Action Row (32:61 / 50:61 / 33:61 / 42:74 / 42:101 / 42:131) */}
      <div className="flex w-full items-center gap-[8px] pt-[2px]">
        {meta.prevStatus && (
          <button
            type="button"
            disabled={isSaving}
            data-testid={`btn-prev-status-${order.id}`}
            aria-label={`Kembalikan pesanan ${order.customerName} ke ${meta.prevLabel}`}
            title={`Kembalikan ke ${meta.prevLabel}`}
            onClick={() => onChangeStatus(order.id, meta.prevStatus)}
            className="flex size-[44px] min-h-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-[#ffffff12] backdrop-blur-[20px] transition-colors hover:bg-[#ffffff1f] disabled:opacity-60"
          >
            <img
              src={undoCardIcon}
              alt=""
              width="16"
              height="16"
              className="block size-[16px]"
            />
          </button>
        )}

        {meta.nextStatus ? (
          <button
            type="button"
            disabled={isSaving}
            data-testid={`btn-next-status-${order.id}`}
            onClick={() => onChangeStatus(order.id, meta.nextStatus)}
            className={`flex min-h-[44px] min-w-0 flex-1 cursor-pointer items-center justify-center rounded-full border-0 px-[16px] text-center text-[12px] leading-[16px] font-medium tracking-[0.1px] transition-opacity hover:opacity-90 disabled:opacity-60 ${meta.nextButtonClass}`}
          >
            {isSaving ? 'Menyimpan...' : meta.nextLabel}
          </button>
        ) : (
          <a
            href={waHref}
            target="_blank"
            rel="noreferrer"
            data-testid={`btn-kirim-wa-${order.id}`}
            className="flex min-h-[44px] min-w-0 flex-1 items-center justify-center rounded-full border-0 bg-[#6ee7b7] px-[16px] text-center text-[14px] leading-[20px] font-medium text-[#0f172a] transition-opacity hover:opacity-90 lg:text-[12px] lg:leading-[16px] lg:tracking-[0.1px]"
          >
            Kirim WA
          </a>
        )}

        {meta.nextStatus && (
          <a
            href={waHref}
            target="_blank"
            rel="noreferrer"
            data-testid={`btn-kirim-wa-${order.id}`}
            aria-label={`Kirim WA ke ${order.customerName}`}
            title="Kirim WA"
            className="flex min-h-[44px] shrink-0 items-center justify-center rounded-full border-0 bg-[#6ee7b726] px-[14px] text-[12px] leading-[16px] font-medium tracking-[0.1px] text-[#6ee7b7] backdrop-blur-[20px] transition-colors hover:bg-[#6ee7b738]"
          >
            Kirim WA
          </a>
        )}
      </div>
    </article>
  );
}

export function AdminDashboardView({
  orders = [],
  loading = false,
  savingId = null,
  notice = null,
  lastUndo = null,
  filter,
  onFilterChange = () => {},
  hideHeaderLogout = false,
  initialTab = 'dijemput',
  onRefresh = () => {},
  onLogout = () => {},
  onChangeStatus = () => {},
  onUndo = () => {},
}) {
  const [activeTab, setActiveTab] = useState(() =>
    filter && STATUSES.includes(filter) ? filter : initialTab,
  );
  const [selectedOrderId, setSelectedOrderId] = useState(null);

  const isControlledFilter = filter !== undefined && filter !== ALL && STATUSES.includes(filter);
  const currentMobileTab = isControlledFilter ? filter : activeTab;

  const counts = countByStatus(orders);
  const visibleOrders = filter !== undefined ? filterOrders(orders, filter) : orders;

  const groupedOrders = {
    dijemput: filterOrders(visibleOrders, 'dijemput'),
    diproses: filterOrders(visibleOrders, 'diproses'),
    selesai: filterOrders(visibleOrders, 'selesai'),
  };

  const selectedOrder =
    selectedOrderId !== null
      ? orders.find((order) => order.id === selectedOrderId) ?? null
      : null;

  useEffect(() => {
    if (!selectedOrder) return undefined;
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setSelectedOrderId(null);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedOrder]);

  function handleSelectTab(statusKey) {
    setActiveTab(statusKey);
    onFilterChange(statusKey);
  }

  function handleStatusChange(orderId, nextStatus) {
    onChangeStatus(orderId, nextStatus);
    if (STATUSES.includes(nextStatus)) {
      setActiveTab(nextStatus);
      onFilterChange(nextStatus);
    }
  }

  function handleUndoClick() {
    if (!lastUndo) return;
    const revertTab = lastUndo.fromStatus;
    onUndo();
    if (STATUSES.includes(revertTab)) {
      setActiveTab(revertTab);
      onFilterChange(revertTab);
    }
  }

  return (
    <div
      data-testid="admin-dashboard-page"
      className="mx-auto flex w-full max-w-[390px] flex-col gap-[20px] px-[20px] pt-[8px] pb-36 lg:max-w-[1280px] lg:gap-[28px] lg:px-[32px] lg:pt-[24px] lg:pb-[80px]"
    >
      {/* Top Section Header — 32:12 Mobile & 42:20 Desktop */}
      <section className="flex w-full items-center justify-between gap-3 lg:items-end">
        <div className="flex min-w-0 flex-col gap-[8px]">
          <h1 className="text-[22px] leading-[28px] font-semibold tracking-[-0.55px] text-[#f5f7fa] lg:text-[36px] lg:leading-[44px] lg:tracking-[-0.9px]">
            Dashboard Pesanan
          </h1>

          {/* Desktop Summary Strip (42:25) */}
          <div className="hidden items-center gap-[16px] lg:flex">
            <p className="text-[14px] leading-[20px]">
              <span className="font-semibold text-[#f5f7fa]">{counts.dijemput}</span>{' '}
              <span className="font-normal text-[#9fb0c0]">Menunggu</span>
            </p>
            <span className="text-[14px] leading-[20px] text-[#5e6d7c]">•</span>
            <p className="text-[14px] leading-[20px]">
              <span className="font-semibold text-[#f5f7fa]">{counts.diproses}</span>{' '}
              <span className="font-normal text-[#9fb0c0]">Diproses</span>
            </p>
            <span className="text-[14px] leading-[20px] text-[#5e6d7c]">•</span>
            <p className="text-[14px] leading-[20px]">
              <span className="font-semibold text-[#f5f7fa]">{counts.selesai}</span>{' '}
              <span className="font-normal text-[#9fb0c0]">Selesai</span>
            </p>
          </div>
        </div>

        {/* Action Buttons: Urungkan (Undo) + Muat ulang (+ standalone Keluar fallback) */}
        <div className="flex shrink-0 items-center gap-[8px] lg:gap-[10px]">
          <button
            type="button"
            onClick={handleUndoClick}
            disabled={!lastUndo || Boolean(savingId)}
            data-testid="admin-btn-undo"
            aria-label="Urungkan perubahan terakhir"
            title="Urungkan perubahan terakhir"
            className={`flex size-[44px] min-h-[44px] cursor-pointer items-center justify-center rounded-full border-0 bg-[#ffffff12] backdrop-blur-[20px] transition-opacity lg:w-auto lg:gap-[8px] lg:px-[16px] ${
              lastUndo && !savingId
                ? 'opacity-100 hover:bg-[#ffffff1f]'
                : 'cursor-not-allowed opacity-60'
            }`}
          >
            <img src={undoIcon} alt="" width="16" height="16" className="block size-[16px]" />
            <span className="hidden text-[14px] leading-[20px] font-medium text-[#f5f7fa] lg:inline">
              Urungkan
            </span>
          </button>

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            data-testid="admin-btn-refresh"
            aria-label="Muat ulang"
            title="Muat ulang"
            className="flex size-[44px] min-h-[44px] cursor-pointer items-center justify-center rounded-full border-0 bg-[#ffffff12] backdrop-blur-[20px] transition-colors hover:bg-[#ffffff1f] disabled:opacity-60"
          >
            <img
              src={refreshIcon}
              alt=""
              width="16"
              height="16"
              className={`block size-[16px] ${loading ? 'animate-spin' : ''}`}
            />
            <span className="sr-only">{loading ? 'Memuat...' : 'Muat ulang'}</span>
          </button>

          {!hideHeaderLogout && (
            <button
              type="button"
              onClick={onLogout}
              data-testid="admin-btn-logout-inline"
              aria-label="Keluar"
              title="Keluar"
              className="flex size-[44px] min-h-[44px] cursor-pointer items-center justify-center rounded-full border-0 bg-[#ffffff12] backdrop-blur-[20px] transition-colors hover:bg-[#ffffff1f]"
            >
              <img src={logoutIcon} alt="" width="20" height="20" className="block size-[20px]" />
              <span className="sr-only">Keluar</span>
            </button>
          )}
        </div>
      </section>

      {/* Mobile Segmented Status Filter Tabs (32:24 / 35:24 / 33:24) */}
      <div
        role="tablist"
        aria-label="Tahap pesanan"
        data-testid="admin-status-tabs"
        className="grid w-full grid-cols-3 gap-[4px] rounded-full border-0 bg-[#ffffff12] p-[4px] backdrop-blur-[20px] lg:hidden"
      >
        {STATUSES.map((statusKey) => {
          const meta = STATUS_META[statusKey];
          const isActive = currentMobileTab === statusKey;
          const count = counts[statusKey] ?? 0;
          return (
            <button
              key={statusKey}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-pressed={isActive}
              data-testid={`admin-tab-${statusKey}`}
              onClick={() => handleSelectTab(statusKey)}
              className={`flex min-h-[40px] cursor-pointer items-center justify-center gap-[6px] rounded-full border-0 px-[8px] text-center text-[12px] leading-[16px] font-medium tracking-[0.1px] transition-colors ${
                isActive
                  ? meta.tabActiveClass
                  : 'bg-transparent text-[#9fb0c0] hover:text-[#f5f7fa]'
              }`}
            >
              <span>{meta.label}</span>
              <span>{count}</span>
            </button>
          );
        })}
      </div>

      {!loading && orders.length >= ORDER_LIST_LIMIT && (
        <p className="px-[4px] text-[12px] leading-[16px] text-[#9fb0c0]">
          Menampilkan {ORDER_LIST_LIMIT} pesanan terbaru.
        </p>
      )}

      {/* Rose-Glass Error Alert or Status Feedback */}
      {notice?.type === 'error' && (
        <div
          role="alert"
          data-testid="admin-error-banner"
          className="flex w-full items-start gap-[10px] rounded-[24px] border-0 bg-[#fca5a51a] px-[16px] py-[12px] backdrop-blur-[20px]"
        >
          <span className="flex shrink-0 items-start pt-[2px]">
            <img src={alertIcon} alt="" width="16" height="16" className="block size-[16px]" />
          </span>
          <p className="break-words text-[12px] leading-[16px] font-medium tracking-[0.1px] text-[#fca5a5]">
            {notice.message}
          </p>
        </div>
      )}

      {notice && notice.type !== 'error' && !lastUndo && (
        <div
          role="status"
          data-testid="admin-status-notice"
          className="rounded-[24px] border-0 bg-[#ffffff12] px-[16px] py-[12px] text-[12px] leading-[16px] font-medium tracking-[0.1px] text-[#f5f7fa] backdrop-blur-[20px]"
        >
          {notice.message}
        </div>
      )}

      {loading && orders.length === 0 && (
        <div
          role="status"
          className="rounded-[24px] border-0 bg-[#ffffff0d] p-[24px] text-center text-[14px] leading-[20px] text-[#9fb0c0] backdrop-blur-[20px]"
        >
          Memuat pesanan...
        </div>
      )}

      {!loading && notice?.type !== 'error' && orders.length === 0 && (
        <div
          role="status"
          data-testid="admin-empty-orders"
          className="rounded-[24px] border-0 bg-[#ffffff0d] p-[24px] text-center text-[14px] leading-[20px] text-[#9fb0c0] backdrop-blur-[20px]"
        >
          Belum ada pesanan.
        </div>
      )}

      {!loading && orders.length > 0 && isControlledFilter && visibleOrders.length === 0 && (
        <div
          role="status"
          data-testid="admin-empty-filter"
          className="rounded-[24px] border-0 bg-[#ffffff0d] p-[24px] text-center text-[14px] leading-[20px] text-[#9fb0c0] backdrop-blur-[20px]"
        >
          Tidak ada pesanan dengan status {filter}.
        </div>
      )}

      {/* Kanban Board: 1 Active Column on Mobile, 3 Columns on Desktop (42:46) */}
      {orders.length > 0 && visibleOrders.length > 0 && (
        <section
          aria-label="Papan status pesanan"
          className="grid w-full grid-cols-1 gap-[14px] lg:grid-cols-3 lg:items-start lg:gap-[20px]"
        >
          {STATUSES.map((statusKey) => {
            if (isControlledFilter && statusKey !== filter) {
              return null;
            }
            const meta = STATUS_META[statusKey];
            const columnOrders = groupedOrders[statusKey] ?? [];
            const isMobileVisible = currentMobileTab === statusKey;

            return (
              <div
                key={statusKey}
                data-testid={`admin-column-${statusKey}`}
                className={`${
                  isMobileVisible ? 'flex' : 'hidden lg:flex'
                } w-full flex-col gap-[12px]`}
              >
                {/* Desktop Column Header (42:48 / 42:78 / 42:108) */}
                <header className="hidden w-full items-center justify-between px-[4px] lg:flex">
                  <h2 className="text-[16px] leading-[22px] font-semibold text-[#f5f7fa]">
                    {meta.label}
                  </h2>
                  <span className="rounded-full border-0 bg-[#ffffff12] px-[10px] py-[2px] text-[12px] leading-[16px] font-medium tracking-[0.1px] text-[#f5f7fa] backdrop-blur-[20px]">
                    {counts[statusKey] ?? 0}
                  </span>
                </header>

                {columnOrders.length === 0 ? (
                  <p className="rounded-[24px] border-0 bg-[#ffffff08] p-[20px] text-center text-[13px] leading-[18px] text-[#9fb0c0] lg:hidden">
                    Tidak ada pesanan pada tahap {meta.label.toLowerCase()}.
                  </p>
                ) : (
                  <div className="flex w-full flex-col gap-[14px] lg:gap-[12px]">
                    {columnOrders.map((order) => (
                      <OrderCard
                        key={order.id}
                        order={order}
                        savingId={savingId}
                        onChangeStatus={handleStatusChange}
                        onOpenDetail={(item) => setSelectedOrderId(item.id)}
                      />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </section>
      )}

      {/* Undo Toast — 35:90 Mobile (bottom-[96px]) & 60:140 Desktop (bottom-[32px]) */}
      {lastUndo && (
        <div
          role="status"
          data-testid="admin-undo-toast"
          className="fixed bottom-[96px] left-1/2 z-40 flex w-[calc(100%-2rem)] max-w-[358px] -translate-x-1/2 items-center justify-between gap-[16px] rounded-full border-0 bg-[#0b1219eb] px-[16px] py-[10px] shadow-[0px_25px_50px_0px_rgba(0,0,0,0.4)] backdrop-blur-[24px] lg:bottom-[32px] lg:w-auto lg:max-w-[480px] lg:bg-[#ffffff12] lg:px-[20px] lg:backdrop-blur-[20px]"
        >
          <p className="min-w-0 truncate text-[12px] leading-[16px] font-medium tracking-[0.1px] text-[#f5f7fa] lg:text-[14px] lg:leading-[20px] lg:tracking-normal">
            {lastUndo.customerName} dipindahkan ke{' '}
            {STATUS_META[lastUndo.toStatus]?.label ?? lastUndo.toStatus}
          </p>
          <button
            type="button"
            onClick={handleUndoClick}
            disabled={Boolean(savingId)}
            data-testid="toast-btn-undo"
            className="shrink-0 cursor-pointer border-0 bg-transparent p-0 text-[12px] leading-[16px] font-medium tracking-[0.1px] text-[#fcd34d] transition-opacity hover:opacity-85 disabled:opacity-60 lg:text-[14px] lg:leading-[20px] lg:tracking-normal lg:text-[#c5d7e8]"
          >
            Urungkan
          </button>
        </div>
      )}

      {/* Detail Pesanan Modal — 34:64 Mobile (w-358px p-20px) & 59:137 Desktop (w-512px p-24px) */}
      {selectedOrder && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Detail pesanan ${selectedOrder.customerName}`}
          data-testid="admin-order-detail-modal"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedOrderId(null);
            }
          }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#00000099] p-[16px] backdrop-blur-[4px] lg:p-[24px]"
        >
          <div className="flex w-full max-w-[358px] flex-col gap-[20px] rounded-[24px] border-0 bg-[#151f29eb] p-[20px] shadow-[0px_25px_50px_0px_rgba(0,0,0,0.45)] backdrop-blur-[24px] lg:max-w-[512px] lg:gap-[24px] lg:p-[24px]">
            <div className="flex w-full items-start justify-between gap-3">
              <div className="flex min-w-0 flex-col gap-[2px] lg:gap-[4px]">
                <p className="text-[12px] leading-[16px] font-medium tracking-[0.1px] text-[#9fb0c0]">
                  {formatOrderCode(selectedOrder.id)}
                </p>
                <h2 className="break-words text-[22px] leading-[28px] font-semibold tracking-[-0.55px] text-[#f5f7fa]">
                  {selectedOrder.customerName}
                </h2>
                <p className="break-words text-[14px] leading-[20px] font-normal text-[#9fb0c0]">
                  {selectedOrder.phone}
                  {selectedOrder.createdAt ? ` • ${formatOrderTime(selectedOrder.createdAt)}` : ''}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedOrderId(null)}
                aria-label="Tutup detail pesanan"
                data-testid="btn-close-order-detail"
                className="flex size-[44px] min-h-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-[#ffffff12] backdrop-blur-[20px] transition-colors hover:bg-[#ffffff1f]"
              >
                <img src={closeIcon} alt="" width="20" height="20" className="block size-[20px]" />
              </button>
            </div>

            <div className="flex w-full flex-col gap-[14px] lg:gap-[16px]">
              <div className="flex w-full flex-col gap-[4px]">
                <p className="text-[12px] leading-[16px] font-medium tracking-[0.1px] text-[#9fb0c0]">
                  Layanan
                </p>
                <div className="flex w-full items-center justify-between gap-2">
                  <p className="break-words text-[14px] leading-[20px] font-semibold text-[#f5f7fa]">
                    {describeServiceSummary(selectedOrder.service, selectedOrder.sameDay)
                      .summaryService}
                  </p>
                  <span className="shrink-0 rounded-full border-0 bg-[#ffffff12] px-[10px] py-[2px] text-[12px] leading-[16px] font-medium tracking-[0.1px] text-[#f5f7fa] backdrop-blur-[20px]">
                    {getOrderBadge(selectedOrder)}
                  </span>
                </div>
              </div>

              <div className="flex w-full flex-col gap-[2px]">
                <p className="text-[12px] leading-[16px] font-medium tracking-[0.1px] text-[#9fb0c0]">
                  Alamat Jemput
                </p>
                <p className="break-words text-[14px] leading-[20px] font-normal text-[#f5f7fa]">
                  {selectedOrder.address}
                </p>
              </div>

              {selectedOrder.notes && (
                <p className="whitespace-pre-line break-words text-[12px] leading-[16px] font-medium tracking-[0.1px]">
                  <span className="text-[#f5f7fa]">Catatan: </span>
                  <span className="text-[#9fb0c0]">{selectedOrder.notes}</span>
                </p>
              )}
            </div>

            <a
              href={buildCustomerWhatsappUrl(selectedOrder)}
              target="_blank"
              rel="noreferrer"
              data-testid="modal-btn-kirim-wa"
              className="flex min-h-[44px] w-full items-center justify-center rounded-full border-0 bg-[#6ee7b7] px-[20px] text-[14px] leading-[20px] font-medium text-[#0f172a] transition-opacity hover:opacity-90"
            >
              Kirim WA ke Pelanggan
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminPage({ apiClient = api, hideHeaderLogout = false }) {
  const navigate = useNavigate();
  const loggedIn = useSyncExternalStore(subscribeAdminAuth, isAdminLoggedIn, isAdminLoggedIn);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [notice, setNotice] = useState(null);
  const [lastUndo, setLastUndo] = useState(null);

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

  async function changeStatus(id, nextStatus, { isUndo = false } = {}) {
    const previousOrder = orders.find((item) => item.id === id);
    if (previousOrder && previousOrder.status === nextStatus) return;

    setSavingId(id);
    setNotice(null);
    try {
      const updated = await apiClient.updateOrderStatus(id, nextStatus);
      setOrders((current) => applyOrderStatusUpdate(current, id, updated));

      if (!isUndo && previousOrder) {
        setLastUndo({
          orderId: id,
          customerName: previousOrder.customerName,
          fromStatus: previousOrder.status,
          toStatus: nextStatus,
        });
      } else if (isUndo) {
        setLastUndo(null);
        setNotice({ type: 'success', message: 'Perubahan status berhasil diurungkan.' });
      }
    } catch (error) {
      if (error?.status === 401 || !isAdminLoggedIn()) return;
      setNotice({ type: 'error', message: error.message });
    } finally {
      setSavingId(null);
    }
  }

  async function handleUndo() {
    if (!lastUndo || savingId) return;
    await changeStatus(lastUndo.orderId, lastUndo.fromStatus, { isUndo: true });
  }

  return (
    <AdminDashboardView
      orders={orders}
      loading={loading}
      savingId={savingId}
      notice={notice}
      lastUndo={lastUndo}
      hideHeaderLogout={hideHeaderLogout}
      onRefresh={refresh}
      onLogout={handleLogout}
      onChangeStatus={(id, nextStatus) => changeStatus(id, nextStatus)}
      onUndo={handleUndo}
    />
  );
}
