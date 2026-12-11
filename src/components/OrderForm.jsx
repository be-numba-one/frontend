import { useEffect, useRef, useState } from 'react';

import { api } from '../api/index.js';
import { BUSINESS } from '../lib/catalog.js';
import {
  getSameDayClosedMessage,
  isSameDayOpen,
  serverFieldErrors,
  toOrderPayload,
  validateOrder,
} from '../lib/orderRules.js';
import {
  DEFAULT_SERVICE_SELECTION,
  KILOAN_TYPES,
  resolveServiceSelection,
  SATUAN_ITEMS,
} from '../lib/serviceCatalogUi.js';

const EMPTY_FIELDS = {
  customerName: '',
  phone: '',
  address: '',
  notes: '',
};

export default function OrderForm({
  apiClient = api,
  preset = null,
  onClose,
  onOrderSuccess,
}) {
  const [fields, setFields] = useState(EMPTY_FIELDS);
  const [selection, setSelection] = useState(() => ({
    ...DEFAULT_SERVICE_SELECTION,
    ...(preset ?? {}),
  }));
  const [errors, setErrors] = useState({});
  const [bannerError, setBannerError] = useState('');
  const [loading, setLoading] = useState(false);

  const formRef = useRef(null);
  const focusErrorRef = useRef(false);

  const now = new Date();
  const sameDayOpen = isSameDayOpen(now);
  const resolved = resolveServiceSelection(selection);

  useEffect(() => {
    if (!preset) return;
    setSelection((current) => ({ ...current, ...preset }));
    setErrors((current) => {
      const next = { ...current };
      delete next.service;
      delete next.sameDay;
      return next;
    });
    setBannerError('');
  }, [preset]);

  useEffect(() => {
    if (!focusErrorRef.current || loading) return;
    focusErrorRef.current = false;
    formRef.current?.querySelector('[aria-invalid="true"]')?.focus();
  }, [errors, loading]);

  function updateField(name) {
    return (event) => {
      const nextValue = event.target.value;
      setFields((current) => ({ ...current, [name]: nextValue }));
      setErrors((current) => {
        if (!current[name]) return current;
        const next = { ...current };
        delete next[name];
        return next;
      });
      setBannerError('');
    };
  }

  function updateSelection(patch) {
    setSelection((current) => ({ ...current, ...patch }));
    setErrors((current) => {
      if (!current.service && !current.sameDay) return current;
      const next = { ...current };
      delete next.service;
      delete next.sameDay;
      return next;
    });
    setBannerError('');
  }

  function handleSelectSatuanItem(item) {
    const matchingTier =
      item.tiers.find((tier) => tier.key === selection.satuanTier) ??
      item.tiers[item.tiers.length - 1];
    updateSelection({
      category: 'satuan',
      satuanKey: item.key,
      satuanTier: matchingTier.key,
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (loading) return;

    const orderPayload = toOrderPayload({
      customerName: fields.customerName,
      phone: fields.phone,
      address: fields.address,
      notes: fields.notes,
      service: resolved.serviceName,
      sameDay: resolved.sameDay,
    });

    const validationErrors = validateOrder(orderPayload);
    if (Object.keys(validationErrors).length > 0) {
      focusErrorRef.current = true;
      setErrors(validationErrors);
      const firstError =
        validationErrors.service ||
        validationErrors.sameDay ||
        Object.values(validationErrors)[0];
      setBannerError(firstError);
      return;
    }

    setErrors({});
    setBannerError('');
    setLoading(true);

    try {
      const created = await apiClient.createOrder(orderPayload);
      setFields(EMPTY_FIELDS);
      onOrderSuccess?.({
        ...orderPayload,
        ...created,
        summaryService: resolved.summaryService,
        summaryEst: resolved.summaryEst,
      });
    } catch (failure) {
      const mapped = serverFieldErrors(failure, orderPayload);
      focusErrorRef.current = Object.keys(mapped).length > 0;
      setErrors(mapped);
      setBannerError(
        failure?.message || 'Tidak bisa mengirim pesanan saat ini. Silakan coba lagi.',
      );
    } finally {
      setLoading(false);
    }
  }

  const activeSatuanItem =
    SATUAN_ITEMS.find((item) => item.key === selection.satuanKey) ?? SATUAN_ITEMS[0];
  const activeKiloanType =
    KILOAN_TYPES.find((item) => item.key === selection.kiloanType) ?? KILOAN_TYPES[0];

  const sameDayClosedWarning =
    resolved.sameDay && !sameDayOpen ? getSameDayClosedMessage(now) : '';
  const activeAlertMessage = bannerError || sameDayClosedWarning;

  const tanyaAdminWaHref = `${BUSINESS.whatsapp.url}?text=${encodeURIComponent(
    `Halo Admin Cinta Laundry, saya ingin konfirmasi tarif dan estimasi layanan ${activeKiloanType.label} Kiloan.`,
  )}`;

  return (
    <article
      id="order-form-card"
      data-testid="order-form-panel"
      className="animate-panel-reveal flex w-full flex-col gap-[20px] lg:gap-[24px]"
    >
      <header className="flex items-center justify-between gap-3">
        <h2 className="text-[22px] leading-[28px] font-semibold tracking-[-0.2px] text-[#f5f7fa]">
          Formulir Pemesanan
        </h2>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup formulir"
            data-testid="btn-close-form"
            className="inline-flex size-[44px] min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-[#ffffff0f] text-[#f5f7fa] backdrop-blur-[20px] transition-colors hover:bg-white/10"
          >
            <svg
              className="size-[20px]"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </header>

      <form
        id="form-pesanan"
        ref={formRef}
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-[20px]"
      >
        {/* Data Pemesan (46:24 / 51:57: gap-12px, tiap field gap-6px, input h-44px rounded-full bg-[#ffffff0d] border-0) */}
        <div className="flex flex-col gap-[12px]">
          <div className="flex flex-col gap-[6px]">
            <label
              htmlFor="input-nama"
              className="px-[4px] text-[12px] leading-[16px] font-medium tracking-[0.1px] text-[#9fb0c0]"
            >
              Nama Lengkap
            </label>
            <input
              id="input-nama"
              data-testid="input-customer-name"
              type="text"
              maxLength={100}
              autoComplete="name"
              placeholder="Contoh: Rina Kusuma"
              value={fields.customerName}
              onChange={updateField('customerName')}
              aria-invalid={Boolean(errors.customerName)}
              disabled={loading}
              className="glass-input h-[44px] min-h-[44px] w-full rounded-full px-[16px] py-[8px] text-[16px] font-normal text-[#f5f7fa] placeholder:text-[#5e6d7c] transition-colors disabled:opacity-60"
            />
            {errors.customerName && (
              <span className="px-[4px] text-[12px] leading-[16px] font-medium text-[#fca5a5]">
                {errors.customerName}
              </span>
            )}
          </div>

          <div className="flex flex-col gap-[6px]">
            <label
              htmlFor="input-wa"
              className="px-[4px] text-[12px] leading-[16px] font-medium tracking-[0.1px] text-[#9fb0c0]"
            >
              Nomor WhatsApp
            </label>
            <input
              id="input-wa"
              data-testid="input-phone"
              type="tel"
              inputMode="tel"
              maxLength={16}
              autoComplete="tel"
              placeholder="08xxxxxxxxxx"
              value={fields.phone}
              onChange={updateField('phone')}
              aria-invalid={Boolean(errors.phone)}
              disabled={loading}
              className="glass-input h-[44px] min-h-[44px] w-full rounded-full px-[16px] py-[8px] text-[16px] font-normal text-[#f5f7fa] tabular-nums placeholder:text-[#5e6d7c] transition-colors disabled:opacity-60"
            />
            {errors.phone && (
              <span className="px-[4px] text-[12px] leading-[16px] font-medium text-[#fca5a5]">
                {errors.phone}
              </span>
            )}
          </div>

          <div className="flex flex-col gap-[6px]">
            <label
              htmlFor="input-alamat"
              className="px-[4px] text-[12px] leading-[16px] font-medium tracking-[0.1px] text-[#9fb0c0]"
            >
              Alamat Jemput
            </label>
            <input
              id="input-alamat"
              data-testid="input-address"
              type="text"
              maxLength={500}
              autoComplete="street-address"
              placeholder="Jl. Melati No. 12, Sukamaju"
              value={fields.address}
              onChange={updateField('address')}
              aria-invalid={Boolean(errors.address)}
              disabled={loading}
              className="glass-input h-[44px] min-h-[44px] w-full rounded-full px-[16px] py-[8px] text-[16px] font-normal text-[#f5f7fa] placeholder:text-[#5e6d7c] transition-colors disabled:opacity-60"
            />
            {errors.address && (
              <span className="px-[4px] text-[12px] leading-[16px] font-medium text-[#fca5a5]">
                {errors.address}
              </span>
            )}
          </div>
        </div>

        {/* Pilih Layanan (46:41 / 51:74) */}
        <div className="flex flex-col gap-[12px]">
          <div className="flex items-center justify-between gap-2 px-[4px]">
            <span className="text-[12px] leading-[16px] font-medium tracking-[0.1px] text-[#9fb0c0]">
              Pilih Layanan
            </span>
            {/* 46:45 / 51:78: h-28px p-2px gap-2px rounded-full bg-[#ffffff0f] backdrop-blur-[20px] border-0 */}
            <div
              role="tablist"
              aria-label="Kategori layanan"
              className="inline-flex items-center gap-[2px] rounded-full border-0 bg-[#ffffff0f] p-[2px] backdrop-blur-[20px]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={selection.category === 'kiloan'}
                data-testid="tab-kiloan"
                disabled={loading}
                onClick={() => updateSelection({ category: 'kiloan' })}
                className={`h-[24px] cursor-pointer rounded-full border-0 px-[14px] py-[4px] text-[12px] leading-[16px] font-medium tracking-[0.1px] transition-colors ${
                  selection.category === 'kiloan'
                    ? 'bg-[#ffffff26] text-[#f5f7fa]'
                    : 'bg-transparent text-[#9fb0c0] hover:text-[#f5f7fa]'
                }`}
              >
                Kiloan
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={selection.category === 'satuan'}
                data-testid="tab-satuan"
                disabled={loading}
                onClick={() => updateSelection({ category: 'satuan' })}
                className={`h-[24px] cursor-pointer rounded-full border-0 px-[14px] py-[4px] text-[12px] leading-[16px] font-medium tracking-[0.1px] transition-colors ${
                  selection.category === 'satuan'
                    ? 'bg-[#ffffff26] text-[#f5f7fa]'
                    : 'bg-transparent text-[#9fb0c0] hover:text-[#f5f7fa]'
                }`}
              >
                Satuan
              </button>
            </div>
          </div>

          {selection.category === 'kiloan' ? (
            <div className="flex flex-col gap-[10px]">
              {/* 46:51 Mobile (h-40px text-12px gap-6px) / 51:84 Desktop (h-40px text-14px gap-8px), rounded-[24px], border-0 */}
              <div className="grid grid-cols-3 gap-[6px] lg:gap-[8px]">
                {KILOAN_TYPES.map((item) => {
                  const isActive = selection.kiloanType === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      data-testid={item.testId}
                      disabled={loading}
                      onClick={() => updateSelection({ kiloanType: item.key })}
                      aria-pressed={isActive}
                      className={`flex h-[40px] cursor-pointer items-center justify-center rounded-[24px] border-0 px-[8px] py-[8px] text-center text-[12px] leading-[16px] font-medium tracking-[0.1px] text-[#f5f7fa] transition-colors lg:px-[12px] lg:text-[14px] lg:leading-[20px] lg:tracking-normal ${
                        isActive
                          ? 'bg-[#c5d7e833]'
                          : 'bg-[#ffffff0d] hover:bg-white/[0.08]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              {/* Estimasi Selesai (46:59 / 51:92) */}
              <div className="flex flex-col gap-[8px] pt-[4px]">
                <div className="flex items-center justify-between gap-2 px-[4px]">
                  <span className="text-[12px] leading-[16px] font-medium tracking-[0.1px] text-[#9fb0c0]">
                    Estimasi Selesai
                  </span>
                  <span
                    data-testid="estimasi-info"
                    className="text-right text-[12px] leading-[16px] font-medium tracking-[0.1px] text-[#9fb0c0]"
                  >
                    {resolved.note}
                  </span>
                </div>

                {activeKiloanType.viaAdmin ? (
                  /* 49:66 Mobile & 54:99 Desktop: 1 kartu penuh h-[50px] rounded-[24px] bg-[#c5d7e8] text-[#0f172a] border-0 */
                  <a
                    href={tanyaAdminWaHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="btn-tanya-admin-wa"
                    className="flex h-[50px] w-full flex-col items-center justify-center gap-[2px] rounded-[24px] border-0 bg-[#c5d7e8] px-[10px] py-[8px] text-center text-[#0f172a] transition-opacity hover:opacity-90"
                  >
                    <span className="text-[12px] leading-[16px] font-semibold tracking-[0.1px]">
                      Via Admin
                    </span>
                    <span className="text-[12px] leading-[16px] font-medium tracking-[0.1px] opacity-90">
                      Konfirmasi saat jemput
                    </span>
                  </a>
                ) : (
                  /* 46:65 Mobile (grid-cols-2) & 51:98 Desktop (lg:grid-cols-4), h-[50px] rounded-[24px] border-0 */
                  <div className="grid grid-cols-2 gap-[6px] lg:grid-cols-4">
                    {activeKiloanType.tiers.map((tier) => {
                      const isActive = selection.kiloanTier === tier.key;
                      return (
                        <button
                          key={tier.key}
                          type="button"
                          data-testid={tier.testId}
                          disabled={loading}
                          aria-pressed={isActive}
                          onClick={() => updateSelection({ kiloanTier: tier.key })}
                          className={`flex h-[50px] cursor-pointer flex-col items-center justify-center gap-[2px] rounded-[24px] border-0 px-[10px] py-[8px] text-center transition-colors ${
                            isActive
                              ? 'bg-[#c5d7e8] text-[#0f172a]'
                              : 'bg-[#ffffff0a] text-[#f5f7fa] hover:bg-white/10'
                          }`}
                        >
                          <span className="text-[12px] leading-[16px] font-semibold tracking-[0.1px]">
                            {tier.label}
                          </span>
                          <span
                            className={`text-[12px] leading-[16px] font-medium tracking-[0.1px] tabular-nums ${
                              isActive ? 'text-[#0f172a] opacity-90' : 'text-[#9fb0c0]'
                            }`}
                          >
                            {tier.priceLabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-[10px]">
              {/* 48:51 Mobile (h-40px gap-6px text-12px) & 53:84 Desktop (h-44px gap-8px text-14px), rounded-[24px], border-0 */}
              <div className="grid grid-cols-2 gap-[6px] lg:gap-[8px]">
                {SATUAN_ITEMS.map((item) => {
                  const isActive = selection.satuanKey === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      data-testid={item.testId}
                      disabled={loading}
                      aria-pressed={isActive}
                      onClick={() => handleSelectSatuanItem(item)}
                      className={`flex h-[40px] cursor-pointer items-center justify-center rounded-[24px] border-0 px-[12px] py-[8px] text-center text-[12px] leading-[16px] font-medium tracking-[0.1px] text-[#f5f7fa] transition-colors lg:h-[44px] lg:px-[14px] lg:py-[10px] lg:text-[14px] lg:leading-[20px] lg:tracking-normal ${
                        item.fullWidth ? 'col-span-2' : ''
                      } ${
                        isActive
                          ? 'bg-[#c5d7e833]'
                          : 'bg-[#ffffff0d] hover:bg-white/[0.08]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col gap-[8px] pt-[4px]">
                <div className="flex items-center justify-between gap-2 px-[4px]">
                  <span className="text-[12px] leading-[16px] font-medium tracking-[0.1px] text-[#9fb0c0]">
                    Estimasi Selesai
                  </span>
                  <span
                    data-testid="estimasi-info"
                    className="text-right text-[12px] leading-[16px] font-medium tracking-[0.1px] text-[#c5d7e8]"
                  >
                    {resolved.note}
                  </span>
                </div>

                <div
                  className={`grid gap-[6px] ${
                    activeSatuanItem.tiers.length === 1 ? 'grid-cols-1' : 'grid-cols-3'
                  }`}
                >
                  {activeSatuanItem.tiers.map((tier) => {
                    const isActive =
                      activeSatuanItem.tiers.length === 1 ||
                      selection.satuanTier === tier.key;
                    return (
                      <button
                        key={tier.key}
                        type="button"
                        data-testid={`satuan-tier-${tier.key}`}
                        disabled={loading}
                        aria-pressed={isActive}
                        onClick={() => updateSelection({ satuanTier: tier.key })}
                        className={`flex h-[50px] cursor-pointer flex-col items-center justify-center gap-[2px] rounded-[24px] border-0 p-[8px] text-center transition-colors lg:px-[12px] ${
                          isActive
                            ? 'bg-[#c5d7e8] text-[#0f172a]'
                            : 'bg-[#ffffff0a] text-[#f5f7fa] hover:bg-white/10'
                        }`}
                      >
                        <span className="text-[12px] leading-[16px] font-semibold tracking-[0.1px]">
                          {tier.label}
                        </span>
                        <span
                          className={`text-[12px] leading-[16px] font-medium tracking-[0.1px] tabular-nums ${
                            isActive ? 'text-[#0f172a] opacity-90' : 'text-[#9fb0c0]'
                          }`}
                        >
                          {tier.priceLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Catatan (Opsional) (46:87 / 51:120: gap-8px, input h-44px rounded-full bg-[#ffffff0d] border-0) */}
        <div className="flex flex-col gap-[8px]">
          <div className="flex items-center justify-between gap-2 px-[4px]">
            <label
              htmlFor="input-catatan"
              className="text-[12px] leading-[16px] font-medium tracking-[0.1px] text-[#9fb0c0]"
            >
              Catatan (Opsional)
            </label>
            <span
              data-testid="notes-counter"
              className="text-[12px] leading-[16px] font-medium tracking-[0.1px] text-[#9fb0c0] tabular-nums"
            >
              {fields.notes.length}/500
            </span>
          </div>
          <input
            id="input-catatan"
            data-testid="input-notes"
            type="text"
            maxLength={500}
            placeholder="Contoh: Jemput di gerbang depan..."
            value={fields.notes}
            onChange={updateField('notes')}
            aria-invalid={Boolean(errors.notes)}
            disabled={loading}
            className="glass-input h-[44px] min-h-[44px] w-full rounded-full px-[16px] py-[8px] text-[16px] font-normal text-[#f5f7fa] placeholder:text-[#5e6d7c] transition-colors disabled:opacity-60"
          />
          {errors.notes && (
            <span className="px-[4px] text-[12px] leading-[16px] font-medium text-[#fca5a5]">
              {errors.notes}
            </span>
          )}
        </div>

        {/* Rose-Glass Error Banner (border-0) */}
        {activeAlertMessage && (
          <div
            role="alert"
            data-testid="order-error-banner"
            className="rose-glass-alert flex items-start gap-[10px] rounded-[16px] border-0 px-[16px] py-[12px] text-[#fca5a5]"
          >
            <svg
              className="mt-0.5 size-[16px] shrink-0"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
              />
            </svg>
            <p className="min-w-0 break-words text-[12px] leading-[16px] font-medium tracking-[0.1px]">
              {activeAlertMessage}
            </p>
          </div>
        )}

        {/* Submit Button (46:95 / 51:128: h-44px rounded-full bg-[#c5d7e8] text-[#0f172a] text-14px border-0) */}
        <button
          type="submit"
          disabled={loading}
          data-testid="btn-submit-order"
          className="inline-flex h-[44px] min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-[#c5d7e8] px-6 text-[14px] leading-[20px] font-medium text-[#0f172a] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading && (
            <svg
              className="size-4 animate-spin"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <circle
                cx="12"
                cy="12"
                r="9"
                stroke="currentColor"
                strokeWidth="2.5"
                className="opacity-30"
              />
              <path
                d="M21 12a9 9 0 00-9-9"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            </svg>
          )}
          <span>{loading ? 'Mengirim Pesanan...' : 'Kirim Pesanan'}</span>
        </button>
      </form>
    </article>
  );
}
