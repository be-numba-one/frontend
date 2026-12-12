import { useEffect, useRef, useState } from 'react';

import { api } from '../api/index.js';
import { BUSINESS } from '../lib/catalog.js';
import { inferPresetFromChat } from '../lib/serviceCatalogUi.js';

const QUICK_REPLIES = [
  {
    key: 'harga',
    label: 'Harga kiloan?',
    prompt: 'Berapa harga kiloan?',
    testId: 'chat-quick-harga',
  },
  {
    key: 'sameday',
    label: 'Same day?',
    prompt: 'Cara pesan same day?',
    testId: 'chat-quick-sameday',
  },
  {
    key: 'jemput',
    label: 'Gratis jemput?',
    prompt: 'Apakah gratis jemput & antar?',
    testId: 'chat-quick-jemput',
  },
];

function SparkleIcon({ className = 'size-4' }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <circle cx="10.2" cy="13.8" r="5.2" />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M17.5 3.5C17.65 5.2 18.8 6.35 20.5 6.5C18.8 6.65 17.65 7.8 17.5 9.5C17.35 7.8 16.2 6.65 14.5 6.5C16.2 6.35 17.35 5.2 17.5 3.5Z"
      />
      <circle cx="18.2" cy="15.8" r="1.6" />
    </svg>
  );
}

export default function ChatBox({ apiClient = api, onAutofillOrder }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const messagesContainerRef = useRef(null);

  useEffect(() => {
    const container = messagesContainerRef.current;
    if (container && isOpen) {
      container.scrollTop = container.scrollHeight;
    }
  }, [messages, loading, error, isOpen]);

  async function sendMessageText(rawText, { fromQuickReply = false } = {}) {
    const clean = rawText.trim();
    if (!clean || loading) return;

    setIsOpen(true);
    setError('');
    setLoading(true);

    try {
      const reply = await apiClient.sendChat(clean);
      const preset = inferPresetFromChat(clean, reply);
      setMessages((current) => [
        ...current,
        { id: `${Date.now()}-u`, from: 'user', text: clean },
        {
          id: `${Date.now()}-b`,
          from: 'bot',
          text: reply?.answer || 'Terima kasih, silakan lanjutkan pemesanan Anda.',
          action: reply?.action,
          intent: reply?.intent,
          preset,
        },
      ]);
      if (!fromQuickReply) {
        setText('');
      }
    } catch (failure) {
      setError(
        failure?.message || 'Asisten AI sedang gangguan. Silakan coba lagi atau hubungi WhatsApp.',
      );
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    sendMessageText(text, { fromQuickReply: false });
  }

  const whatsappHref = `${BUSINESS.whatsapp.url}?text=${encodeURIComponent(
    'Halo Admin Cinta Laundry, saya ingin bertanya tentang layanan laundry.',
  )}`;

  return (
    <section
      aria-label="Asisten AI Cinta Laundry"
      data-testid="embedded-chatbot"
      className="mx-auto flex w-full max-w-[350px] flex-col gap-[10px] pt-[8px] sm:max-w-[480px] md:max-w-[560px] md:pt-0"
    >
      {/* 19:60 Mobile (p-16px) & 37:72 Desktop (p-20px), rounded-[24px], border-0 */}
      <aside
        aria-label="Percakapan dengan Cinta"
        data-testid="chat-sheet"
        className={
          isOpen
            ? 'apple-siri-sheet animate-panel-reveal flex w-full flex-col gap-[12px] rounded-[24px] border-0 p-[16px] md:p-[20px]'
            : 'sr-only'
        }
      >
        <div className="flex items-center justify-between gap-2 px-[2px]">
          <div className="flex items-center gap-[8px]">
            <span className="flex size-[28px] shrink-0 items-center justify-center rounded-full bg-[#c5d7e826] text-[#c5d7e8]">
              <SparkleIcon className="size-[16px]" />
            </span>
            <span className="text-[16px] leading-[22px] font-semibold text-[#f5f7fa]">
              Cinta
            </span>
          </div>
          {/* 19:71 / 37:83: size-[32px] rounded-full bg-[#ffffff0f] backdrop-blur-[20px] border-0 */}
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Tutup Cinta"
            data-testid="btn-close-chat"
            className="inline-flex size-[32px] cursor-pointer items-center justify-center rounded-full border-0 bg-[#ffffff0f] text-[#9fb0c0] backdrop-blur-[20px] transition-colors hover:text-[#f5f7fa]"
          >
            <svg
              className="size-[16px]"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* 19:74 / 37:86: max-h-[240px] (di bawah batas 340px), overflow-y-auto overscroll-contain */}
        <div
          ref={messagesContainerRef}
          data-testid="chat-messages"
          aria-live="polite"
          className="dark-scrollbar flex max-h-[240px] flex-col gap-[12px] overflow-y-auto overscroll-contain px-[2px] md:max-h-[260px]"
        >
          <div className="flex max-w-[94%] flex-col gap-[8px] self-start">
            <p className="break-words text-[14px] leading-[22.75px] font-normal text-[#f5f7fa]">
              Halo! Saya Cinta. Mau tanya tarif kiloan, satuan, atau jadwal jemput hari ini?
            </p>
            <div className="flex flex-wrap gap-[6px]">
              <span className="rounded-full border-0 bg-[#c5d7e826] px-[10px] py-[2px] text-[12px] leading-[16px] font-medium tracking-[0.1px] text-[#c5d7e8]">
                Same Day Tersedia
              </span>
              <span className="rounded-full border-0 bg-[#ffffff12] px-[10px] py-[2px] text-[12px] leading-[16px] font-medium tracking-[0.1px] text-[#f5f7fa]">
                Gratis Jemput
              </span>
            </div>
          </div>

          {messages.map((item) =>
            item.from === 'user' ? (
              <div
                key={item.id}
                className="max-w-[85%] self-end rounded-full border-0 bg-[#ffffff1f] px-[14px] py-[6px] text-[14px] leading-[20px] font-normal text-[#f5f7fa] [overflow-wrap:anywhere] break-words"
              >
                {item.text}
              </div>
            ) : (
              <div
                key={item.id}
                className="flex max-w-[94%] flex-col gap-[8px] self-start"
              >
                <p className="text-[14px] leading-[22.75px] font-normal text-[#f5f7fa] [overflow-wrap:anywhere] break-words">
                  {item.text}
                </p>

                {/* 19:90 / 37:102: h-[28px] px-[14px] py-[6px] rounded-[16px] bg-[#c5d7e8] text-[#0f172a] border-0 */}
                {item.preset && (
                  <button
                    type="button"
                    data-testid="btn-chat-autofill"
                    onClick={() => onAutofillOrder?.(item.preset)}
                    className="inline-flex h-[28px] cursor-pointer items-center gap-[6px] self-start rounded-[16px] border-0 bg-[#c5d7e8] px-[14px] py-[6px] text-[12px] leading-[16px] font-semibold tracking-[0.1px] text-[#0f172a] transition-opacity hover:opacity-90"
                  >
                    <span>Isi Form Otomatis</span>
                    <span aria-hidden="true">→</span>
                  </button>
                )}
              </div>
            ),
          )}

          {loading && (
            <div
              data-testid="chat-loading"
              className="self-start text-[12px] leading-[16px] font-medium text-[#9fb0c0]"
            >
              Cinta sedang menjawab...
            </div>
          )}
        </div>

        {error && (
          <div
            role="alert"
            data-testid="chat-error-banner"
            className="rose-glass-alert flex items-start gap-2 rounded-[16px] border-0 px-3.5 py-2.5 text-[#fca5a5]"
          >
            <svg
              className="mt-0.5 size-4 shrink-0"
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
            <p className="min-w-0 break-words text-[12px] leading-[16px] font-medium">{error}</p>
          </div>
        )}
      </aside>

      {/* Spotlight Dock: Quick Replies (15:61 / 36:73) + Spotlight Bar (15:68 / 36:80) + Mobile WA (15:79) */}
      <div className="flex w-full flex-col items-center gap-[10px]">
        <div className="flex flex-wrap items-center justify-center gap-[6px] md:gap-[8px]">
          {QUICK_REPLIES.map((chip) => (
            <button
              key={chip.key}
              type="button"
              data-testid={chip.testId}
              disabled={loading}
              onClick={() => sendMessageText(chip.prompt, { fromQuickReply: true })}
              className="cursor-pointer rounded-full border-0 bg-[#151c23e6] px-[12px] py-[4px] text-[12px] leading-[16px] font-medium tracking-[0.1px] text-[#f5f7fa] transition-colors hover:bg-white/[0.14] disabled:cursor-not-allowed disabled:opacity-60 md:px-[14px] md:py-[6px]"
            >
              {chip.label}
            </button>
          ))}
        </div>

        <form
          onSubmit={handleSubmit}
          className="glass-popover flex h-[52px] w-full items-center gap-[8px] rounded-full border-0 py-[6px] pr-[6px] pl-[12px] md:h-[56px] md:gap-[10px] md:pl-[16px]"
        >
          <span className="flex size-[32px] shrink-0 items-center justify-center rounded-full bg-[#c5d7e826] text-[#c5d7e8]">
            <SparkleIcon className="size-[20px]" />
          </span>
          <input
            type="text"
            aria-label="Pesan untuk chatbot"
            data-testid="chat-input"
            maxLength={500}
            value={text}
            onFocus={() => setIsOpen(true)}
            onChange={(event) => {
              setText(event.target.value);
              if (!isOpen) setIsOpen(true);
            }}
            placeholder="Tanya harga atau jadwal jemput..."
            className="h-[36px] min-w-0 flex-1 border-0 bg-transparent px-[8px] text-[16px] font-normal text-[#f5f7fa] placeholder:text-[#5e6d7c] focus:outline-none md:h-[40px] md:px-[12px]"
          />
          <button
            type="submit"
            aria-label="Kirim pertanyaan"
            data-testid="chat-send"
            disabled={loading || !text.trim()}
            className="inline-flex size-[40px] shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-[#c5d7e8] text-[#0f172a] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 md:size-[44px]"
          >
            <svg
              className="size-[16px]"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4.5 10.5L12 3m0 0l7.5 7.5M12 3v18"
              />
            </svg>
          </button>
        </form>

        {/* 15:79: Mobile WhatsApp pill (Desktop sudah memiliki WhatsApp di Top Header 36:17) */}
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="btn-chat-whatsapp"
          className="inline-flex h-[44px] min-h-[44px] w-full items-center justify-center rounded-full border-0 bg-[#ffffff0f] px-5 text-[14px] leading-[20px] font-medium text-[#f5f7fa] backdrop-blur-[20px] transition-colors hover:bg-white/10 lg:hidden"
        >
          Chat Admin via WhatsApp
        </a>
      </div>
    </section>
  );
}
