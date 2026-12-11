import { useState } from 'react';
import { useNavigate } from 'react-router';

import tasLaundrySilver from '../assets/tas-laundry-silver.png';
import { BUSINESS, SERVICE_GROUPS } from '../lib/catalog.js';
import { DEFAULT_SERVICE_SELECTION } from '../lib/serviceCatalogUi.js';

const catalogPriceMap = new Map(
  SERVICE_GROUPS.flatMap((group) =>
    group.items.map((item) => [
      item.name,
      {
        price: item.price,
        unit: item.unit ?? group.unit,
      },
    ]),
  ),
);

function getPriceParts(serviceName) {
  const entry = catalogPriceMap.get(serviceName);
  if (!entry || entry.price === null) {
    return { amount: 'Via Admin', unit: '' };
  }
  return {
    amount: `Rp${entry.price.toLocaleString('id-ID')}`,
    unit: `/${entry.unit}`,
  };
}

const KILOAN_SPEED_OPTIONS = [
  {
    key: '3-hari',
    label: '3 Hari',
    serviceName: 'Cuci setrika kiloan 3 hari',
    subtitle: 'Estimasi 3 hari (Reguler)',
  },
  {
    key: '2-hari',
    label: '2 Hari',
    serviceName: 'Cuci setrika kiloan 2 hari',
    subtitle: 'Estimasi 2 hari',
  },
  {
    key: '1-hari',
    label: '1 Hari',
    serviceName: 'Cuci setrika kiloan 1 hari',
    subtitle: 'Estimasi 1 hari',
  },
  {
    key: 'same-day',
    label: 'Same Day',
    serviceName: 'Cuci setrika kiloan same day',
    subtitle: 'Maks. order 13.00 WIB (Senin–Sabtu)',
  },
];

const KILOAN_ADMIN_CARDS = [
  {
    key: 'cuci-lipat',
    title: 'Cuci Lipat',
    serviceName: 'Cuci lipat',
    waText: 'Halo Admin Cinta Laundry, saya ingin tanya tarif dan estimasi layanan Cuci Lipat.',
  },
  {
    key: 'setrika-saja',
    title: 'Setrika Saja',
    serviceName: 'Setrika saja',
    waText: 'Halo Admin Cinta Laundry, saya ingin tanya tarif dan estimasi layanan Setrika Saja.',
  },
];

const SATUAN_CATALOG_CARDS = [
  {
    key: 'kemeja',
    titleMobile: 'Kemeja',
    titleDesktop: 'Kemeja',
    tiers: [
      { key: '3-hari', label: '3 Hari', serviceName: 'Kemeja 3 hari', subtitle: 'Estimasi 3 hari' },
      { key: '2-hari', label: '2 Hari', serviceName: 'Kemeja 2 hari', subtitle: 'Estimasi 2 hari' },
      { key: '1-hari', label: '1 Hari', serviceName: 'Kemeja 1 hari', subtitle: 'Estimasi 1 hari' },
    ],
  },
  {
    key: 'jaket',
    titleMobile: 'Jaket / Hoodie / Sweater',
    titleDesktop: 'Jaket / Hoodie / Sweater',
    tiers: [
      {
        key: '3-hari',
        label: '3 Hari',
        serviceName: 'Jaket/hoodie/sweater 3 hari',
        subtitle: 'Estimasi 3 hari',
      },
      {
        key: '2-hari',
        label: '2 Hari',
        serviceName: 'Jaket/hoodie/sweater 2 hari',
        subtitle: 'Estimasi 2 hari',
      },
      {
        key: '1-hari',
        label: '1 Hari',
        serviceName: 'Jaket/hoodie/sweater 1 hari',
        subtitle: 'Estimasi 1 hari',
      },
    ],
  },
  {
    key: 'baju-satuan',
    titleMobile: 'Baju Satuan',
    titleDesktop: 'Baju Satuan',
    tiers: [
      {
        key: '3-hari',
        label: '3 Hari',
        serviceName: 'Baju satuan 3 hari',
        subtitle: 'Estimasi 3 hari',
      },
    ],
  },
  {
    key: 'celana',
    titleMobile: 'Celana Bahan / Jeans',
    titleDesktop: 'Celana Bahan / Jeans',
    tiers: [
      {
        key: '3-hari',
        label: '3 Hari',
        serviceName: 'Celana bahan/jeans 3 hari',
        subtitle: 'Estimasi 3 hari',
      },
    ],
  },
  {
    key: 'jas',
    eyebrowDesktop: 'Formal',
    eyebrowHighlight: false,
    titleMobile: 'Jas / Almamater',
    titleDesktop: 'Jas / Almamater',
    tiers: [
      {
        key: '3-hari',
        label: '3 Hari',
        serviceName: 'Jas/almamater 3 hari',
        subtitle: 'Estimasi 3 hari',
      },
    ],
  },
  {
    key: 'profesi',
    eyebrowDesktop: 'Seragam',
    eyebrowHighlight: false,
    titleMobile: 'Paket Baju Profesi',
    titleDesktop: 'Paket Baju Profesi',
    tiers: [
      {
        key: '3-hari',
        label: '3 Hari',
        serviceName: 'Paket baju profesi 3 hari',
        subtitle: 'Estimasi 3 hari',
      },
    ],
  },
  {
    key: 'jas-tebal',
    eyebrowDesktop: 'Eksklusif',
    eyebrowHighlight: true,
    titleMobile: 'Jas Tebal / Pengantin',
    titleDesktop: 'Jas Tebal / Jas Pengantin',
    tiers: [
      {
        key: '4-hari',
        label: '4 Hari',
        serviceName: 'Jas tebal/jas pengantin 4 hari',
        subtitleMobile: 'Estimasi 4 hari',
        subtitleDesktop: 'Estimasi 4 hari — penanganan khusus bahan tebal & busana acara.',
      },
    ],
  },
];

export default function ServicesPage({ initialCategory = null }) {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [kiloanTier, setKiloanTier] = useState('3-hari');
  const [satuanTiers, setSatuanTiers] = useState({
    kemeja: '3-hari',
    jaket: '3-hari',
  });

  const activeKiloanOption =
    KILOAN_SPEED_OPTIONS.find((item) => item.key === kiloanTier) ?? KILOAN_SPEED_OPTIONS[0];
  const kiloanPrice = getPriceParts(activeKiloanOption.serviceName);

  function toggleCategory(category) {
    setActiveCategory((current) => (current === category ? null : category));
  }

  function handleSelectSatuanTier(cardKey, tierKey) {
    setSatuanTiers((current) => ({ ...current, [cardKey]: tierKey }));
  }

  function handleOrderKiloan() {
    navigate('/', {
      state: {
        orderPreset: {
          ...DEFAULT_SERVICE_SELECTION,
          category: 'kiloan',
          kiloanType: 'cuci-setrika',
          kiloanTier: activeKiloanOption.key,
        },
      },
    });
  }

  function handleOrderSatuan(cardKey, tierKey) {
    navigate('/', {
      state: {
        orderPreset: {
          ...DEFAULT_SERVICE_SELECTION,
          category: 'satuan',
          satuanKey: cardKey,
          satuanTier: tierKey,
        },
      },
    });
  }

  return (
    <div
      data-testid="services-page-container"
      className="mx-auto flex w-full max-w-[390px] flex-col gap-[24px] px-[20px] pt-[12px] pb-32 lg:max-w-[1152px] lg:gap-[40px] lg:px-[32px] lg:pt-[40px] lg:pb-[80px]"
    >
      {/* Heading 1 — 197:15 Mobile (28px/34px -0.7px) & 202:26 Desktop (36px/44px -0.9px) */}
      <section className="flex w-full flex-col items-center">
        <h1 className="text-center text-[28px] leading-[34px] font-semibold tracking-[-0.7px] text-[#f5f7fa] lg:text-[36px] lg:leading-[44px] lg:tracking-[-0.9px]">
          Layanan &amp; Harga
        </h1>
      </section>

      {/* Kategori Layanan — Mobile Vertical Accordion (197:17/198:17/200:17) & Desktop 2-Col + Full-Width Panel (202:28/203:28/205:28) */}
      <section
        aria-label="Pilih kategori layanan"
        className="flex w-full flex-col gap-[20px] pt-[8px] lg:grid lg:grid-cols-2 lg:gap-x-[32px] lg:gap-y-[40px] lg:pt-0"
      >
        {/* Trigger: Kiloan */}
        <button
          type="button"
          data-testid="harga-folder-kiloan"
          aria-expanded={activeCategory === 'kiloan'}
          aria-controls="harga-kiloan-panel"
          onClick={() => toggleCategory('kiloan')}
          className="order-1 flex w-full cursor-pointer flex-col items-center justify-center rounded-[24px] border-0 bg-transparent p-0 text-center lg:order-1"
        >
          <div
            className={`relative aspect-[350/264.922] w-full max-w-[350px] transition-opacity duration-200 lg:aspect-auto lg:h-[396px] lg:max-w-none ${
              activeCategory === 'satuan' ? 'opacity-55' : 'opacity-100'
            }`}
          >
            <img
              src={tasLaundrySilver}
              alt="Tas Laundry Kiloan"
              className="pointer-events-none size-full object-cover select-none lg:object-contain"
            />
          </div>
          <div className="flex h-[46px] w-full items-center justify-center pt-[12px] lg:h-[60px] lg:pt-[16px]">
            <h2 className="text-[28px] leading-[34px] font-semibold tracking-[-0.7px] text-[#f5f7fa] lg:text-[36px] lg:leading-[44px] lg:tracking-[-0.9px]">
              Kiloan
            </h2>
          </div>
          {activeCategory === null && (
            <div className="hidden h-[26px] w-full items-center justify-center pt-[6px] lg:flex">
              <p className="text-center text-[14px] leading-[20px] font-normal text-[#9fb0c0]">
                Ketuk untuk melihat daftar harga
              </p>
            </div>
          )}
        </button>

        {/* Trigger: Satuan */}
        <button
          type="button"
          data-testid="harga-folder-satuan"
          aria-expanded={activeCategory === 'satuan'}
          aria-controls="harga-satuan-panel"
          onClick={() => toggleCategory('satuan')}
          className={`${
            activeCategory === 'kiloan' ? 'order-3' : 'order-2'
          } flex w-full cursor-pointer flex-col items-center justify-center rounded-[24px] border-0 bg-transparent p-0 text-center lg:order-2`}
        >
          <div className="flex w-full items-center justify-center lg:h-[396px] lg:items-end">
            <div
              className={`relative aspect-[259/196.047] w-[74%] max-w-[259px] transition-opacity duration-200 lg:aspect-auto lg:h-[285.109px] lg:w-[380.156px] lg:max-w-full ${
                activeCategory === 'kiloan' ? 'opacity-55' : 'opacity-100'
              }`}
            >
              <img
                src={tasLaundrySilver}
                alt="Tas Laundry Satuan"
                className="pointer-events-none size-full object-cover select-none lg:object-contain"
              />
            </div>
          </div>
          <div className="flex h-[46px] w-full items-center justify-center pt-[12px] lg:h-[60px] lg:pt-[16px]">
            <h2 className="text-[28px] leading-[34px] font-semibold tracking-[-0.7px] text-[#f5f7fa] lg:text-[36px] lg:leading-[44px] lg:tracking-[-0.9px]">
              Satuan
            </h2>
          </div>
          {activeCategory === null && (
            <div className="hidden h-[26px] w-full items-center justify-center pt-[6px] lg:flex">
              <p className="text-center text-[14px] leading-[20px] font-normal text-[#9fb0c0]">
                Ketuk untuk melihat daftar harga
              </p>
            </div>
          )}
        </button>

        {/* Expanded Panel: Kiloan (198:26 Mobile & 203:44 Desktop) */}
        {activeCategory === 'kiloan' && (
          <div
            id="harga-kiloan-panel"
            data-testid="harga-kiloan-panel"
            className="order-2 -mt-[4px] flex w-full flex-col gap-[16px] lg:order-3 lg:col-span-2 lg:mt-0 lg:gap-[20px]"
          >
            <header className="flex w-full items-end justify-between px-[2px] lg:px-[4px]">
              <h2 className="hidden text-[22px] leading-[28px] font-semibold tracking-[-0.55px] text-[#f5f7fa] lg:block">
                Laundry Kiloan
              </h2>
              <p className="text-[12px] leading-[16px] font-medium tracking-[0.1px] text-[#9fb0c0]">
                <span className="lg:hidden">Same Day maks. 13.00</span>
                <span className="hidden lg:inline">Same Day maks. 13.00 WIB (Senin–Sabtu)</span>
              </p>
            </header>

            <div className="flex w-full flex-col gap-[16px] lg:gap-[20px]">
              {/* Featured Card: Cuci Setrika Kiloan (198:32 Mobile & 203:54 Desktop) */}
              <article
                data-testid="card-cuci-setrika-kiloan"
                className="flex w-full flex-col gap-[16px] rounded-[24px] border-0 p-[20px] shadow-[0px_20px_44px_0px_rgba(0,0,0,0.3)] backdrop-blur-[26px] lg:gap-[32px] lg:rounded-[28px] lg:p-[32px] lg:shadow-[0px_24px_54px_0px_rgba(0,0,0,0.3)] lg:backdrop-blur-[28px]"
                style={{
                  backgroundImage:
                    'linear-gradient(165deg, rgba(168, 200, 225, 0.09) 8.49%, rgba(255, 255, 255, 0.04) 91.51%)',
                }}
              >
                <div className="flex w-full flex-col gap-[16px] lg:flex-row lg:items-start lg:justify-between">
                  <div className="flex flex-col gap-[4px]">
                    <h3 className="text-[22px] leading-[28px] font-semibold tracking-[-0.55px] text-[#f5f7fa]">
                      Cuci Setrika Kiloan
                    </h3>
                    <p className="break-words text-[14px] leading-[20px] font-normal text-[#9fb0c0]">
                      {activeKiloanOption.subtitle}
                    </p>
                  </div>

                  <div
                    role="tablist"
                    aria-label="Kecepatan cuci setrika kiloan"
                    className="grid w-full grid-cols-4 gap-[4px] rounded-full border-0 bg-[#ffffff0f] p-[4px] backdrop-blur-[20px] lg:w-auto lg:grid-cols-[repeat(4,88px)]"
                  >
                    {KILOAN_SPEED_OPTIONS.map((option) => {
                      const isActive = option.key === activeKiloanOption.key;
                      return (
                        <button
                          key={option.key}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          data-testid={`harga-tier-cuci-setrika-${option.key}`}
                          onClick={() => setKiloanTier(option.key)}
                          className={`flex h-[28px] cursor-pointer items-center justify-center rounded-full border-0 px-1 py-[6px] text-center text-[12px] leading-[16px] font-medium tracking-[0.1px] transition-colors lg:px-[16px] ${
                            isActive
                              ? 'bg-[#c5d7e8] text-[#0f172a]'
                              : 'bg-transparent text-[#9fb0c0] hover:text-[#f5f7fa]'
                          }`}
                        >
                          {option.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex w-full items-center justify-between pt-[4px] lg:pt-[8px]">
                  <p
                    data-testid="harga-price-cuci-setrika"
                    className="font-semibold tracking-[-0.2px] text-[#f5f7fa] lg:tracking-[-0.4px]"
                  >
                    <span className="text-[22px] leading-[28px] lg:text-[30px] lg:leading-[38px]">
                      {kiloanPrice.amount}
                    </span>
                    <span className="text-[14px] leading-[20px] font-normal text-[#9fb0c0]">
                      {kiloanPrice.unit}
                    </span>
                  </p>

                  <button
                    type="button"
                    data-testid="harga-pesan-cuci-setrika"
                    onClick={handleOrderKiloan}
                    className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full border-0 bg-[#c5d7e8] px-[24px] text-[14px] leading-[20px] font-medium text-[#0f172a] transition-opacity hover:opacity-90"
                  >
                    Pesan
                  </button>
                </div>
              </article>

              {/* Via Admin Cards: Cuci Lipat & Setrika Saja (198:55, 198:68 Mobile & 203:77, 203:89 Desktop) */}
              {KILOAN_ADMIN_CARDS.map((card) => (
                <article
                  key={card.key}
                  data-testid={`card-${card.key}`}
                  className="flex w-full flex-col gap-[16px] rounded-[24px] border-0 bg-[#ffffff0a] p-[20px] shadow-[0px_16px_38px_0px_rgba(0,0,0,0.26)] backdrop-blur-[26px] lg:gap-[32px] lg:rounded-[28px] lg:p-[32px] lg:shadow-[0px_20px_48px_0px_rgba(0,0,0,0.26)] lg:backdrop-blur-[28px]"
                >
                  <div className="flex flex-col gap-[4px]">
                    <h3 className="text-[18px] leading-[24px] font-semibold tracking-[-0.45px] text-[#f5f7fa] lg:text-[22px] lg:leading-[28px] lg:tracking-[-0.55px]">
                      {card.title}
                    </h3>
                    <p className="hidden text-[14px] leading-[20px] font-normal text-[#9fb0c0] lg:block">
                      Estimasi via Admin
                    </p>
                  </div>

                  <div className="flex w-full items-center justify-between pt-[4px] lg:pt-[8px]">
                    <div className="flex flex-col items-start">
                      <p className="text-[18px] leading-[24px] font-semibold tracking-[-0.1px] text-[#f5f7fa] lg:text-[22px] lg:leading-[28px] lg:tracking-[-0.2px] lg:text-[#9fb0c0]">
                        Via Admin
                      </p>
                      <p className="text-[12px] leading-[16px] font-medium tracking-[0.1px] text-[#9fb0c0] lg:hidden">
                        Estimasi via admin
                      </p>
                    </div>

                    <a
                      href={`${BUSINESS.whatsapp.url}?text=${encodeURIComponent(card.waText)}`}
                      target="_blank"
                      rel="noreferrer"
                      data-testid={`harga-wa-${card.key}`}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-full border-0 bg-[#ffffff0f] px-[20px] text-[12px] leading-[16px] font-medium tracking-[0.1px] text-[#f5f7fa] backdrop-blur-[20px] transition-colors hover:bg-[#ffffff1a] lg:px-[24px]"
                    >
                      Tanya Admin
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* Expanded Panel: Satuan (200:35 Mobile & 205:44 Desktop) */}
        {activeCategory === 'satuan' && (
          <div
            id="harga-satuan-panel"
            data-testid="harga-satuan-panel"
            className="order-3 -mt-[4px] flex w-full flex-col gap-[16px] lg:order-3 lg:col-span-2 lg:mt-0 lg:gap-[20px]"
          >
            <header className="hidden w-full items-end justify-between px-[4px] lg:flex">
              <h2 className="text-[22px] leading-[28px] font-semibold tracking-[-0.55px] text-[#f5f7fa]">
                Laundry Satuan
              </h2>
              <p className="text-[12px] leading-[16px] font-medium tracking-[0.1px] text-[#9fb0c0]">
                11 layanan satuan
              </p>
            </header>

            <div className="flex w-full flex-col gap-[16px] lg:gap-[20px]">
              {SATUAN_CATALOG_CARDS.map((card) => {
                const selectedTierKey = satuanTiers[card.key] ?? card.tiers[0].key;
                const activeTier =
                  card.tiers.find((tier) => tier.key === selectedTierKey) ?? card.tiers[0];
                const price = getPriceParts(activeTier.serviceName);
                const hasMultipleTiers = card.tiers.length > 1;

                return (
                  <article
                    key={card.key}
                    data-testid={`card-satuan-${card.key}`}
                    className="flex w-full flex-col gap-[16px] rounded-[24px] border-0 bg-[#ffffff0a] p-[20px] shadow-[0px_16px_38px_0px_rgba(0,0,0,0.26)] backdrop-blur-[26px] lg:gap-[32px] lg:rounded-[28px] lg:p-[32px] lg:shadow-[0px_20px_48px_0px_rgba(0,0,0,0.26)] lg:backdrop-blur-[28px]"
                  >
                    <div
                      className={`flex w-full flex-col gap-[16px] ${
                        hasMultipleTiers ? 'lg:flex-row lg:items-start lg:justify-between' : ''
                      }`}
                    >
                      <div className="flex flex-col gap-[4px]">
                        {card.eyebrowDesktop && (
                          <p
                            className={`hidden text-[12px] leading-[16px] font-medium tracking-[0.6px] uppercase lg:block ${
                              card.eyebrowHighlight ? 'text-[#c5d7e8]' : 'text-[#9fb0c0]'
                            }`}
                          >
                            {card.eyebrowDesktop}
                          </p>
                        )}
                        <h3 className="break-words text-[18px] leading-[24px] font-semibold tracking-[-0.45px] text-[#f5f7fa] lg:text-[22px] lg:leading-[28px] lg:tracking-[-0.55px]">
                          <span className="lg:hidden">{card.titleMobile}</span>
                          <span className="hidden lg:inline">{card.titleDesktop}</span>
                        </h3>
                        {activeTier.subtitleDesktop ? (
                          <p className="break-words text-[14px] leading-[20px] font-normal text-[#9fb0c0]">
                            <span className="lg:hidden">{activeTier.subtitleMobile}</span>
                            <span className="hidden lg:inline">{activeTier.subtitleDesktop}</span>
                          </p>
                        ) : (
                          <p className="break-words text-[14px] leading-[20px] font-normal text-[#9fb0c0]">
                            {activeTier.subtitle}
                          </p>
                        )}
                      </div>

                      {hasMultipleTiers && (
                        <div
                          role="tablist"
                          aria-label={`Kecepatan ${card.titleDesktop.toLowerCase()}`}
                          className="grid w-full grid-cols-3 gap-[4px] rounded-full border-0 bg-[#ffffff0f] p-[4px] backdrop-blur-[20px] lg:flex lg:w-auto lg:items-center"
                        >
                          {card.tiers.map((tier) => {
                            const isActive = tier.key === activeTier.key;
                            return (
                              <button
                                key={tier.key}
                                type="button"
                                role="tab"
                                aria-selected={isActive}
                                data-testid={`harga-tier-${card.key}-${tier.key}`}
                                onClick={() => handleSelectSatuanTier(card.key, tier.key)}
                                className={`flex h-[28px] cursor-pointer items-center justify-center rounded-full border-0 px-2 py-[6px] text-center text-[12px] leading-[16px] font-medium tracking-[0.1px] transition-colors lg:px-[16px] ${
                                  isActive
                                    ? 'bg-[#c5d7e8] text-[#0f172a]'
                                    : 'bg-transparent text-[#9fb0c0] hover:text-[#f5f7fa]'
                                }`}
                              >
                                {tier.label}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    <div className="flex w-full items-center justify-between pt-[4px] lg:pt-[8px]">
                      <p
                        data-testid={`harga-price-${card.key}`}
                        className="font-semibold tracking-[-0.2px] text-[#f5f7fa] lg:tracking-[-0.4px]"
                      >
                        <span className="text-[22px] leading-[28px] lg:text-[30px] lg:leading-[38px]">
                          {price.amount}
                        </span>
                        <span className="text-[14px] leading-[20px] font-normal text-[#9fb0c0]">
                          {price.unit}
                        </span>
                      </p>

                      <button
                        type="button"
                        data-testid={`harga-pesan-${card.key}`}
                        onClick={() => handleOrderSatuan(card.key, activeTier.key)}
                        className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full border-0 bg-[#c5d7e8] px-[24px] text-[14px] leading-[20px] font-medium text-[#0f172a] transition-opacity hover:opacity-90"
                      >
                        Pesan
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Mobile Helper Caption when collapsed (197:36) */}
      {activeCategory === null && (
        <p className="-mt-[8px] text-center text-[12px] leading-[16px] font-medium tracking-[0.1px] text-[#9fb0c0] lg:hidden">
          Ketuk untuk melihat daftar harga
        </p>
      )}
    </div>
  );
}
