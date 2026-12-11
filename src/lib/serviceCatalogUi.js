import { formatPrice, SERVICE_GROUPS } from './catalog.js';

const catalogMap = new Map(
  SERVICE_GROUPS.flatMap((group) =>
    group.items.map((item) => [
      item.name,
      { ...item, unit: item.unit ?? group.unit },
    ]),
  ),
);

function priceOf(serviceName) {
  const found = catalogMap.get(serviceName);
  if (!found) return 'Tanya admin';
  return formatPrice(found.price, found.unit);
}

export const KILOAN_TYPES = [
  {
    key: 'cuci-setrika',
    label: 'Cuci Setrika',
    testId: 'service-cuci-setrika',
    viaAdmin: false,
    tiers: [
      {
        key: '3-hari',
        label: '3 Hari',
        testId: 'tier-3-hari',
        serviceName: 'Cuci setrika kiloan 3 hari',
        priceLabel: priceOf('Cuci setrika kiloan 3 hari'),
        note: 'Reguler · 3 hari kerja',
        summaryService: 'Cuci Setrika Kiloan',
        summaryEst: '3 Hari',
      },
      {
        key: '2-hari',
        label: '2 Hari',
        testId: 'tier-2-hari',
        serviceName: 'Cuci setrika kiloan 2 hari',
        priceLabel: priceOf('Cuci setrika kiloan 2 hari'),
        note: 'Cepat · 2 hari kerja',
        summaryService: 'Cuci Setrika Kiloan',
        summaryEst: '2 Hari',
      },
      {
        key: '1-hari',
        label: '1 Hari',
        testId: 'tier-1-hari',
        serviceName: 'Cuci setrika kiloan 1 hari',
        priceLabel: priceOf('Cuci setrika kiloan 1 hari'),
        note: 'Kilat · 1 hari kerja',
        summaryService: 'Cuci Setrika Kiloan',
        summaryEst: '1 Hari',
      },
      {
        key: 'same-day',
        label: 'Same Day',
        testId: 'tier-same-day',
        serviceName: 'Cuci setrika kiloan same day',
        priceLabel: priceOf('Cuci setrika kiloan same day'),
        note: 'Maks. order 13.00 WIB (Senin–Sabtu)',
        sameDay: true,
        summaryService: 'Cuci Setrika Kiloan',
        summaryEst: 'Same Day',
      },
    ],
  },
  {
    key: 'cuci-lipat',
    label: 'Cuci Lipat',
    testId: 'service-cuci-lipat',
    viaAdmin: true,
    serviceName: 'Cuci lipat',
    note: 'Estimasi & tarif via admin',
    summaryService: 'Cuci Lipat Kiloan',
    summaryEst: 'Via Admin',
  },
  {
    key: 'setrika-saja',
    label: 'Setrika Saja',
    testId: 'service-setrika-saja',
    viaAdmin: true,
    serviceName: 'Setrika saja',
    note: 'Estimasi & tarif via admin',
    summaryService: 'Setrika Saja Kiloan',
    summaryEst: 'Via Admin',
  },
];

export const SATUAN_ITEMS = [
  {
    key: 'kemeja',
    label: 'Kemeja',
    testId: 'satuan-kemeja',
    summaryService: 'Kemeja (Satuan)',
    tiers: [
      {
        key: '3-hari',
        label: '3 Hari',
        serviceName: 'Kemeja 3 hari',
        priceLabel: priceOf('Kemeja 3 hari'),
        summaryEst: '3 Hari',
      },
      {
        key: '2-hari',
        label: '2 Hari',
        serviceName: 'Kemeja 2 hari',
        priceLabel: priceOf('Kemeja 2 hari'),
        summaryEst: '2 Hari',
      },
      {
        key: '1-hari',
        label: '1 Hari',
        serviceName: 'Kemeja 1 hari',
        priceLabel: priceOf('Kemeja 1 hari'),
        summaryEst: '1 Hari',
      },
    ],
  },
  {
    key: 'jaket',
    label: 'Jaket / Hoodie',
    testId: 'satuan-jaket',
    summaryService: 'Jaket / Hoodie (Satuan)',
    tiers: [
      {
        key: '3-hari',
        label: '3 Hari',
        serviceName: 'Jaket/hoodie/sweater 3 hari',
        priceLabel: priceOf('Jaket/hoodie/sweater 3 hari'),
        summaryEst: '3 Hari',
      },
      {
        key: '2-hari',
        label: '2 Hari',
        serviceName: 'Jaket/hoodie/sweater 2 hari',
        priceLabel: priceOf('Jaket/hoodie/sweater 2 hari'),
        summaryEst: '2 Hari',
      },
      {
        key: '1-hari',
        label: '1 Hari',
        serviceName: 'Jaket/hoodie/sweater 1 hari',
        priceLabel: priceOf('Jaket/hoodie/sweater 1 hari'),
        summaryEst: '1 Hari',
      },
    ],
  },
  {
    key: 'baju-satuan',
    label: 'Baju Satuan',
    testId: 'satuan-baju-satuan',
    summaryService: 'Baju Satuan',
    tiers: [
      {
        key: '3-hari',
        label: '3 Hari',
        serviceName: 'Baju satuan 3 hari',
        priceLabel: priceOf('Baju satuan 3 hari'),
        summaryEst: '3 Hari',
      },
    ],
  },
  {
    key: 'celana',
    label: 'Celana / Jeans',
    testId: 'satuan-celana',
    summaryService: 'Celana / Jeans (Satuan)',
    tiers: [
      {
        key: '3-hari',
        label: '3 Hari',
        serviceName: 'Celana bahan/jeans 3 hari',
        priceLabel: priceOf('Celana bahan/jeans 3 hari'),
        summaryEst: '3 Hari',
      },
    ],
  },
  {
    key: 'jas',
    label: 'Jas / Almamater',
    testId: 'satuan-jas',
    summaryService: 'Jas / Almamater',
    tiers: [
      {
        key: '3-hari',
        label: '3 Hari',
        serviceName: 'Jas/almamater 3 hari',
        priceLabel: priceOf('Jas/almamater 3 hari'),
        summaryEst: '3 Hari',
      },
    ],
  },
  {
    key: 'profesi',
    label: 'Paket Baju Profesi',
    testId: 'satuan-profesi',
    summaryService: 'Paket Baju Profesi',
    tiers: [
      {
        key: '3-hari',
        label: '3 Hari',
        serviceName: 'Paket baju profesi 3 hari',
        priceLabel: priceOf('Paket baju profesi 3 hari'),
        summaryEst: '3 Hari',
      },
    ],
  },
  {
    key: 'jas-tebal',
    label: 'Jas Tebal / Jas Pengantin',
    testId: 'satuan-jas-tebal',
    fullWidth: true,
    summaryService: 'Jas Tebal / Jas Pengantin',
    tiers: [
      {
        key: '4-hari',
        label: '4 Hari',
        serviceName: 'Jas tebal/jas pengantin 4 hari',
        priceLabel: priceOf('Jas tebal/jas pengantin 4 hari'),
        summaryEst: '4 Hari',
      },
    ],
  },
];

export const DEFAULT_SERVICE_SELECTION = {
  category: 'kiloan',
  kiloanType: 'cuci-setrika',
  kiloanTier: '3-hari',
  satuanKey: 'kemeja',
  satuanTier: '1-hari',
};

export function resolveServiceSelection(selection = DEFAULT_SERVICE_SELECTION) {
  if (selection.category === 'satuan') {
    const item =
      SATUAN_ITEMS.find((entry) => entry.key === selection.satuanKey) ?? SATUAN_ITEMS[0];
    const tier =
      item.tiers.find((entry) => entry.key === selection.satuanTier) ??
      item.tiers[item.tiers.length - 1];

    return {
      serviceName: tier.serviceName,
      sameDay: false,
      viaAdmin: false,
      activeLabel: item.label,
      priceLabel: tier.priceLabel,
      note:
        item.tiers.length > 1
          ? 'Pilih kecepatan layanan'
          : `Estimasi tetap · ${tier.label.toLowerCase()}`,
      summaryService: item.summaryService,
      summaryEst: tier.summaryEst,
    };
  }

  const kiloan =
    KILOAN_TYPES.find((entry) => entry.key === selection.kiloanType) ?? KILOAN_TYPES[0];

  if (kiloan.viaAdmin) {
    return {
      serviceName: kiloan.serviceName,
      sameDay: false,
      viaAdmin: true,
      activeLabel: kiloan.label,
      priceLabel: 'Via Admin',
      note: kiloan.note,
      summaryService: kiloan.summaryService,
      summaryEst: kiloan.summaryEst,
    };
  }

  const tier =
    kiloan.tiers.find((entry) => entry.key === selection.kiloanTier) ?? kiloan.tiers[0];

  return {
    serviceName: tier.serviceName,
    sameDay: Boolean(tier.sameDay),
    viaAdmin: false,
    activeLabel: `${kiloan.label} (${tier.label})`,
    priceLabel: tier.priceLabel,
    note: tier.note,
    summaryService: tier.summaryService,
    summaryEst: tier.summaryEst,
  };
}

export function describeServiceSummary(serviceName = '', sameDay = false) {
  for (const kiloan of KILOAN_TYPES) {
    if (kiloan.viaAdmin && kiloan.serviceName === serviceName) {
      return {
        summaryService: kiloan.summaryService,
        summaryEst: kiloan.summaryEst,
      };
    }
    for (const tier of kiloan.tiers ?? []) {
      if (tier.serviceName === serviceName) {
        return {
          summaryService: tier.summaryService,
          summaryEst: tier.summaryEst,
        };
      }
    }
  }

  for (const item of SATUAN_ITEMS) {
    for (const tier of item.tiers) {
      if (tier.serviceName === serviceName) {
        return {
          summaryService: item.summaryService,
          summaryEst: tier.summaryEst,
        };
      }
    }
  }

  return {
    summaryService: serviceName || 'Laundry',
    summaryEst: sameDay ? 'Same Day' : 'Reguler',
  };
}

export function formatOrderCode(id = '') {
  const clean = String(id).replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  const suffix = clean.slice(0, 4) || '2049';
  return `#CL-${suffix}`;
}

export function inferPresetFromChat(userText = '', reply = {}) {
  const intent = reply?.intent ?? '';
  const action = reply?.action ?? '';
  if (intent === 'komplain' || intent === 'status_pesanan') {
    return null;
  }

  const combined = `${userText} ${reply?.answer ?? ''}`;
  const isOrderRelevant =
    action === 'open_order_form' ||
    intent === 'pemesanan' ||
    intent === 'harga' ||
    /same\s*day|kiloan|satuan|cuci|setrika|kemeja|jaket|hoodie|sweater|celana|jeans|jas|almamater|profesi|jemput|pesan|formulir/i.test(
      combined,
    );

  if (!isOrderRelevant) return null;

  // Utamakan teks pertanyaan pengguna untuk menentukan layanan spesifik.
  const source = userText || combined;

  if (/cuci\s*lipat/i.test(source)) {
    return { ...DEFAULT_SERVICE_SELECTION, category: 'kiloan', kiloanType: 'cuci-lipat' };
  }
  if (/setrika\s*saja/i.test(source)) {
    return { ...DEFAULT_SERVICE_SELECTION, category: 'kiloan', kiloanType: 'setrika-saja' };
  }
  if (/jas\s*tebal|pengantin/i.test(source)) {
    return {
      ...DEFAULT_SERVICE_SELECTION,
      category: 'satuan',
      satuanKey: 'jas-tebal',
      satuanTier: '4-hari',
    };
  }
  if (/profesi/i.test(source)) {
    return {
      ...DEFAULT_SERVICE_SELECTION,
      category: 'satuan',
      satuanKey: 'profesi',
      satuanTier: '3-hari',
    };
  }
  if (/\bjas\b|almamater/i.test(source)) {
    return {
      ...DEFAULT_SERVICE_SELECTION,
      category: 'satuan',
      satuanKey: 'jas',
      satuanTier: '3-hari',
    };
  }
  if (/jaket|hoodie|sweater/i.test(source)) {
    const satuanTier = /1\s*hari|kilat/i.test(source)
      ? '1-hari'
      : /2\s*hari/i.test(source)
        ? '2-hari'
        : '3-hari';
    return {
      ...DEFAULT_SERVICE_SELECTION,
      category: 'satuan',
      satuanKey: 'jaket',
      satuanTier,
    };
  }
  if (/kemeja/i.test(source)) {
    const satuanTier = /3\s*hari/i.test(source)
      ? '3-hari'
      : /2\s*hari/i.test(source)
        ? '2-hari'
        : '1-hari';
    return {
      ...DEFAULT_SERVICE_SELECTION,
      category: 'satuan',
      satuanKey: 'kemeja',
      satuanTier,
    };
  }
  if (/celana|jeans/i.test(source)) {
    return {
      ...DEFAULT_SERVICE_SELECTION,
      category: 'satuan',
      satuanKey: 'celana',
      satuanTier: '3-hari',
    };
  }
  if (/baju\s*satuan|\bsatuan\b/i.test(source)) {
    return {
      ...DEFAULT_SERVICE_SELECTION,
      category: 'satuan',
      satuanKey: 'baju-satuan',
      satuanTier: '3-hari',
    };
  }
  if (/same\s*day|hari yang sama|hari ini/i.test(combined)) {
    return {
      ...DEFAULT_SERVICE_SELECTION,
      category: 'kiloan',
      kiloanType: 'cuci-setrika',
      kiloanTier: 'same-day',
    };
  }
  if (/1\s*hari|kilat|besok/i.test(source)) {
    return {
      ...DEFAULT_SERVICE_SELECTION,
      category: 'kiloan',
      kiloanType: 'cuci-setrika',
      kiloanTier: '1-hari',
    };
  }
  if (/2\s*hari/i.test(source)) {
    return {
      ...DEFAULT_SERVICE_SELECTION,
      category: 'kiloan',
      kiloanType: 'cuci-setrika',
      kiloanTier: '2-hari',
    };
  }

  return { ...DEFAULT_SERVICE_SELECTION };
}
