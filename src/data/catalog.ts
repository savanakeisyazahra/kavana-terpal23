export type CategoryFilter =
  | 'Semua'
  | 'Kolam Bulat'
  | 'Kolam Kotak'
  | 'Terpal Lembaran';

export type PondShape = 'bulat' | 'kotak' | 'lembaran';
export type BulatPackage = 'fullset' | 'tanpa-rangka' | 'terpal-saja';

export interface CalculatorPreset {
  shape: PondShape;
  bulatPackage?: BulatPackage;
  diameter?: number;
  length?: number;
  width?: number;
  height?: number;
  materialId?: string;
  includeFrame?: boolean;
  includeDrain?: boolean;
}

export interface ProductVariant {
  id: string;
  label: string;
  dimensions: string;
  price: number;
  stockStatus: 'Tersedia' | 'Pre-Order 2 Hari';
  calculatorPreset?: CalculatorPreset;
}

export interface Product {
  id: string;
  name: string;
  category: Exclude<CategoryFilter, 'Semua'>;
  material: string;
  summary: string;
  description: string;
  image?: string;
  imageAlt: string;
  svgType?: 'bulat-saja' | 'tanpa-rangka';
  defaultCalculatorPreset: CalculatorPreset;
  specs: { label: string; value: string }[];
  variants: ProductVariant[];
}

export interface MaterialSpec {
  id: string;
  shortName: string;
  name: string;
  thickness: string;
  lifespan: string;
  pricePerSqm: number;
  tierLabel: string;
  texture: string;
  bestFor: string;
}

export interface RoundFullsetPreset {
  code: string;
  label: string;
  diameter: number;
  height: number;
  semikaretFullsetPrice: number;
  capacityLiters: number;
}

export interface CartItem {
  cartItemId: string;
  productId: string;
  name: string;
  variantLabel: string;
  unitPrice: number;
  quantity: number;
  customNote?: string;
}

export interface KelengkapanOption {
  id: string;
  label: string;
  extraPrice: number;
  note?: string;
}

export function getKelengkapanOptionsForProduct(product: Product): KelengkapanOption[] {
  if (product.category === 'Terpal Lembaran') {
    return [
      {
        id: 'standar-tali-mata-ayam',
        label: 'LIPAT TALI TAMPAR + MATA AYAM',
        extraPrice: 0,
        note: 'Standar workshop',
      },
      {
        id: 'mata-ayam-rapat',
        label: 'MATA AYAM RAPAT PER 50 CM',
        extraPrice: 15000,
      },
    ];
  }

  const isFullset = product.id.includes('fullset');

  return [
    {
      id: 'tanpa-pembuangan',
      label: 'TANPA PEMBUANGAN',
      extraPrice: 0,
    },
    {
      id: 'pembuangan-keni-l',
      label: 'PEMBUANGAN KENI L',
      extraPrice: isFullset ? 0 : 25000,
      note: isFullset ? 'Termasuk paket' : undefined,
    },
    {
      id: 'pembuangan-drat-1-bawah',
      label: 'PEMBUANGAN DRAT 1" BAWAH',
      extraPrice: isFullset ? 20000 : 35000,
    },
    {
      id: 'pembuangan-atas-bawah',
      label: 'PEMBUANGAN ATAS BAWAH',
      extraPrice: isFullset ? 35000 : 55000,
    },
    {
      id: 'keni-l-filter',
      label: 'KENI L + FILTER',
      extraPrice: isFullset ? 45000 : 65000,
    },
  ];
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  location: string;
  statement: string;
}

export const WHATSAPP_NUMBER = '6283195289724';
export const WHATSAPP_DISPLAY = '+62 831-9528-9724';
export const WHATSAPP_URL = 'https://wa.me/6283195289724';

export const INSTAGRAM_HANDLE = '@_keisyazahra23_';
export const INSTAGRAM_URL =
  'https://www.instagram.com/_keisyazahra23_?knvt=MTBjdmxhOTdqNHViaw==';

export const TIKTOK_HANDLE = '@SavanaCollection';
export const TIKTOK_URL =
  'https://www.tiktok.com/@savanakeisya99?_r=1&_t=ZS-9BtR5AXL93x';

export const WORKSHOP_ADDRESS =
  'Desa Blimbing RT 02 RW 05, Kecamatan Polokarto, Kabupaten Sukoharjo, Provinsi Jawa Tengah';

export const MATERIAL_SPECS: MaterialSpec[] = [
  {
    id: 'a5',
    shortName: 'A5',
    name: 'Terpal Korea A5 Ekonomis',
    thickness: '0.18 mm',
    lifespan: '1 – 1.5 Tahun',
    pricePerSqm: 9500,
    tierLabel: 'Ekonomis',
    texture: 'PE ringan fleksibel, mudah dilipat dan dibawa',
    bestFor: 'Penutup barang, alas jemur, kolam sementara',
  },
  {
    id: 'a8',
    shortName: 'A8',
    name: 'Terpal Korea A8 Standar',
    thickness: '0.22 mm',
    lifespan: '1.5 – 2 Tahun',
    pricePerSqm: 10500,
    tierLabel: 'Standar',
    texture: 'Anyaman PE rapat lapis laminasi kedap air',
    bestFor: 'Kolam bibit singkat, penutup bak & atap darurat',
  },
  {
    id: 'a12',
    shortName: 'A12',
    name: 'Terpal Korea A12 Tebal',
    thickness: '0.28 mm',
    lifespan: '2 – 2.5 Tahun',
    pricePerSqm: 11500,
    tierLabel: 'Populer Hemat',
    texture: 'PE tebal lentur dengan ketahanan sobek baik',
    bestFor: 'Kolam kotak pemula, terpal lembaran custom & penutup',
  },
  {
    id: 'a15',
    shortName: 'A15',
    name: 'Terpal Korea A15 Super',
    thickness: '0.35 mm',
    lifespan: '2.5 – 3 Tahun',
    pricePerSqm: 12000,
    tierLabel: 'Kuat Harian',
    texture: 'PE anyaman rapat berdaya tahan tinggi terhadap tekanan air',
    bestFor: 'Kolam kotak rumahan, pendederan lele & nila',
  },
  {
    id: 'a20',
    shortName: 'A20',
    name: 'Terpal Korea A20 Ultra',
    thickness: '0.42 mm',
    lifespan: '3 – 4 Tahun',
    pricePerSqm: 13500,
    tierLabel: 'Heavy Duty PE',
    texture: 'Anyaman PE ekstra tebal berlapis anti-UV ganda',
    bestFor: 'Kolam bulat & kotak pembesaran intensif',
  },
  {
    id: 'semikaret',
    shortName: 'Semikaret',
    name: 'Terpal Semikaret PVC',
    thickness: '0.48 mm',
    lifespan: '4 – 6 Tahun',
    pricePerSqm: 27000,
    tierLabel: 'Terlaris Fullset',
    texture: 'Lembaran PVC elastis, halus, dan sambungan press menyatu kuat',
    bestFor: 'Fullset kolam bulat wiremesh, bioflok & budidaya komersial',
  },
  {
    id: 'orchid',
    shortName: 'Orchid',
    name: 'Terpal Orchid Original',
    thickness: '0.50 mm',
    lifespan: '5 – 7 Tahun',
    pricePerSqm: 28000,
    tierLabel: 'Grade Tertinggi',
    texture: 'PVC semi-karet Orchid paling tebal, licin, aman untuk kulit ikan',
    bestFor: 'Kolam bioflok premium, nila, gurame, koi & pemakaian jangka panjang',
  },
];

export const ROUND_FULLSET_PRESETS: RoundFullsetPreset[] = [
  {
    code: 'D1 t50',
    label: 'D1 · T 0.50m (t50)',
    diameter: 1.0,
    height: 0.5,
    semikaretFullsetPrice: 300000,
    capacityLiters: 314,
  },
  {
    code: 'D1',
    label: 'D1 · T 1.10m',
    diameter: 1.0,
    height: 1.1,
    semikaretFullsetPrice: 500000,
    capacityLiters: 785,
  },
  {
    code: 'D1,5',
    label: 'D1,5 · T 1.10m',
    diameter: 1.5,
    height: 1.1,
    semikaretFullsetPrice: 650000,
    capacityLiters: 1767,
  },
  {
    code: 'D2',
    label: 'D2 · T 1.10m',
    diameter: 2.0,
    height: 1.1,
    semikaretFullsetPrice: 850000,
    capacityLiters: 3142,
  },
  {
    code: 'D2,5',
    label: 'D2,5 · T 1.10m',
    diameter: 2.5,
    height: 1.1,
    semikaretFullsetPrice: 1050000,
    capacityLiters: 4909,
  },
  {
    code: 'D3',
    label: 'D3 · T 1.10m',
    diameter: 3.0,
    height: 1.1,
    semikaretFullsetPrice: 1350000,
    capacityLiters: 7069,
  },
  {
    code: 'D4',
    label: 'D4 · T 1.10m',
    diameter: 4.0,
    height: 1.1,
    semikaretFullsetPrice: 1775000,
    capacityLiters: 12566,
  },
  {
    code: 'D5',
    label: 'D5 · T 1.10m',
    diameter: 5.0,
    height: 1.1,
    semikaretFullsetPrice: 2200000,
    capacityLiters: 19635,
  },
];

export const CENTRAL_DRAIN_PRICE = 65000;

export function getRoundTarpArea(diameter: number, height: number): number {
  const radius = diameter / 2;
  const baseArea = Math.PI * radius * radius;
  const wallArea = Math.PI * diameter * height;
  return (baseArea + wallArea) * 1.08;
}

function roundToThousand(value: number): number {
  return Math.round(value / 1000) * 1000;
}

function getCalibratedFullsetHardwareCost(diameter: number, height: number): number {
  const exactPreset = ROUND_FULLSET_PRESETS.find(
    (p) => Math.abs(p.diameter - diameter) < 0.02 && Math.abs(p.height - height) < 0.02
  );
  if (exactPreset) {
    const semikaretTarp = roundToThousand(
      getRoundTarpArea(exactPreset.diameter, exactPreset.height) * 27000
    );
    return Math.max(0, exactPreset.semikaretFullsetPrice - semikaretTarp);
  }

  // Interpolasi biaya rangka wiremesh + karpet talang + drain dari tabel standar tinggi 1.1m
  const std11Presets = ROUND_FULLSET_PRESETS.filter((p) => p.height === 1.1);
  const hwPoints = std11Presets.map((p) => ({
    d: p.diameter,
    hw: p.semikaretFullsetPrice - roundToThousand(getRoundTarpArea(p.diameter, p.height) * 27000),
  }));

  let baseHw11: number;
  if (diameter <= hwPoints[0].d) {
    baseHw11 = hwPoints[0].hw * (diameter / hwPoints[0].d);
  } else if (diameter >= hwPoints[hwPoints.length - 1].d) {
    const last = hwPoints[hwPoints.length - 1];
    const prev = hwPoints[hwPoints.length - 2];
    const slope = (last.hw - prev.hw) / (last.d - prev.d);
    baseHw11 = last.hw + slope * (diameter - last.d);
  } else {
    const upperIdx = hwPoints.findIndex((pt) => pt.d >= diameter);
    const low = hwPoints[upperIdx - 1];
    const high = hwPoints[upperIdx];
    const ratio = (diameter - low.d) / (high.d - low.d);
    baseHw11 = low.hw + ratio * (high.hw - low.hw);
  }

  const heightFactor = Math.max(0.55, 0.45 + 0.55 * (height / 1.1));
  return roundToThousand(baseHw11 * heightFactor);
}

export interface PondEstimateInput {
  shape: PondShape;
  bulatPackage?: BulatPackage;
  diameter?: number;
  length?: number;
  width?: number;
  height?: number;
  materialId: string;
  includeFrame?: boolean;
  includeDrain?: boolean;
}

export interface PondEstimateResult {
  areaSqm: number;
  volumeCubic: number;
  volumeLiters: number;
  tebarLeleNormal: number;
  tebarLeleBioflok: number;
  tebarNila: number;
  tarpCost: number;
  talangCost: number;
  frameCost: number;
  drainCost: number;
  totalPrice: number;
  dimensionLabel: string;
  matchedPresetCode: string | null;
  material: MaterialSpec;
}

export function calculatePondEstimate(input: PondEstimateInput): PondEstimateResult {
  const material =
    MATERIAL_SPECS.find((m) => m.id === input.materialId) ??
    MATERIAL_SPECS.find((m) => m.id === 'semikaret') ??
    MATERIAL_SPECS[0];

  const shape = input.shape;
  const bulatPackage = input.bulatPackage ?? 'fullset';
  const diameter = input.diameter ?? 2;
  const length = input.length ?? 3;
  const width = input.width ?? 2;
  const height = input.height ?? 1.1;

  if (shape === 'lembaran') {
    const areaSqm = Math.max(1, length * width);
    const tarpCost = roundToThousand(areaSqm * material.pricePerSqm);
    return {
      areaSqm,
      volumeCubic: 0,
      volumeLiters: 0,
      tebarLeleNormal: 0,
      tebarLeleBioflok: 0,
      tebarNila: 0,
      tarpCost,
      talangCost: 0,
      frameCost: 0,
      drainCost: 0,
      totalPrice: tarpCost,
      dimensionLabel: `Lembaran ${length}m × ${width}m (${areaSqm.toFixed(1).replace('.0', '')} m²)`,
      matchedPresetCode: null,
      material,
    };
  }

  if (shape === 'bulat') {
    const radius = diameter / 2;
    const baseArea = Math.PI * radius * radius;
    const effectiveWaterDepth = Math.max(0.25, height - 0.1);
    const areaSqm = getRoundTarpArea(diameter, height);
    const volumeCubic = baseArea * effectiveWaterDepth;
    const volumeLiters = Math.round(volumeCubic * 1000);
    const perimeter = Math.PI * diameter;

    const tarpCost = roundToThousand(areaSqm * material.pricePerSqm);
    const matchedPreset =
      ROUND_FULLSET_PRESETS.find(
        (p) => Math.abs(p.diameter - diameter) < 0.02 && Math.abs(p.height - height) < 0.02
      ) ?? null;

    let talangCost = 0;
    let frameCost = 0;
    let drainCost = 0;
    let totalPrice = tarpCost;

    if (bulatPackage === 'fullset') {
      const fullHardware = getCalibratedFullsetHardwareCost(diameter, height);
      const drainIncluded = input.includeDrain ?? true;
      drainCost = drainIncluded ? CENTRAL_DRAIN_PRICE : 0;
      const frameAndTalang = Math.max(0, fullHardware - CENTRAL_DRAIN_PRICE);
      // Pisahkan estimasi karpet talang & wiremesh agar rincian transparan
      talangCost = roundToThousand(Math.min(frameAndTalang * 0.34, perimeter * height * 28000));
      frameCost = Math.max(0, frameAndTalang - talangCost);
      totalPrice = tarpCost + frameCost + talangCost + drainCost;
    } else if (bulatPackage === 'tanpa-rangka') {
      talangCost = roundToThousand(perimeter * height * 28000);
      drainCost = input.includeDrain ? CENTRAL_DRAIN_PRICE : 0;
      totalPrice = tarpCost + talangCost + drainCost;
    } else {
      // terpal-saja
      drainCost = input.includeDrain ? CENTRAL_DRAIN_PRICE : 0;
      totalPrice = tarpCost + drainCost;
    }

    return {
      areaSqm,
      volumeCubic,
      volumeLiters,
      tebarLeleNormal: Math.round(volumeCubic * 150),
      tebarLeleBioflok: Math.round(volumeCubic * 450),
      tebarNila: Math.round(volumeCubic * 100),
      tarpCost,
      talangCost,
      frameCost,
      drainCost,
      totalPrice,
      dimensionLabel: `Bulat Ø ${diameter}m × T ${height.toFixed(2).replace(/\.?0+$/, '')}m`,
      matchedPresetCode: matchedPreset?.code ?? null,
      material,
    };
  }

  // shape === 'kotak'
  const baseArea = length * width;
  const wallArea = 2 * (length + width) * height;
  const areaSqm = (baseArea + wallArea) * 1.08;
  const effectiveWaterDepth = Math.max(0.25, height - 0.1);
  const volumeCubic = baseArea * effectiveWaterDepth;
  const volumeLiters = Math.round(volumeCubic * 1000);
  const perimeter = 2 * (length + width);

  const tarpCost = roundToThousand(areaSqm * material.pricePerSqm);
  const frameCost = input.includeFrame ? roundToThousand(perimeter * 55000) : 0;
  const drainCost = input.includeDrain ? CENTRAL_DRAIN_PRICE : 0;
  const totalPrice = tarpCost + frameCost + drainCost;

  return {
    areaSqm,
    volumeCubic,
    volumeLiters,
    tebarLeleNormal: Math.round(volumeCubic * 150),
    tebarLeleBioflok: Math.round(volumeCubic * 450),
    tebarNila: Math.round(volumeCubic * 100),
    tarpCost,
    talangCost: 0,
    frameCost,
    drainCost,
    totalPrice,
    dimensionLabel: `Kotak ${length}m × ${width}m × T ${height.toFixed(2).replace(/\.?0+$/, '')}m`,
    matchedPresetCode: null,
    material,
  };
}

function buildRoundFullsetVariants(materialId: string): ProductVariant[] {
  const matLabel = materialId === 'orchid' ? 'Orchid' : 'Semikaret';
  return ROUND_FULLSET_PRESETS.map((preset) => {
    const est = calculatePondEstimate({
      shape: 'bulat',
      bulatPackage: 'fullset',
      diameter: preset.diameter,
      height: preset.height,
      materialId,
      includeDrain: true,
    });
    return {
      id: `${materialId}-full-${preset.code.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
      label: `${preset.code} (Ø ${preset.diameter}m × T ${preset.height}m) · ${matLabel}`,
      dimensions: `Kapasitas ± ${preset.capacityLiters.toLocaleString('id-ID')} L · Full Set Wiremesh + Talang + Drain`,
      price: est.totalPrice,
      stockStatus: preset.diameter >= 4 ? 'Pre-Order 2 Hari' : 'Tersedia',
      calculatorPreset: {
        shape: 'bulat',
        bulatPackage: 'fullset',
        diameter: preset.diameter,
        height: preset.height,
        materialId,
        includeFrame: true,
        includeDrain: true,
      },
    };
  });
}

function buildRoundPackageVariants(
  bulatPackage: Exclude<BulatPackage, 'fullset'>,
  materialId: string
): ProductVariant[] {
  const matName =
    MATERIAL_SPECS.find((m) => m.id === materialId)?.shortName ?? materialId.toUpperCase();
  const packageNote =
    bulatPackage === 'tanpa-rangka'
      ? 'Terpal Bulat + Karpet Talang + Drain (Tanpa Wiremesh)'
      : 'Terpal Bulat Saja + Lubang Mata Ayam & Press';

  return ROUND_FULLSET_PRESETS.map((preset) => {
    const est = calculatePondEstimate({
      shape: 'bulat',
      bulatPackage,
      diameter: preset.diameter,
      height: preset.height,
      materialId,
      includeDrain: bulatPackage === 'tanpa-rangka',
    });
    return {
      id: `${bulatPackage}-${materialId}-${preset.code.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
      label: `${preset.code} (Ø ${preset.diameter}m × T ${preset.height}m) · ${matName}`,
      dimensions: `${packageNote} · ${est.areaSqm.toFixed(1)} m²`,
      price: est.totalPrice,
      stockStatus: preset.diameter >= 4 ? 'Pre-Order 2 Hari' : 'Tersedia',
      calculatorPreset: {
        shape: 'bulat',
        bulatPackage,
        diameter: preset.diameter,
        height: preset.height,
        materialId,
        includeFrame: false,
        includeDrain: bulatPackage === 'tanpa-rangka',
      },
    };
  });
}

export const PRODUCTS: Product[] = [
  {
    id: 'kolam-bulat-semikaret-fullset',
    name: 'Kolam Bulat Semikaret Full Set Wiremesh (D1 t50 – D5)',
    category: 'Kolam Bulat',
    material: 'Semikaret PVC 0.48 mm (Rp 27rb/m²)',
    summary:
      'Paket fullset terlaris Tinggi 1,1m (dan D1 t50) lengkap dengan rangka besi wiremesh dan karpet talang.',
    description:
      'Paket paling diminati peternak lele dan nila. Tersedia lengkap dari ukuran D1 t50 (Rp 300rb), D1 (Rp 500rb), D1,5 (Rp 650rb), D2 (Rp 850rb), D2,5 (Rp 1.050rb), D3 (Rp 1.350rb), D4 (Rp 1.775rb), hingga D5 (Rp 2.200rb).',
    image: '/src/assets/images/kolam_bulat_fullset_1796222956173.jpg',
    imageAlt: 'Kolam terpal bulat biru full set rangka besi wiremesh dan karpet talang',
    defaultCalculatorPreset: {
      shape: 'bulat',
      bulatPackage: 'fullset',
      diameter: 2,
      height: 1.1,
      materialId: 'semikaret',
      includeFrame: true,
      includeDrain: true,
    },
    specs: [
      { label: 'Bahan Terpal', value: 'Semikaret PVC (27rb/m²) · Tinggi 1,1m' },
      { label: 'Rangka', value: 'Besi Wiremesh SNI + Cat Anti Karat' },
      { label: 'Pelindung Dinding', value: 'Karpet Talang Hitam/Coklat Tebal' },
      { label: 'Ketahanan', value: '4 – 6 Tahun Pemakaian Outdoor' },
    ],
    variants: buildRoundFullsetVariants('semikaret'),
  },
  {
    id: 'kolam-bulat-orchid-fullset',
    name: 'Kolam Bulat Orchid Full Set Wiremesh (Grade Tertinggi)',
    category: 'Kolam Bulat',
    material: 'Orchid Original 0.50 mm (Rp 28rb/m²)',
    summary:
      'Kolam bulat bahan Orchid paling premium & tahan lama, full set wiremesh dan karpet talang.',
    description:
      'Menggunakan bahan terpal Orchid asli (Rp 28rb/m²) sebagai material kasta tertinggi di Kavana Terpal. Sangat lentur, halus untuk ikan nila/koi/gurame, dan awet hingga 5–7 tahun pemakaian outdoor.',
    image: '/src/assets/images/product_kolam_bulat_orchid_1796187631801.jpg',
    imageAlt: 'Kolam terpal bulat bahan Orchid biru lengkap dengan rangka wiremesh galvanis',
    defaultCalculatorPreset: {
      shape: 'bulat',
      bulatPackage: 'fullset',
      diameter: 3,
      height: 1.1,
      materialId: 'orchid',
      includeFrame: true,
      includeDrain: true,
    },
    specs: [
      { label: 'Bahan Terpal', value: 'Orchid Original 0.50 mm (28rb/m²)' },
      { label: 'Rangka', value: 'Besi Wiremesh M6 SNI' },
      { label: 'Pelindung Dinding', value: 'Karpet Talang Pelindung Penuh' },
      { label: 'Estimasi Pakai', value: '5 – 7 Tahun Outdoor Intensif' },
    ],
    variants: buildRoundFullsetVariants('orchid'),
  },
  {
    id: 'kolam-bulat-tanpa-rangka-talang',
    name: 'Terpal Kolam Bulat Tanpa Rangka + Karpet Talang',
    category: 'Kolam Bulat',
    material: 'Orchid / Semikaret / A20 / A15 / A12',
    summary:
      'Kolam bulat kokoh tanpa rangka besi berkat dinding karpet talang tebal, hemat ongkos kirim.',
    description:
      'Solusi praktis dan hemat ongkos kirim untuk luar kota. Karpet talang tebal yang kaku dipadukan dengan bentuk lingkaran menjaga kolam tetap berdiri tegak dan stabil menahan tekanan air penuh.',
    image: '/src/assets/images/kolam_bulat_talang_1796224338592.jpg',
    imageAlt: 'Kolam terpal bulat hijau tanpa rangka dengan dinding karpet talang hitam bergelombang',
    svgType: 'tanpa-rangka',
    defaultCalculatorPreset: {
      shape: 'bulat',
      bulatPackage: 'tanpa-rangka',
      diameter: 1.5,
      height: 0.6,
      materialId: 'semikaret',
      includeFrame: false,
      includeDrain: false,
    },
    specs: [
      { label: 'Isi Paket', value: 'Terpal Bulat Press + Karpet Talang Tebal' },
      { label: 'Pilihan Bahan', value: 'A12, A15, A20, Semikaret, hingga Orchid' },
      { label: 'Struktur', value: 'Berdiri Kokoh Tanpa Rangka Besi' },
      { label: 'Keunggulan', value: 'Ringan, Praktis & Hemat Ongkir Luar Kota' },
    ],
    variants: [
      ...buildRoundPackageVariants('tanpa-rangka', 'semikaret').slice(0, 6),
      ...buildRoundPackageVariants('tanpa-rangka', 'orchid').slice(2, 6),
    ],
  },
  {
    id: 'kolam-bulat-terpal-saja',
    name: 'Kolam Bulat Saja (Terpal Kolam Bulat Siap Pasang)',
    category: 'Kolam Bulat',
    material: 'A12 / A15 / A20 / Semikaret / Orchid',
    summary:
      'Terpal kolam bulat saja tanpa rangka dan tanpa karpet talang. Tersedia ukuran D1 t50 sampai D5.',
    description:
      'Cocok untuk penggantian terpal lama pada rangka wiremesh yang sudah ada. Tersedia pilihan warna menarik termasuk kombinasi oren kemerahan–biru (A12) hingga hijau tua (A20).',
    image: '/src/assets/images/kolam_bulat_oren_1796224340860.jpg',
    imageAlt: 'Terpal kolam bulat kombinasi warna oren kemerahan bagian dalam dan biru di luar bahan A12',
    svgType: 'bulat-saja',
    defaultCalculatorPreset: {
      shape: 'bulat',
      bulatPackage: 'terpal-saja',
      diameter: 2,
      height: 1.1,
      materialId: 'a12',
      includeFrame: false,
      includeDrain: false,
    },
    specs: [
      { label: 'Pilihan Bahan', value: 'A12 (11,5rb), A15 (12rb), A20 (13,5rb), Semikaret (27rb), Orchid (28rb)' },
      { label: 'Sambungan', value: 'Press Pemanas Frekuensi Tinggi' },
      { label: 'Finishing', value: 'Ring Mata Ayam & Lipatan Tali Atas' },
      { label: 'Ukuran Standar', value: 'D1 t50, D1, D1.5, D2, D2.5, D3, D4, D5 (T 1,1m)' },
    ],
    variants: [
      ...buildRoundPackageVariants('terpal-saja', 'a12').slice(0, 4),
      ...buildRoundPackageVariants('terpal-saja', 'a15').slice(2, 5),
      ...buildRoundPackageVariants('terpal-saja', 'semikaret').slice(2, 6),
      ...buildRoundPackageVariants('terpal-saja', 'orchid').slice(3, 6),
    ],
  },
  {
    id: 'kolam-kotak-terpal',
    name: 'Kolam Terpal Kotak (A12 Oren-Biru, A15, A20, Semikaret & Orchid)',
    category: 'Kolam Kotak',
    material: 'A12 / A15 / A20 / Semikaret / Orchid',
    summary:
      'Kolam persegi hemat lahan termasuk varian A12 oren kemerahan–biru dan A20 hijau untuk teras & pekarangan.',
    description:
      'Dapat dipesan dalam berbagai ukuran P × L × T serta pilihan bahan mulai dari Korea A12 (oren kemerahan berpadu biru), A15, A20 (hijau tua), Semikaret, hingga Orchid. Sudut kolam dilipat press rapi bebas bocor.',
    image: '/src/assets/images/kotak_oren_biru_1796225802906.jpg',
    imageAlt: 'Kolam terpal kotak warna oren kemerahan di dalam dan biru di luar bahan Korea A12',
    defaultCalculatorPreset: {
      shape: 'kotak',
      length: 2,
      width: 2,
      height: 0.5,
      materialId: 'a12',
      includeFrame: false,
      includeDrain: false,
    },
    specs: [
      { label: 'Pilihan Bahan', value: 'A5, A8, A12 (Oren-Biru), A15, A20 (Hijau), Semikaret, Orchid' },
      { label: 'Konstruksi', value: 'Lipat Sudut Press Utuh + Mata Ayam' },
      { label: 'Opsi Tambahan', value: 'Bisa Terpal Saja atau + Rangka Pipa' },
      { label: 'Custom Ukuran', value: 'Atur Panjang × Lebar × Tinggi di Kalkulator' },
    ],
    variants: [
      {
        id: 'kotak-2x1x05-a12',
        label: '2m × 1m × 0.5m · Korea A12 (Terpal Saja)',
        dimensions: '200 × 100 × 50 cm · 5.4 m² bahan',
        price: calculatePondEstimate({
          shape: 'kotak',
          length: 2,
          width: 1,
          height: 0.5,
          materialId: 'a12',
        }).totalPrice,
        stockStatus: 'Tersedia',
        calculatorPreset: { shape: 'kotak', length: 2, width: 1, height: 0.5, materialId: 'a12' },
      },
      {
        id: 'kotak-2x1x1-a15',
        label: '2m × 1m × 1.0m · Korea A15 (Terpal Saja)',
        dimensions: '200 × 100 × 100 cm · 8.6 m² bahan',
        price: calculatePondEstimate({
          shape: 'kotak',
          length: 2,
          width: 1,
          height: 1.0,
          materialId: 'a15',
        }).totalPrice,
        stockStatus: 'Tersedia',
        calculatorPreset: { shape: 'kotak', length: 2, width: 1, height: 1.0, materialId: 'a15' },
      },
      {
        id: 'kotak-3x2x1-a20',
        label: '3m × 2m × 1.0m · Korea A20 (Terpal Saja)',
        dimensions: '300 × 200 × 100 cm · 17.3 m² bahan',
        price: calculatePondEstimate({
          shape: 'kotak',
          length: 3,
          width: 2,
          height: 1.0,
          materialId: 'a20',
        }).totalPrice,
        stockStatus: 'Tersedia',
        calculatorPreset: { shape: 'kotak', length: 3, width: 2, height: 1.0, materialId: 'a20' },
      },
      {
        id: 'kotak-3x2x1-semikaret',
        label: '3m × 2m × 1.0m · Semikaret PVC (Terpal Saja)',
        dimensions: '300 × 200 × 100 cm · 17.3 m² bahan',
        price: calculatePondEstimate({
          shape: 'kotak',
          length: 3,
          width: 2,
          height: 1.0,
          materialId: 'semikaret',
        }).totalPrice,
        stockStatus: 'Tersedia',
        calculatorPreset: {
          shape: 'kotak',
          length: 3,
          width: 2,
          height: 1.0,
          materialId: 'semikaret',
        },
      },
      {
        id: 'kotak-4x2x1-orchid',
        label: '4m × 2m × 1.0m · Orchid Original (Terpal Saja)',
        dimensions: '400 × 200 × 100 cm · 21.6 m² bahan',
        price: calculatePondEstimate({
          shape: 'kotak',
          length: 4,
          width: 2,
          height: 1.0,
          materialId: 'orchid',
        }).totalPrice,
        stockStatus: 'Pre-Order 2 Hari',
        calculatorPreset: {
          shape: 'kotak',
          length: 4,
          width: 2,
          height: 1.0,
          materialId: 'orchid',
        },
      },
    ],
  },
  {
    id: 'terpal-lembaran-custom',
    name: 'Terpal Lembaran Press Custom & Penutup (Hijau A20 / A12 – Orchid)',
    category: 'Terpal Lembaran',
    material: 'A5 / A8 / A12 / A15 / A20 Hijau / Semikaret / Orchid',
    summary:
      'Terpal lembaran datar meteran termasuk bahan hijau A20 dan oren-biru A12 untuk tutup truk, jemur & bak kolam.',
    description:
      'Harga dihitung jujur per meter persegi sesuai daftar bahan: A5 (9,5rb/m), A8 (10,5rb/m), A12 (11,5rb/m), A15 (12rb/m), A20 hijau (13,5rb/m), Semikaret (27rb/m), hingga Orchid (28rb/m). Sudah termasuk lipat tepi tali tampar dan ring mata ayam.',
    image: '/assets/aistudio/lembaran_d61b900d.jpeg',
    imageAlt: 'Terpal lembaran press custom warna hijau tua bahan Korea A20 dengan tali dan mata ayam',
    defaultCalculatorPreset: {
      shape: 'lembaran',
      length: 4,
      width: 6,
      materialId: 'a20',
    },
    specs: [
      { label: 'Harga Korea PE', value: 'A5 9,5rb · A8 10,5rb · A12 11,5rb · A15 12rb · A20 13,5rb / m²' },
      { label: 'Harga PVC Premium', value: 'Semikaret 27rb/m² · Orchid 28rb/m²' },
      { label: 'Finishing Tepi', value: 'Press Lipat Tali Tampar + Ring Kuningan' },
      { label: 'Custom Ukuran', value: 'Potong & Press Sesuai Ukuran Permintaan' },
    ],
    variants: [
      {
        id: 'lembar-3x4-a12',
        label: '3m × 4m (12 m²) · Korea A12 (11,5rb/m)',
        dimensions: '300 × 400 cm · 12 m²',
        price: calculatePondEstimate({ shape: 'lembaran', length: 3, width: 4, materialId: 'a12' })
          .totalPrice,
        stockStatus: 'Tersedia',
        calculatorPreset: { shape: 'lembaran', length: 3, width: 4, materialId: 'a12' },
      },
      {
        id: 'lembar-4x6-a15',
        label: '4m × 6m (24 m²) · Korea A15 (12rb/m)',
        dimensions: '400 × 600 cm · 24 m²',
        price: calculatePondEstimate({ shape: 'lembaran', length: 4, width: 6, materialId: 'a15' })
          .totalPrice,
        stockStatus: 'Tersedia',
        calculatorPreset: { shape: 'lembaran', length: 4, width: 6, materialId: 'a15' },
      },
      {
        id: 'lembar-4x6-a20',
        label: '4m × 6m (24 m²) · Korea A20 (13,5rb/m)',
        dimensions: '400 × 600 cm · 24 m²',
        price: calculatePondEstimate({ shape: 'lembaran', length: 4, width: 6, materialId: 'a20' })
          .totalPrice,
        stockStatus: 'Tersedia',
        calculatorPreset: { shape: 'lembaran', length: 4, width: 6, materialId: 'a20' },
      },
      {
        id: 'lembar-4x6-semikaret',
        label: '4m × 6m (24 m²) · Semikaret (27rb/m)',
        dimensions: '400 × 600 cm · 24 m²',
        price: calculatePondEstimate({
          shape: 'lembaran',
          length: 4,
          width: 6,
          materialId: 'semikaret',
        }).totalPrice,
        stockStatus: 'Tersedia',
        calculatorPreset: { shape: 'lembaran', length: 4, width: 6, materialId: 'semikaret' },
      },
      {
        id: 'lembar-4x6-orchid',
        label: '4m × 6m (24 m²) · Orchid Premium (28rb/m)',
        dimensions: '400 × 600 cm · 24 m²',
        price: calculatePondEstimate({
          shape: 'lembaran',
          length: 4,
          width: 6,
          materialId: 'orchid',
        }).totalPrice,
        stockStatus: 'Tersedia',
        calculatorPreset: { shape: 'lembaran', length: 4, width: 6, materialId: 'orchid' },
      },
    ],
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 't1',
    name: 'Hendra Wijaya',
    role: 'Pembudidaya Lele Sistem Bioflok',
    location: 'Colomadu, Karanganyar',
    statement:
      'Sebelumnya saya memakai terpal tipis dan sambungan sering rembes di bulan ke-4. Setelah pindah ke 8 unit Kolam Bulat Orchid D3 dari Kavana Terpal, air stabil tanpa bocor selama 2 tahun panen rutin.',
  },
  {
    id: 't2',
    name: 'Siti Aminah',
    role: 'Pemilik Kelompok Tani Mina Mandiri',
    location: 'Mojolaban, Sukoharjo',
    statement:
      'Pengukuran kolam kotak custom 4x2x1 meter untuk pendederan nila sangat presisi mengikuti rangka besi kami. Layanan antar dan pasang di lokasi sangat membantu kelompok tani.',
  },
  {
    id: 't3',
    name: 'Bagus Prasetyo',
    role: 'Supplier Bibit Ikan Air Tawar',
    location: 'Sawit, Boyolali',
    statement:
      'Saya pesan terpal bulat tanpa rangka + karpet talang dan set central drain. Semua mata ayam terpasang rapi dan pengiriman dari Polokarto Sukoharjo sampai tepat waktu sebelum benih datang.',
  },
];

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}
