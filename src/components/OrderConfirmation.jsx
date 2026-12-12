import { describeServiceSummary, formatOrderCode } from '../lib/serviceCatalogUi.js';

export default function OrderConfirmation({ order, onReset }) {
  const fallbackSummary = describeServiceSummary(order?.service, order?.sameDay);
  const serviceLabel = order?.summaryService || fallbackSummary.summaryService;
  const estimasiLabel = order?.summaryEst || fallbackSummary.summaryEst;
  const orderCode = formatOrderCode(order?.id);

  return (
    <section
      aria-label="Pesanan terkirim"
      data-testid="order-confirmation"
      className="animate-panel-reveal mx-auto flex w-full max-w-[350px] flex-col items-center gap-[24px] py-8 md:max-w-[448px] md:py-12"
    >
      {/* 20:14 / 38:25: size-[48px] rounded-full bg-[#ffffff14] border-0 */}
      <div className="flex size-[48px] items-center justify-center rounded-full border-0 bg-[#ffffff14] text-[#f5f7fa]">
        <svg
          className="size-[24px]"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      </div>

      {/* 20:17 / 38:28 */}
      <div className="flex flex-col items-center gap-[6px] text-center md:gap-[8px]">
        <h1 className="text-[22px] leading-[28px] font-semibold tracking-[-0.55px] text-[#f5f7fa]">
          Pesanan terkirim
        </h1>
        <p className="max-w-[350px] text-pretty text-[14px] leading-[20px] font-normal text-[#9fb0c0] md:max-w-[384px]">
          Kurir kami akan menghubungi Anda via WhatsApp sebelum menuju lokasi penjemputan.
        </p>
      </div>

      {/* 20:24 Mobile (bg-[#ffffff0d] p-20px shadow) & 38:35 Desktop (bg-[#ffffff0a] p-24px) rounded-[24px] border-0 */}
      <div className="flex w-full flex-col gap-[14px] rounded-[24px] border-0 bg-[#ffffff0d] p-[20px] shadow-[0_16px_38px_rgba(0,0,0,0.24)] backdrop-blur-[20px] md:bg-[#ffffff0a] md:p-[24px] md:shadow-none">
        <div className="flex items-start justify-between gap-4">
          <span className="shrink-0 text-[14px] leading-[20px] font-normal text-[#9fb0c0]">
            Kode
          </span>
          <span
            data-testid="confirm-order-code"
            className="text-right text-[14px] leading-[20px] font-medium text-[#f5f7fa] tabular-nums"
          >
            {orderCode}
          </span>
        </div>

        <div className="flex items-start justify-between gap-4">
          <span className="shrink-0 text-[14px] leading-[20px] font-normal text-[#9fb0c0]">
            Pelanggan
          </span>
          <span
            data-testid="confirm-customer-name"
            className="min-w-0 break-words text-right text-[14px] leading-[20px] font-medium text-[#f5f7fa]"
          >
            {order?.customerName}
          </span>
        </div>

        <div className="flex items-start justify-between gap-4">
          <span className="shrink-0 text-[14px] leading-[20px] font-normal text-[#9fb0c0]">
            Layanan
          </span>
          <span
            data-testid="confirm-service"
            className="min-w-0 break-words text-right text-[14px] leading-[20px] font-medium text-[#f5f7fa]"
          >
            {serviceLabel}
          </span>
        </div>

        <div className="flex items-center justify-between gap-4">
          <span className="shrink-0 text-[14px] leading-[20px] font-normal text-[#9fb0c0]">
            Estimasi
          </span>
          <span
            data-testid="confirm-estimasi"
            className="rounded-full border-0 bg-[#ffffff12] px-[10px] py-[2px] text-[12px] leading-[16px] font-medium tracking-[0.1px] text-[#f5f7fa] backdrop-blur-[20px] md:bg-[#ffffff0f]"
          >
            {estimasiLabel}
          </span>
        </div>

        <div className="flex items-start justify-between gap-4">
          <span className="shrink-0 text-[14px] leading-[20px] font-normal text-[#9fb0c0]">
            Alamat
          </span>
          <span
            data-testid="confirm-address"
            className="min-w-0 break-words text-right text-[14px] leading-[20px] font-medium text-[#f5f7fa]"
          >
            {order?.address}
          </span>
        </div>

        {order?.notes && (
          <div className="flex items-start justify-between gap-4">
            <span className="shrink-0 text-[14px] leading-[20px] font-normal text-[#9fb0c0]">
              Catatan
            </span>
            <span
              data-testid="confirm-notes"
              className="min-w-0 break-words text-right text-[14px] leading-[20px] font-medium text-[#f5f7fa]"
            >
              {order.notes}
            </span>
          </div>
        )}
      </div>

      {/* 20:52 / 38:63: h-[44px] rounded-full bg-[#c5d7e8] text-[#0f172a] text-[14px] border-0 */}
      <div className="pt-[4px] w-full">
        <button
          type="button"
          onClick={onReset}
          data-testid="btn-new-order"
          className="inline-flex h-[44px] min-h-[44px] w-full cursor-pointer items-center justify-center rounded-full border-0 bg-[#c5d7e8] px-6 text-[14px] leading-[20px] font-medium text-[#0f172a] transition-opacity hover:opacity-90"
        >
          Tambah Pesanan
        </button>
      </div>
    </section>
  );
}
