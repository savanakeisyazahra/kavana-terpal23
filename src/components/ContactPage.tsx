import {
  AlertCircle,
  Archive,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  Download,
  FileDown,
  FileSpreadsheet,
  FileText,
  Headset,
  MapPin,
  MessageCircle,
  Package,
  PackageX,
  Phone,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  Truck,
  Upload,
  UserCheck,
  Wrench,
  X,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  ComplaintTicketStatus,
  exportTicketsToExcelXlsx,
  exportTicketsToJsonBackup,
  exportTicketsToPdf,
  exportTicketsToTxt,
  exportTicketsToWordDoc,
  parseTicketsFromJsonBackup,
} from '../utils/complaintExport';
import {
  BulatPackage,
  CENTRAL_DRAIN_PRICE,
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
  MATERIAL_SPECS,
  PRODUCTS,
  PondShape,
  ROUND_FULLSET_PRESETS,
  TIKTOK_HANDLE,
  TIKTOK_URL,
  WHATSAPP_DISPLAY,
  WHATSAPP_NUMBER,
  WHATSAPP_URL,
  WORKSHOP_ADDRESS,
  calculatePondEstimate,
  formatRupiah,
} from '../data/catalog';

type ContactTab = 'komplain' | 'konsultasi';
type ComplaintCategoryId = 'produk' | 'kelengkapan' | 'pelayanan' | 'pengiriman' | 'lainnya';
type PickerFilterCategory =
  | 'Semua'
  | 'Kolam Bulat'
  | 'Kolam Kotak'
  | 'Terpal Lembaran'
  | 'Rangka & Layanan';

type ProductConfigKind = 'bulat' | 'kotak' | 'lembaran' | 'komponen' | 'layanan';

interface SizePresetOption {
  id: string;
  label: string;
  diameter?: number;
  length?: number;
  width?: number;
  height?: number;
  isCustom?: boolean;
}

interface ComplaintProductItem {
  id: string;
  name: string;
  category: Exclude<PickerFilterCategory, 'Semua'>;
  subtitle: string;
  priceLabel: string;
  image: string;
  configKind: ProductConfigKind;
  bulatPackage?: BulatPackage;
  shape?: PondShape;
  defaultSizeId: string;
  defaultMaterialId?: string;
  allowedMaterialIds?: string[];
  fixedPrice?: number;
}

interface SelectedItemConfig {
  sizeId: string;
  materialId?: string;
  customSizeText?: string;
}

interface SubmittedComplaintProduct {
  id: string;
  name: string;
  category: string;
  priceLabel: string;
  image: string;
  selectedSize?: string;
  selectedMaterial?: string;
  estimatedPrice?: number;
}

interface SubmittedComplaintTicket {
  ticketCode: string;
  submittedAt: string;
  complaintDate: string;
  purchaseDate: string;
  categoryLabel: string;
  reason: string;
  resolution: string;
  productName: string;
  selectedProducts?: SubmittedComplaintProduct[];
  estimatedTotal?: number;
  rating: number;
  status?: ComplaintTicketStatus;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  receiptCode: string;
  detail: string;
  whatsappText: string;
}

const COMPLAINT_CATEGORIES: {
  id: ComplaintCategoryId;
  label: string;
  shortDesc: string;
  icon: typeof PackageX;
}[] = [
  {
    id: 'produk',
    label: 'Kendala Produk',
    shortDesc: 'Rembes, ukuran salah, bahan cacat',
    icon: PackageX,
  },
  {
    id: 'kelengkapan',
    label: 'Barang Kurang',
    shortDesc: 'Rangka, talang, drain, tali kurang',
    icon: Wrench,
  },
  {
    id: 'pelayanan',
    label: 'Pelayanan & Teknisi',
    shortDesc: 'Respon admin, pasang, sikap layanan',
    icon: UserCheck,
  },
  {
    id: 'pengiriman',
    label: 'Pengiriman & Kargo',
    shortDesc: 'Terlambat, paket rusak di jalan',
    icon: Truck,
  },
  {
    id: 'lainnya',
    label: 'Keluhan Lainnya',
    shortDesc: 'Kendala lain atau masukan toko',
    icon: Sparkles,
  },
];

const REASONS_BY_CATEGORY: Record<ComplaintCategoryId, string[]> = {
  produk: [
    'Sambungan press pemanas rembes / bocor',
    'Ukuran kolam / terpal tidak sesuai pesanan',
    'Jenis bahan atau warna tidak sesuai',
    'Terpal berlubang / sobek saat diterima',
  ],
  kelengkapan: [
    'Rangka wiremesh / karpet talang kurang',
    'Set central drain PVC belum disertakan',
    'Ring mata ayam atau tali tepi kurang',
    'Item tambahan dalam nota belum terkirim',
  ],
  pelayanan: [
    'Pemasangan di lokasi kurang rapi / belum tuntas',
    'Jadwal kedatangan tim / respon admin terlambat',
    'Informasi layanan kurang jelas atau kurang ramah',
    'Kesalahan pencatatan pesanan oleh admin',
  ],
  pengiriman: [
    'Paket terlambat melewati estimasi kirim',
    'Kemasan / terpal rusak akibat pengiriman',
    'Salah kirim alamat atau salah varian unit',
    'Kendala konfirmasi resi kargo luar kota',
  ],
  lainnya: [
    'Konsultasi kendala teknis pemakaian awal kolam',
    'Permintaan pengecekan ulang kondisi terpal',
    'Kritik, saran & masukan peningkatan layanan',
  ],
};

const PICKER_CATEGORIES: PickerFilterCategory[] = [
  'Semua',
  'Kolam Bulat',
  'Kolam Kotak',
  'Terpal Lembaran',
  'Rangka & Layanan',
];

function formatCompactAmount(amount: number): string {
  if (amount >= 1000000) {
    const jt = amount / 1000000;
    const text = Number.isInteger(jt)
      ? String(jt)
      : jt.toFixed(2).replace(/\.?0+$/, '').replace('.', ',');
    return `${text} jt`;
  }
  if (amount >= 1000) {
    const rb = amount / 1000;
    const text = Number.isInteger(rb)
      ? String(rb)
      : rb.toFixed(1).replace(/\.0$/, '').replace('.', ',');
    return `${text} rb`;
  }
  return String(amount);
}

function formatPriceRange(min: number, max: number, suffix = ''): string {
  if (min >= max) return `${formatRupiah(min)}${suffix}`;
  return `Rp ${formatCompactAmount(min)} – ${formatCompactAmount(max)}${suffix}`;
}

function getCatalogPriceRange(productId: string, fallback: string): string {
  const found = PRODUCTS.find((p) => p.id === productId);
  if (!found || found.variants.length === 0) return fallback;
  const prices = found.variants.map((v) => v.price);
  return formatPriceRange(Math.min(...prices), Math.max(...prices));
}

function getRoundPriceRange(bulatPackage: BulatPackage, materialId: string): string {
  const prices = ROUND_FULLSET_PRESETS.map(
    (p) =>
      calculatePondEstimate({
        shape: 'bulat',
        bulatPackage,
        diameter: p.diameter,
        height: p.height,
        materialId,
        includeDrain: bulatPackage !== 'terpal-saja',
      }).totalPrice
  );
  return formatPriceRange(Math.min(...prices), Math.max(...prices));
}

const BULAT_SIZE_OPTIONS: SizePresetOption[] = [
  ...ROUND_FULLSET_PRESETS.map((p) => ({
    id: p.code.toLowerCase().replace(/[^a-z0-9]/g, ''),
    label: p.label,
    diameter: p.diameter,
    height: p.height,
  })),
  { id: 'custom', label: 'Ukuran Custom Lainnya', isCustom: true },
];

const KOTAK_SIZE_OPTIONS: SizePresetOption[] = [
  { id: '2x1x05', label: '2m × 1m × T 0.5m', length: 2, width: 1, height: 0.5 },
  { id: '2x1x1', label: '2m × 1m × T 1.0m', length: 2, width: 1, height: 1.0 },
  { id: '2x3x1', label: '2m × 3m × T 1.0m', length: 2, width: 3, height: 1.0 },
  { id: '3x2x1', label: '3m × 2m × T 1.0m', length: 3, width: 2, height: 1.0 },
  { id: '3x4x1', label: '3m × 4m × T 1.0m', length: 3, width: 4, height: 1.0 },
  { id: '4x2x1', label: '4m × 2m × T 1.0m', length: 4, width: 2, height: 1.0 },
  { id: 'custom', label: 'Ukuran Custom Lainnya', isCustom: true },
];

const LEMBARAN_SIZE_OPTIONS: SizePresetOption[] = [
  { id: '3x4', label: '3m × 4m (12 m²)', length: 3, width: 4 },
  { id: '4x5', label: '4m × 5m (20 m²)', length: 4, width: 5 },
  { id: '4x6', label: '4m × 6m (24 m²)', length: 4, width: 6 },
  { id: '5x6', label: '5m × 6m (30 m²)', length: 5, width: 6 },
  { id: '6x8', label: '6m × 8m (48 m²)', length: 6, width: 8 },
  { id: 'custom', label: 'Ukuran Custom Lainnya', isCustom: true },
];

const KOMPONEN_SIZE_OPTIONS: SizePresetOption[] = [
  ...ROUND_FULLSET_PRESETS.map((p) => ({
    id: p.code.toLowerCase().replace(/[^a-z0-9]/g, ''),
    label: `Kolam Bulat ${p.label}`,
  })),
  { id: 'kotak-custom', label: 'Kolam Kotak Custom' },
  { id: 'custom', label: 'Ukuran / Tipe Lainnya', isCustom: true },
];

const LAYANAN_TYPE_OPTIONS: SizePresetOption[] = [
  { id: 'respon-admin', label: 'Respon Admin & Pencatatan CS' },
  { id: 'pasang-lokasi', label: 'Pemasangan di Lokasi' },
  { id: 'cod-solo', label: 'Pengiriman COD Solo Raya' },
  { id: 'kargo-luar', label: 'Pengiriman Kargo Luar Kota' },
  { id: 'custom', label: 'Keperluan Layanan Lainnya', isCustom: true },
];

function getSizeOptionsForItem(item: ComplaintProductItem): SizePresetOption[] {
  switch (item.configKind) {
    case 'bulat':
      return BULAT_SIZE_OPTIONS;
    case 'kotak':
      return KOTAK_SIZE_OPTIONS;
    case 'lembaran':
      return LEMBARAN_SIZE_OPTIONS;
    case 'komponen':
      return KOMPONEN_SIZE_OPTIONS;
    case 'layanan':
      return LAYANAN_TYPE_OPTIONS;
  }
}

function getDefaultConfigForItem(item: ComplaintProductItem): SelectedItemConfig {
  return {
    sizeId: item.defaultSizeId,
    materialId: item.defaultMaterialId,
    customSizeText: '',
  };
}

function evaluateSelectedItem(
  item: ComplaintProductItem,
  config: SelectedItemConfig
): SubmittedComplaintProduct {
  const sizeOptions = getSizeOptionsForItem(item);
  const sizeOpt = sizeOptions.find((opt) => opt.id === config.sizeId) ?? sizeOptions[0];
  const material = config.materialId
    ? MATERIAL_SPECS.find((m) => m.id === config.materialId)
    : undefined;

  const selectedSize = sizeOpt.isCustom
    ? config.customSizeText?.trim()
      ? `Custom: ${config.customSizeText.trim()}`
      : sizeOpt.label
    : sizeOpt.label;

  let estimatedPrice: number | undefined = item.fixedPrice;
  if (
    !sizeOpt.isCustom &&
    (item.configKind === 'bulat' || item.configKind === 'kotak' || item.configKind === 'lembaran')
  ) {
    const est = calculatePondEstimate({
      shape: item.shape ?? item.configKind,
      bulatPackage: item.bulatPackage,
      diameter: sizeOpt.diameter,
      length: sizeOpt.length,
      width: sizeOpt.width,
      height: sizeOpt.height,
      materialId: material?.id ?? item.defaultMaterialId ?? 'a12',
      includeDrain: item.configKind === 'bulat' ? item.bulatPackage !== 'terpal-saja' : false,
    });
    estimatedPrice = est.totalPrice;
  }

  return {
    id: item.id,
    name: item.name,
    category: item.category,
    priceLabel: item.priceLabel,
    image: item.image,
    selectedSize,
    selectedMaterial: material ? `${material.shortName} (${formatRupiah(material.pricePerSqm)}/m²)` : undefined,
    estimatedPrice,
  };
}

const COMPLAINT_PRODUCT_ITEMS: ComplaintProductItem[] = [
  {
    id: 'bulat-semikaret-fullset',
    name: 'Kolam Bulat Semikaret Full Set',
    category: 'Kolam Bulat',
    subtitle: 'D1 t50 – D5 · Rangka + Talang + Drain',
    priceLabel: getCatalogPriceRange('kolam-bulat-semikaret-fullset', 'Rp 300 rb – 2,2 jt'),
    image: '/src/assets/images/kolam_bulat_fullset_1796222956173.jpg',
    configKind: 'bulat',
    shape: 'bulat',
    bulatPackage: 'fullset',
    defaultSizeId: 'd2',
    defaultMaterialId: 'semikaret',
    allowedMaterialIds: ['semikaret', 'orchid'],
  },
  {
    id: 'bulat-orchid-fullset',
    name: 'Kolam Bulat Orchid Full Set',
    category: 'Kolam Bulat',
    subtitle: 'D1 t50 – D5 · Grade Tertinggi 0,50 mm',
    priceLabel: getCatalogPriceRange('kolam-bulat-orchid-fullset', 'Rp 305 rb – 2,25 jt'),
    image: '/src/assets/images/product_kolam_bulat_orchid_1796187631801.jpg',
    configKind: 'bulat',
    shape: 'bulat',
    bulatPackage: 'fullset',
    defaultSizeId: 'd2',
    defaultMaterialId: 'orchid',
    allowedMaterialIds: ['orchid', 'semikaret'],
  },
  {
    id: 'bulat-tanpa-rangka-talang',
    name: 'Bulat Tanpa Rangka + Talang',
    category: 'Kolam Bulat',
    subtitle: 'D1 t50 – D5 · Bahan A12–Orchid',
    priceLabel: getCatalogPriceRange('kolam-bulat-tanpa-rangka-talang', 'Rp 230 rb – 1,8 jt'),
    image: '/src/assets/images/kolam_bulat_talang_1796224338592.jpg',
    configKind: 'bulat',
    shape: 'bulat',
    bulatPackage: 'tanpa-rangka',
    defaultSizeId: 'd2',
    defaultMaterialId: 'semikaret',
    allowedMaterialIds: ['a12', 'a15', 'a20', 'semikaret', 'orchid'],
  },
  {
    id: 'bulat-saja-oren-biru',
    name: 'Terpal Bulat Saja (Oren–Biru)',
    category: 'Kolam Bulat',
    subtitle: 'D1 t50 – D5 · Bahan A12 / A15 / PVC',
    priceLabel: getCatalogPriceRange('kolam-bulat-terpal-saja', 'Rp 35 rb – 1,2 jt'),
    image: '/src/assets/images/kolam_bulat_oren_1796224340860.jpg',
    configKind: 'bulat',
    shape: 'bulat',
    bulatPackage: 'terpal-saja',
    defaultSizeId: 'd2',
    defaultMaterialId: 'a12',
    allowedMaterialIds: ['a12', 'a15', 'a20', 'semikaret', 'orchid'],
  },
  {
    id: 'bulat-saja-hijau-a20',
    name: 'Terpal Bulat Saja (Hijau A20)',
    category: 'Kolam Bulat',
    subtitle: 'D1 t50 – D5 · Tebal Anti-UV Ganda',
    priceLabel: getRoundPriceRange('terpal-saja', 'a20'),
    image: '/src/assets/images/kolam_bulat_hijau_1796224341501.jpg',
    configKind: 'bulat',
    shape: 'bulat',
    bulatPackage: 'terpal-saja',
    defaultSizeId: 'd2',
    defaultMaterialId: 'a20',
    allowedMaterialIds: ['a15', 'a20', 'semikaret', 'orchid'],
  },
  {
    id: 'kotak-oren-biru-a12',
    name: 'Kolam Kotak Oren–Biru (A5–A12)',
    category: 'Kolam Kotak',
    subtitle: 'Pilihan hemat untuk bibit & pekarangan',
    priceLabel: formatPriceRange(
      calculatePondEstimate({ shape: 'kotak', length: 2, width: 1, height: 0.5, materialId: 'a5' }).totalPrice,
      calculatePondEstimate({ shape: 'kotak', length: 4, width: 2, height: 1.0, materialId: 'a12' }).totalPrice
    ),
    image: '/src/assets/images/kotak_oren_biru_1796225802906.jpg',
    configKind: 'kotak',
    shape: 'kotak',
    defaultSizeId: '2x1x05',
    defaultMaterialId: 'a12',
    allowedMaterialIds: ['a5', 'a8', 'a12', 'a15'],
  },
  {
    id: 'kotak-a15-orchid',
    name: 'Kolam Kotak (A15 – Orchid)',
    category: 'Kolam Kotak',
    subtitle: 'Ukuran 2×1 – 4×2m · Custom P×L×T',
    priceLabel: getCatalogPriceRange('kolam-kotak-terpal', 'Rp 62 rb – 605 rb'),
    image: '/src/assets/images/product_kolam_kotak_terpal_1796187632421.jpg',
    configKind: 'kotak',
    shape: 'kotak',
    defaultSizeId: '3x2x1',
    defaultMaterialId: 'a20',
    allowedMaterialIds: ['a12', 'a15', 'a20', 'semikaret', 'orchid'],
  },
  {
    id: 'lembaran-hijau-a20',
    name: 'Terpal Lembaran Hijau (A20)',
    category: 'Terpal Lembaran',
    subtitle: 'Potong & press custom · Rp 13.500/m²',
    priceLabel: formatPriceRange(
      calculatePondEstimate({ shape: 'lembaran', length: 3, width: 4, materialId: 'a20' }).totalPrice,
      calculatePondEstimate({ shape: 'lembaran', length: 6, width: 8, materialId: 'a20' }).totalPrice
    ),
    image: '/assets/aistudio/lembaran_d61b900d.jpeg',
    configKind: 'lembaran',
    shape: 'lembaran',
    defaultSizeId: '4x6',
    defaultMaterialId: 'a20',
    allowedMaterialIds: ['a12', 'a15', 'a20', 'semikaret', 'orchid'],
  },
  {
    id: 'lembaran-custom-roll',
    name: 'Terpal Lembaran Custom / Roll',
    category: 'Terpal Lembaran',
    subtitle: 'Bahan A5 – Orchid · Rp 9,5–28 rb/m²',
    priceLabel: getCatalogPriceRange('terpal-lembaran-custom', 'Rp 138 rb – 672 rb'),
    image: '/src/assets/images/product_terpal_lembaran_roll_1796187632520.jpg',
    configKind: 'lembaran',
    shape: 'lembaran',
    defaultSizeId: '4x6',
    defaultMaterialId: 'a12',
    allowedMaterialIds: ['a5', 'a8', 'a12', 'a15', 'a20', 'semikaret', 'orchid'],
  },
  {
    id: 'rangka-wiremesh-talang',
    name: 'Rangka Wiremesh & Karpet Talang',
    category: 'Rangka & Layanan',
    subtitle: 'Kelengkapan dinding & rangka kolam',
    priceLabel: 'Sesuai ukuran kolam',
    image: '/src/assets/images/proses_pasang_rangka_wiremesh_1796887961365.jpg',
    configKind: 'komponen',
    defaultSizeId: 'd2',
  },
  {
    id: 'sambungan-press-drain',
    name: 'Sambungan Press / Central Drain',
    category: 'Rangka & Layanan',
    subtitle: 'Klaim garansi press & saluran drain',
    priceLabel: `Drain ${formatRupiah(CENTRAL_DRAIN_PRICE)}`,
    image: '/src/assets/images/proses_press_pemanas_terpal_1796887960175.jpg',
    configKind: 'komponen',
    defaultSizeId: 'd2',
    fixedPrice: CENTRAL_DRAIN_PRICE,
  },
  {
    id: 'layanan-pasang-kirim',
    name: 'Pelayanan Admin, Pasang & Kirim',
    category: 'Rangka & Layanan',
    subtitle: 'Kendala CS, pemasangan, COD & kargo',
    priceLabel: 'Layanan & Pengiriman',
    image: '/src/assets/images/proses_isi_air_kolam_siap_1796887960134.jpg',
    configKind: 'layanan',
    defaultSizeId: 'respon-admin',
  },
];

const RESOLUTION_OPTIONS = [
  'Service / Perbaikan Garansi Workshop',
  'Kirim Ulang Bagian Kurang / Tukar Unit Baru',
  'Pengembalian Dana Sebagian / Penuh (Refund)',
  'Kunjungan / Penanganan Teknisi ke Lokasi',
  'Evaluasi Pelayanan & Tindak Lanjut CS',
] as const;

const TICKETS_STORAGE_KEY = 'kavana_cs_tickets_v1';

function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatReadableDate(iso: string): string {
  if (!iso) return '-';
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  const dt = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  return dt.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function ContactPage() {
  const [activeTab, setActiveTab] = useState<ContactTab>('komplain');
  const shouldReduceMotion = useReducedMotion();

  // State Pusat Komplain Pelanggan Praktis (Checklist Produk Bergambar)
  const [complaintCategory, setComplaintCategory] = useState<ComplaintCategoryId>('produk');
  const [complaintReason, setComplaintReason] = useState<string>(REASONS_BY_CATEGORY.produk[0]);
  const [resolutionType, setResolutionType] = useState<string>(RESOLUTION_OPTIONS[0]);
  const [complaintDate, setComplaintDate] = useState<string>(getTodayIsoDate);
  const [purchaseDate, setPurchaseDate] = useState<string>('');
  const [complainantName, setComplainantName] = useState('');
  const [complainantPhone, setComplainantPhone] = useState('');
  const [complainantAddress, setComplainantAddress] = useState('');
  const [receiptCode, setReceiptCode] = useState('');
  const [pickerCategory, setPickerCategory] = useState<PickerFilterCategory>('Semua');
  const [selectedProductIds, setSelectedProductIds] = useState<string[]>([]);
  const [selectedConfigs, setSelectedConfigs] = useState<Record<string, SelectedItemConfig>>({});
  const [serviceRating, setServiceRating] = useState<number>(0);
  const [complaintDetail, setComplaintDetail] = useState('');
  const [complaintError, setComplaintError] = useState('');
  const [submittedTicket, setSubmittedTicket] = useState<SubmittedComplaintTicket | null>(null);
  const [copiedTicketText, setCopiedTicketText] = useState(false);
  const [ticketHistory, setTicketHistory] = useState<SubmittedComplaintTicket[]>(() => {
    try {
      const saved = window.localStorage.getItem(TICKETS_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as SubmittedComplaintTicket[]) : [];
    } catch {
      return [];
    }
  });
  const [archiveSearch, setArchiveSearch] = useState('');
  const [archiveCategoryFilter, setArchiveCategoryFilter] = useState<string>('Semua');
  const [expandedTicketCode, setExpandedTicketCode] = useState<string | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [confirmDeleteCode, setConfirmDeleteCode] = useState<string | null>(null);
  const [isExportingDoc, setIsExportingDoc] = useState<string | null>(null);
  const [archiveNotice, setArchiveNotice] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const restoreInputRef = useRef<HTMLInputElement | null>(null);

  // State Formulir Konsultasi Pemesanan Cepat
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [pondNeed, setPondNeed] = useState('Kolam Bulat Orchid D3 Full Set');
  const [message, setMessage] = useState('');
  const [preparedOrderLink, setPreparedOrderLink] = useState<string | null>(null);
  const [orderError, setOrderError] = useState('');

  useEffect(() => {
    try {
      window.localStorage.setItem(TICKETS_STORAGE_KEY, JSON.stringify(ticketHistory.slice(0, 200)));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [ticketHistory]);

  const showArchiveNotice = (type: 'success' | 'error', text: string) => {
    setArchiveNotice({ type, text });
    window.setTimeout(() => {
      setArchiveNotice((current) => (current?.text === text ? null : current));
    }, 3600);
  };

  const filteredTicketHistory = useMemo(() => {
    const keyword = archiveSearch.trim().toLowerCase();
    return ticketHistory.filter((item) => {
      if (archiveCategoryFilter !== 'Semua' && item.categoryLabel !== archiveCategoryFilter) {
        return false;
      }
      if (!keyword) return true;
      return (
        item.ticketCode.toLowerCase().includes(keyword) ||
        item.customerName.toLowerCase().includes(keyword) ||
        item.productName.toLowerCase().includes(keyword) ||
        item.detail.toLowerCase().includes(keyword) ||
        item.reason.toLowerCase().includes(keyword)
      );
    });
  }, [ticketHistory, archiveSearch, archiveCategoryFilter]);

  const archiveSummary = useMemo(() => {
    const total = ticketHistory.length;
    const pending = ticketHistory.filter((t) => (t.status ?? 'Menunggu') === 'Menunggu').length;
    const processing = ticketHistory.filter((t) => t.status === 'Diproses').length;
    const done = ticketHistory.filter((t) => t.status === 'Selesai').length;
    const rated = ticketHistory.filter((t) => t.rating > 0);
    const avgRating =
      rated.length > 0
        ? (rated.reduce((sum, t) => sum + t.rating, 0) / rated.length).toFixed(1)
        : '-';
    return { total, pending, processing, done, avgRating, ratedCount: rated.length };
  }, [ticketHistory]);

  const handleUpdateTicketStatus = (ticketCode: string, nextStatus: ComplaintTicketStatus) => {
    setTicketHistory((prev) =>
      prev.map((item) => (item.ticketCode === ticketCode ? { ...item, status: nextStatus } : item))
    );
    setSubmittedTicket((prev) =>
      prev && prev.ticketCode === ticketCode ? { ...prev, status: nextStatus } : prev
    );
  };

  const handleDeleteTicket = (ticketCode: string) => {
    setTicketHistory((prev) => prev.filter((item) => item.ticketCode !== ticketCode));
    setSubmittedTicket((prev) => (prev && prev.ticketCode === ticketCode ? null : prev));
    setConfirmDeleteCode(null);
    showArchiveNotice('success', `Tiket #${ticketCode} dihapus dari riwayat.`);
  };

  const handleExportDocument = async (
    format: 'xlsx' | 'pdf' | 'doc' | 'txt' | 'json',
    ticketsToExport: SubmittedComplaintTicket[],
    prefix?: string
  ) => {
    if (ticketsToExport.length === 0) {
      showArchiveNotice('error', 'Belum ada data komplain yang bisa diunduh.');
      return;
    }
    setIsExportingDoc(format);
    try {
      if (format === 'xlsx') {
        exportTicketsToExcelXlsx(ticketsToExport, prefix);
        showArchiveNotice('success', 'File Excel (.xlsx) lengkap 3 sheet berhasil diunduh.');
      } else if (format === 'pdf') {
        await exportTicketsToPdf(ticketsToExport, prefix);
        showArchiveNotice('success', 'File PDF (.pdf) bergambar berhasil diunduh.');
      } else if (format === 'txt') {
        exportTicketsToTxt(ticketsToExport, prefix);
        showArchiveNotice('success', 'Dokumen ringkasan teks (.txt) berhasil diunduh.');
      } else if (format === 'json') {
        exportTicketsToJsonBackup(ticketsToExport, prefix);
        showArchiveNotice('success', 'File cadangan arsip (.json) berhasil disimpan.');
      } else {
        await exportTicketsToWordDoc(ticketsToExport, prefix);
        showArchiveNotice('success', 'Dokumen Word bergambar (.doc) berhasil diunduh.');
      }
    } catch {
      showArchiveNotice('error', 'Gagal menyiapkan dokumen unduhan. Silakan coba lagi.');
    } finally {
      setIsExportingDoc(null);
    }
  };

  const handleRestoreBackupFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const restored = parseTicketsFromJsonBackup(text);
      if (restored.length === 0) {
        showArchiveNotice('error', 'File cadangan kosong atau tidak sesuai format.');
        return;
      }
      setTicketHistory((prev) => {
        const mergedMap = new Map<string, SubmittedComplaintTicket>();
        for (const item of [...restored, ...prev]) {
          mergedMap.set(item.ticketCode, { ...item, status: item.status ?? 'Menunggu' });
        }
        return Array.from(mergedMap.values()).slice(0, 200);
      });
      showArchiveNotice('success', `${restored.length} data arsip berhasil dipulihkan ke web.`);
    } catch {
      showArchiveNotice('error', 'File cadangan tidak dapat dibaca. Pastikan memilih file .json arsip.');
    }
  };

  const filteredPickerItems = useMemo(() => {
    if (pickerCategory === 'Semua') return COMPLAINT_PRODUCT_ITEMS;
    return COMPLAINT_PRODUCT_ITEMS.filter((item) => item.category === pickerCategory);
  }, [pickerCategory]);

  const selectedProductItems = useMemo(
    () => COMPLAINT_PRODUCT_ITEMS.filter((item) => selectedProductIds.includes(item.id)),
    [selectedProductIds]
  );

  const evaluatedSelectedProducts = useMemo(
    () =>
      selectedProductItems.map((item) =>
        evaluateSelectedItem(item, selectedConfigs[item.id] ?? getDefaultConfigForItem(item))
      ),
    [selectedProductItems, selectedConfigs]
  );

  const selectedEstimatedTotal = useMemo(
    () => evaluatedSelectedProducts.reduce((sum, item) => sum + (item.estimatedPrice ?? 0), 0),
    [evaluatedSelectedProducts]
  );

  const toggleProductSelection = (productId: string) => {
    setSelectedProductIds((prev) => {
      if (prev.includes(productId)) {
        return prev.filter((id) => id !== productId);
      }
      const itemDef = COMPLAINT_PRODUCT_ITEMS.find((p) => p.id === productId);
      if (itemDef) {
        setSelectedConfigs((cfgPrev) =>
          cfgPrev[productId]
            ? cfgPrev
            : { ...cfgPrev, [productId]: getDefaultConfigForItem(itemDef) }
        );
      }
      return [...prev, productId];
    });
  };

  const updateSelectedConfig = (productId: string, patch: Partial<SelectedItemConfig>) => {
    const itemDef = COMPLAINT_PRODUCT_ITEMS.find((p) => p.id === productId);
    if (!itemDef) return;
    setSelectedConfigs((prev) => ({
      ...prev,
      [productId]: {
        ...(prev[productId] ?? getDefaultConfigForItem(itemDef)),
        ...patch,
      },
    }));
  };

  const clearAllSelectedProducts = () => {
    setSelectedProductIds([]);
    setSelectedConfigs({});
  };

  const handleCategoryChange = (catId: ComplaintCategoryId) => {
    setComplaintCategory(catId);
    setComplaintReason(REASONS_BY_CATEGORY[catId][0]);
    if (
      (catId === 'pelayanan' || catId === 'pengiriman') &&
      !selectedProductIds.includes('layanan-pasang-kirim')
    ) {
      const layananDef = COMPLAINT_PRODUCT_ITEMS.find((p) => p.id === 'layanan-pasang-kirim');
      if (layananDef) {
        setSelectedConfigs((prev) =>
          prev['layanan-pasang-kirim']
            ? prev
            : { ...prev, 'layanan-pasang-kirim': getDefaultConfigForItem(layananDef) }
        );
      }
      setSelectedProductIds((prev) => [...prev, 'layanan-pasang-kirim']);
    }
    setSubmittedTicket(null);
  };

  const handleComplaintSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (
      !complaintDate ||
      !complainantName.trim() ||
      !complainantPhone.trim() ||
      !complaintDetail.trim()
    ) {
      setComplaintError(
        'Mohon lengkapi tanggal komplain, nama lengkap, nomor WhatsApp, dan uraian keluhan.'
      );
      return;
    }
    setComplaintError('');

    const now = new Date();
    const dateCode = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
      now.getDate()
    ).padStart(2, '0')}`;
    const ticketCode = `KT-CS-${dateCode}-${Math.floor(1000 + Math.random() * 9000)}`;
    const categoryObj =
      COMPLAINT_CATEGORIES.find((c) => c.id === complaintCategory) ?? COMPLAINT_CATEGORIES[0];

    const productSummaryText =
      evaluatedSelectedProducts.length > 0
        ? evaluatedSelectedProducts.map((item) => item.name).join(', ')
        : 'Keluhan umum / belum mencentang produk';

    const detailedProductLines =
      evaluatedSelectedProducts.length > 0
        ? evaluatedSelectedProducts
            .map((item) => {
              const specs: string[] = [];
              if (item.selectedSize) specs.push(item.selectedSize);
              if (item.selectedMaterial) specs.push(`Bahan ${item.selectedMaterial}`);
              if (item.estimatedPrice) specs.push(`Est. ${formatRupiah(item.estimatedPrice)}`);
              return `  • ${item.name}${specs.length > 0 ? `\n    ${specs.join(' | ')}` : ''}`;
            })
            .join('\n')
        : '  - Keluhan umum / belum mencentang produk';

    const whatsappText =
      `*PUSAT KOMPLAIN & RESOLUSI CS — KAVANA TERPAL*\n` +
      `================================\n` +
      `No. Tiket Komplain : #${ticketCode}\n` +
      `Tanggal Pengajuan  : ${formatReadableDate(complaintDate)}\n` +
      `Tanggal Beli/Terima: ${purchaseDate ? formatReadableDate(purchaseDate) : '-'}\n` +
      `--------------------------------\n` +
      `*PRODUK & KATEGORI KOMPLAIN*\n` +
      `Produk Dipilih     :\n${detailedProductLines}\n` +
      (selectedEstimatedTotal > 0
        ? `Est. Nilai Produk  : ${formatRupiah(selectedEstimatedTotal)}\n`
        : '') +
      `Bagian Keluhan     : ${categoryObj.label}\n` +
      `Alasan Spesifik    : ${complaintReason}\n` +
      `Solusi Diinginkan  : ${resolutionType}\n` +
      (serviceRating > 0 ? `Penilaian Awal     : ${serviceRating}/5 Bintang\n` : '') +
      `--------------------------------\n` +
      `*IDENTITAS PELANGGAN*\n` +
      `Nama Pelanggan     : ${complainantName.trim()}\n` +
      `No. WhatsApp       : ${complainantPhone.trim()}\n` +
      `Alamat / Kota      : ${complainantAddress.trim() || '-'}\n` +
      `No. Struk / Nota   : ${receiptCode.trim() || '-'}\n` +
      `--------------------------------\n` +
      `*URAIAN KELUHAN*\n` +
      `${complaintDetail.trim()}\n` +
      `================================\n` +
      `Mohon bantuannya tim CS Kavana Terpal untuk pengecekan dan tindak lanjut tiket #${ticketCode}. Terima kasih.`;

    const newTicket: SubmittedComplaintTicket = {
      ticketCode,
      submittedAt:
        now.toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }) + ' WIB',
      complaintDate: formatReadableDate(complaintDate),
      purchaseDate: purchaseDate ? formatReadableDate(purchaseDate) : '-',
      categoryLabel: categoryObj.label,
      reason: complaintReason,
      resolution: resolutionType,
      productName: productSummaryText,
      selectedProducts: evaluatedSelectedProducts,
      estimatedTotal: selectedEstimatedTotal > 0 ? selectedEstimatedTotal : undefined,
      rating: serviceRating,
      status: 'Menunggu',
      customerName: complainantName.trim(),
      customerPhone: complainantPhone.trim(),
      customerAddress: complainantAddress.trim() || '-',
      receiptCode: receiptCode.trim() || '-',
      detail: complaintDetail.trim(),
      whatsappText,
    };

    setSubmittedTicket(newTicket);
    setTicketHistory((prev) => [newTicket, ...prev].slice(0, 200));
    setCopiedTicketText(false);
    showArchiveNotice(
      'success',
      `Tiket #${newTicket.ticketCode} tersimpan permanen di arsip web lengkap dengan gambar produk.`
    );
  };

  const handleCopyTicket = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTicketText(true);
      window.setTimeout(() => setCopiedTicketText(false), 1800);
    } catch {
      // Clipboard blocked fallback ignored
    }
  };

  const handleResetComplaintForm = () => {
    setSubmittedTicket(null);
    setComplaintDetail('');
    setSelectedProductIds([]);
    setSelectedConfigs({});
    setServiceRating(0);
    setComplaintError('');
  };

  const handleOrderSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !city.trim()) {
      setOrderError('Mohon isi nama dan kota/kecamatan tujuan terlebih dahulu.');
      return;
    }
    setOrderError('');
    const text =
      `Halo Kavana Terpal, saya ingin konsultasi/memesan:\n` +
      `- Nama: ${name.trim()}\n` +
      `- Lokasi: ${city.trim()}\n` +
      `- Kebutuhan: ${pondNeed}\n` +
      (message.trim() ? `- Catatan: ${message.trim()}` : '');

    setPreparedOrderLink(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`);
  };

  const activeReasons = REASONS_BY_CATEGORY[complaintCategory];

  return (
    <section className="bg-water-surface py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <motion.p
            initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="inline-block font-editorial text-lg leading-snug tracking-[0.01em] text-[#0284C7] sm:text-xl text-water-interactive cursor-default"
          >
            Kontak Workshop &amp; Pusat Komplain Pelanggan
          </motion.p>
          <motion.h1
            initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            className="water-title-flow mt-1.5 text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl cursor-default"
          >
            Hubungi Kavana Terpal &amp; Pusat Komplain CS
          </motion.h1>
          <motion.p
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="copy-water-hover mt-2 font-sans text-base font-normal leading-relaxed text-slate-700"
          >
            Centang produk atau layanan yang ingin dikomplain, pilih bagian keluhan, lalu kirim
            tiket laporan langsung ke tim CS resmi kami.
          </motion.p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Kolom Kiri: Kontak CS Pengaduan & Detail Workshop */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-5 lg:col-span-5"
          >
            {/* Kartu Khusus Kontak CS Pengaduan & Garansi Service */}
            <div className="rounded-2xl border border-[#38BDF8] bg-gradient-to-br from-[#062A56] via-[#094382] to-[#0284C7] p-6 text-white shadow-lg shadow-[#094382]/20">
              <div className="flex items-start gap-3">
                <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 text-[#7DD3FC]">
                  <Headset className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <div className="font-display text-xs font-semibold uppercase tracking-wider text-[#7DD3FC]">
                    Pusat Resolusi &amp; Purna Jual
                  </div>
                  <h2 className="mt-0.5 font-display text-lg font-bold tracking-tight text-white">
                    Kontak CS Pengaduan &amp; Service
                  </h2>
                </div>
              </div>

              <p className="mt-3 font-sans text-xs leading-relaxed text-sky-100/95 sm:text-sm">
                Punya kendala produk terpal, kelengkapan kurang, pengalaman pelayanan, atau paket
                pengiriman? Tinggal centang produk terkait dan pilih solusi yang Anda inginkan.
              </p>

              <div className="mt-4 space-y-2 rounded-xl bg-white/10 p-3.5 text-xs text-sky-100">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sky-200">Hotline CS WhatsApp</span>
                  <span className="font-display font-bold tabular-nums text-white">
                    {WHATSAPP_DISPLAY}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sky-200">Jam Respon CS</span>
                  <span className="font-medium text-white">Senin – Sabtu, 08.00 – 17.00 WIB</span>
                </div>
                <div className="flex items-center gap-1.5 pt-1 text-[#7DD3FC]">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Garansi service sambungan press, tukar unit &amp; tindak lanjut cepat</span>
                </div>
              </div>

              <a
                href={`${WHATSAPP_URL}?text=${encodeURIComponent(
                  'Halo CS Pengaduan Kavana Terpal, saya ingin menyampaikan komplain / pengajuan resolusi produk atau pelayanan.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-water mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-2.5 font-display text-xs font-semibold text-[#062A56] hover:bg-[#E0F2FE]"
              >
                <MessageCircle className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
                <span>Chat Langsung CS Pengaduan (WA)</span>
              </a>
            </div>

            {/* Kartu Info Bengkel & Sosial Media */}
            <div className="rounded-2xl border border-[#B8D6F5] bg-white p-6 shadow-sm space-y-5">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#094382]" aria-hidden="true" />
                <div>
                  <h2 className="water-heading-sharp text-sm font-bold uppercase tracking-wide">
                    Alamat Bengkel &amp; Service Center
                  </h2>
                  <p className="copy-water-hover mt-1 font-sans text-sm font-normal leading-relaxed text-slate-700">
                    {WORKSHOP_ADDRESS}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 border-t border-slate-100 pt-4">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#094382]" aria-hidden="true" />
                <div>
                  <h2 className="water-heading-sharp text-sm font-bold uppercase tracking-wide">
                    WhatsApp Resmi · Kavana Terpal
                  </h2>
                  <a
                    href={`${WHATSAPP_URL}?text=${encodeURIComponent(
                      'Halo Kavana Terpal, saya ingin konsultasi mengenai kolam terpal.'
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="nav-water-link mt-1 inline-block font-display text-base font-semibold tabular-nums text-[#094382]"
                  >
                    {WHATSAPP_DISPLAY}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3 border-t border-slate-100 pt-4">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#094382]" aria-hidden="true" />
                <div>
                  <h2 className="water-heading-sharp text-sm font-bold uppercase tracking-wide">
                    Jam Operasional
                  </h2>
                  <p className="copy-water-hover mt-1 font-sans text-sm font-normal leading-relaxed text-slate-700">
                    Senin – Sabtu: 08.00 – 17.00 WIB (Minggu janji temu khusus)
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 border-t border-slate-100 pt-4">
                <Truck className="mt-0.5 h-5 w-5 shrink-0 text-[#094382]" aria-hidden="true" />
                <div>
                  <h2 className="water-heading-sharp text-sm font-bold uppercase tracking-wide">
                    Area Layanan COD &amp; Pasang
                  </h2>
                  <p className="copy-water-hover mt-1 font-sans text-sm font-normal leading-relaxed text-slate-700">
                    Sukoharjo, Kota Solo, Karanganyar, Boyolali, Klaten, dan Sragen. Luar daerah
                    dikirim via kargo terpal lipat hemat ongkir.
                  </p>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-4">
                <h2 className="water-heading-sharp text-sm font-bold uppercase tracking-wide">
                  Media Sosial Resmi
                </h2>
                <div className="mt-2.5 flex flex-col gap-2.5">
                  <a
                    href={INSTAGRAM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="nav-water-link inline-flex w-fit items-center gap-2.5 font-sans text-sm font-normal text-[#062A56]"
                  >
                    <svg
                      className="h-4 w-4 shrink-0 text-[#094382]"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                    </svg>
                    <span>
                      Instagram: <span className="font-display font-semibold">{INSTAGRAM_HANDLE}</span>
                    </span>
                  </a>

                  <a
                    href={TIKTOK_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="nav-water-link inline-flex w-fit items-center gap-2.5 font-sans text-sm font-normal text-[#062A56]"
                  >
                    <svg
                      className="h-4 w-4 shrink-0 text-[#094382]"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                    </svg>
                    <span>
                      TikTok: <span className="font-display font-semibold">{TIKTOK_HANDLE}</span>
                    </span>
                  </a>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Kolom Kanan: Tab Pusat Komplain Pelanggan (Shopee-style) / Konsultasi Pemesanan */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-2xl border border-[#B8D6F5] bg-white p-6 sm:p-8 shadow-sm lg:col-span-7"
          >
            {/* Segmented Switcher */}
            <div
              role="tablist"
              aria-label="Jenis Formulir Kontak"
              className="grid grid-cols-1 gap-2 rounded-xl bg-[#EEF6FF] p-1.5 sm:grid-cols-2"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'komplain'}
                onClick={() => setActiveTab('komplain')}
                className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-4 py-2 font-display text-xs font-bold transition-all cursor-pointer sm:text-sm ${
                  activeTab === 'komplain'
                    ? 'bg-gradient-to-r from-[#094382] to-[#0284C7] text-white shadow-xs'
                    : 'text-[#062A56] hover:bg-white/70'
                }`}
              >
                <Wrench className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Pusat Komplain &amp; Pengajuan Solusi</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'konsultasi'}
                onClick={() => setActiveTab('konsultasi')}
                className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-4 py-2 font-display text-xs font-bold transition-all cursor-pointer sm:text-sm ${
                  activeTab === 'konsultasi'
                    ? 'bg-gradient-to-r from-[#094382] to-[#0284C7] text-white shadow-xs'
                    : 'text-[#062A56] hover:bg-white/70'
                }`}
              >
                <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Konsultasi &amp; Pemesanan Cepat</span>
              </button>
            </div>

            {activeTab === 'komplain' ? (
              <div className="mt-6">
                {submittedTicket ? (
                  /* Tampilan Tiket Pengajuan Komplain Pelanggan (Ala Shopee Resolution Center) */
                  <div className="space-y-5">
                    <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-4">
                      <div className="flex items-start gap-2.5 text-emerald-900">
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                        <div>
                          <div className="font-display text-sm font-bold">
                            Pengajuan Komplain #{submittedTicket.ticketCode} Berhasil Dibuat
                          </div>
                          <p className="mt-1 font-sans text-xs leading-relaxed text-emerald-900">
                            Kirim laporan ini ke WhatsApp CS Kavana Terpal. Tim kami akan segera
                            meninjau tiket dan memberikan solusi terbaik dalam 1×24 jam.
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Alur Status Tiket (3 Langkah) */}
                    <div className="grid grid-cols-3 gap-2 rounded-xl border border-[#CBE3FA] bg-[#F8FBFF] p-3.5 text-center">
                      <div className="space-y-1">
                        <div className="mx-auto flex h-7 w-7 items-center justify-center rounded-full bg-[#094382] font-display text-xs font-bold text-white">
                          1
                        </div>
                        <div className="font-display text-[11px] font-bold text-[#062A56]">
                          Komplain Dibuat
                        </div>
                      </div>
                      <div className="space-y-1">
                        <div className="mx-auto flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#0284C7] bg-white font-display text-xs font-bold text-[#0284C7]">
                          2
                        </div>
                        <div className="font-display text-[11px] font-semibold text-[#0284C7]">
                          Tinjauan CS
                        </div>
                      </div>
                      <div className="space-y-1 opacity-70">
                        <div className="mx-auto flex h-7 w-7 items-center justify-center rounded-full border border-slate-300 bg-white font-display text-xs font-bold text-slate-500">
                          3
                        </div>
                        <div className="font-display text-[11px] font-medium text-slate-600">
                          Proses Solusi
                        </div>
                      </div>
                    </div>

                    {/* Ringkasan Tiket & Foto Bukti Pelanggan */}
                    <div className="rounded-2xl border border-[#96C3F0] bg-[#F8FBFF] p-5 space-y-4">
                      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-dashed border-[#96C3F0] pb-3">
                        <div>
                          <div className="font-mono text-xs font-bold tabular-nums text-[#094382]">
                            #{submittedTicket.ticketCode}
                          </div>
                          <h3 className="mt-0.5 font-display text-base font-bold text-[#062A56]">
                            {submittedTicket.categoryLabel} · {submittedTicket.reason}
                          </h3>
                        </div>
                        <span className="font-sans text-xs font-medium text-slate-600 tabular-nums">
                          {submittedTicket.complaintDate} · {submittedTicket.submittedAt}
                        </span>
                      </div>

                      <dl className="grid grid-cols-1 gap-x-4 gap-y-2 text-xs sm:grid-cols-2">
                        <div>
                          <dt className="text-slate-500">Pelanggan</dt>
                          <dd className="font-semibold text-[#062A56]">
                            {submittedTicket.customerName} ({submittedTicket.customerPhone})
                          </dd>
                        </div>
                        <div>
                          <dt className="text-slate-500">No. Nota / Alamat</dt>
                          <dd className="font-medium text-[#062A56]">
                            {submittedTicket.receiptCode} · {submittedTicket.customerAddress}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-slate-500">Produk / Layanan Terkait</dt>
                          <dd className="font-semibold text-[#062A56]">
                            {submittedTicket.productName}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-slate-500">Solusi yang Diajukan</dt>
                          <dd className="font-semibold text-[#094382]">
                            {submittedTicket.resolution}
                          </dd>
                        </div>
                      </dl>

                      <div className="rounded-xl border border-sky-100 bg-white p-3.5 text-xs text-slate-700">
                        <div className="font-semibold text-[#062A56]">Uraian Keluhan:</div>
                        <p className="mt-1 leading-relaxed">{submittedTicket.detail}</p>
                        {submittedTicket.rating > 0 && (
                          <div className="mt-2 flex items-center gap-1 text-amber-600">
                            <span className="font-medium text-slate-600">Penilaian Awal:</span>
                            <span className="font-semibold tabular-nums">
                              {submittedTicket.rating}/5 Bintang
                            </span>
                          </div>
                        )}
                      </div>

                      {submittedTicket.selectedProducts &&
                        submittedTicket.selectedProducts.length > 0 && (
                          <div className="space-y-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-display text-xs font-bold uppercase tracking-wider text-[#0284C7]">
                                Produk &amp; Spesifikasi yang Dikomplain ({submittedTicket.selectedProducts.length})
                              </span>
                              {submittedTicket.estimatedTotal && submittedTicket.estimatedTotal > 0 && (
                                <span className="font-display text-xs font-bold tabular-nums text-[#094382]">
                                  Est. Total: {formatRupiah(submittedTicket.estimatedTotal)}
                                </span>
                              )}
                            </div>
                            <div className="grid grid-cols-1 gap-2">
                              {submittedTicket.selectedProducts.map((item) => (
                                <div
                                  key={item.id}
                                  className="flex items-center justify-between gap-3 rounded-xl border border-[#CBE3FA] bg-white p-2.5"
                                >
                                  <div className="flex min-w-0 items-center gap-2.5">
                                    <img
                                      src={item.image}
                                      alt={item.name}
                                      referrerPolicy="no-referrer"
                                      className="h-12 w-12 shrink-0 rounded-lg object-cover border border-sky-100"
                                    />
                                    <div className="min-w-0">
                                      <div className="truncate font-display text-xs font-bold text-[#062A56]">
                                        {item.name}
                                      </div>
                                      {(item.selectedSize || item.selectedMaterial) && (
                                        <div className="mt-0.5 font-sans text-[11px] font-medium text-slate-600">
                                          {[item.selectedSize, item.selectedMaterial ? `Bahan ${item.selectedMaterial}` : null]
                                            .filter(Boolean)
                                            .join(' · ')}
                                        </div>
                                      )}
                                      {!item.selectedSize && !item.selectedMaterial && (
                                        <div className="font-sans text-[11px] text-slate-500">
                                          {item.priceLabel}
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                  <div className="shrink-0 text-right font-display text-xs font-bold tabular-nums text-[#094382]">
                                    {item.estimatedPrice ? formatRupiah(item.estimatedPrice) : item.priceLabel}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                    </div>

                    <div className="space-y-2.5">
                      <a
                        href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                          submittedTicket.whatsappText
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-water inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#094382] via-[#0B5BB5] to-[#0284C7] px-6 py-3 font-display text-sm font-semibold text-white shadow-md cursor-pointer"
                      >
                        <MessageCircle className="h-4 w-4" aria-hidden="true" />
                        <span>Kirim Laporan Komplain ke WhatsApp CS</span>
                      </a>

                      <div className="rounded-lg border border-sky-200 bg-sky-50/90 px-3.5 py-2.5 font-sans text-[11px] leading-relaxed text-[#062A56]">
                        <strong>Info Penting:</strong> Walaupun di WhatsApp hanya terkirim teks,{' '}
                        <strong>seluruh gambar produk, ukuran, bahan, dan komentar Anda tetap tersimpan</strong>{' '}
                        di arsip riwayat halaman ini dan dapat diunduh sebagai dokumen resmi kapan saja.
                      </div>

                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                        <button
                          type="button"
                          onClick={() => handleCopyTicket(submittedTicket.whatsappText)}
                          className="btn-water inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-[#96C3F0] bg-white px-4 py-2 font-display text-xs font-semibold text-[#062A56] hover:bg-[#EBF6FF] cursor-pointer"
                        >
                          {copiedTicketText ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                              <span>Tersalin</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
                              <span>Salin Teks</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            handleExportDocument(
                              'pdf',
                              [submittedTicket],
                              `Tiket-${submittedTicket.ticketCode}-Kavana-Terpal`
                            )
                          }
                          disabled={isExportingDoc !== null}
                          className="btn-water inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-[#0284C7] bg-[#EFF7FF] px-4 py-2 font-display text-xs font-semibold text-[#094382] hover:bg-[#DCEEFF] cursor-pointer disabled:opacity-60"
                        >
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{isExportingDoc === 'pdf' ? 'Menyiapkan PDF...' : 'Unduh PDF + Foto'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleResetComplaintForm}
                          className="btn-water min-h-10 rounded-full border border-[#96C3F0] bg-white px-4 py-2 font-display text-xs font-semibold text-[#062A56] hover:bg-[#EBF6FF] cursor-pointer"
                        >
                          Komplain Baru
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Formulir Komplain Praktis dengan Checklist Produk Bergambar */
                  <div>
                    <h2 className="water-heading-sharp text-xl font-bold tracking-tight">
                      Formulir Komplain &amp; Layanan Pelanggan
                    </h2>
                    <p className="copy-water-hover mt-1 font-sans text-sm font-normal leading-relaxed text-slate-600">
                      Setiap laporan tercatat dengan nomor tiket resmi &amp; langsung ditinjau
                      pengelola workshop Kavana Terpal.
                    </p>
                    <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-[#7CC4FA] bg-[#EFF7FF] px-3 py-1 font-display text-[11px] font-bold uppercase tracking-wider text-[#094382]">
                      <ShieldCheck className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
                      <span>Garansi Respon 1×24 Jam</span>
                    </div>

                    <form onSubmit={handleComplaintSubmit} className="mt-6 space-y-5">
                      {complaintError && (
                        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 font-sans text-xs font-normal text-red-700">
                          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>{complaintError}</span>
                        </div>
                      )}

                      {/* 1. Checklist Produk Bergambar + Pilih Ukuran & Bahan */}
                      <div className="rounded-xl border border-[#CBE3FA] bg-[#F8FBFF] p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="flex items-center gap-1.5 font-display text-xs font-bold text-[#062A56] sm:text-[13px]">
                            <Package className="h-4 w-4 text-[#0284C7] shrink-0" aria-hidden="true" />
                            <span>1. Klik Produk yang Ingin Dikomplain (Bisa Pilih Lebih dari Satu)</span>
                          </span>
                          {selectedProductIds.length > 0 && (
                            <button
                              type="button"
                              onClick={clearAllSelectedProducts}
                              className="font-display text-xs font-semibold text-[#0284C7] hover:text-red-600 transition-colors cursor-pointer"
                            >
                              Hapus Pilihan ({selectedProductIds.length})
                            </button>
                          )}
                        </div>

                        <p className="font-sans text-[11px] leading-relaxed text-slate-600">
                          Gambar mewakili bentuk &amp; paket kolam. Harga tampil sebagai rentang katalog—setelah
                          produk dicentang, Anda bisa memilih <strong>ukuran &amp; bahan</strong> langsung di bawahnya.
                        </p>

                        {/* Filter Kategori Produk */}
                        <div className="flex flex-wrap gap-1.5">
                          {PICKER_CATEGORIES.map((cat) => {
                            const active = pickerCategory === cat;
                            return (
                              <button
                                key={cat}
                                type="button"
                                onClick={() => setPickerCategory(cat)}
                                className={`min-h-8 rounded-full border px-3 py-1 font-display text-xs font-semibold transition-colors cursor-pointer ${
                                  active
                                    ? 'border-[#062A56] bg-[#062A56] text-white'
                                    : 'border-[#CBE3FA] bg-white text-[#062A56] hover:border-[#0284C7]'
                                }`}
                              >
                                {cat === 'Semua' ? 'Semua Produk' : cat}
                              </button>
                            );
                          })}
                        </div>

                        {/* Grid Kartu Produk 2 Kolom dengan Foto, Rentang Harga & Checkbox */}
                        <div className="max-h-72 overflow-y-auto pr-1">
                          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                            {filteredPickerItems.map((item) => {
                              const checked = selectedProductIds.includes(item.id);
                              return (
                                <button
                                  key={item.id}
                                  type="button"
                                  role="checkbox"
                                  aria-checked={checked}
                                  onClick={() => toggleProductSelection(item.id)}
                                  className={`group flex items-center justify-between gap-2.5 rounded-xl border p-2 text-left transition-all cursor-pointer ${
                                    checked
                                      ? 'border-[#094382] bg-[#DCEEFF] ring-1 ring-[#094382]/25'
                                      : 'border-[#CBE3FA] bg-white hover:border-[#0284C7]'
                                  }`}
                                >
                                  <div className="flex min-w-0 items-center gap-2.5">
                                    <img
                                      src={item.image}
                                      alt={item.name}
                                      referrerPolicy="no-referrer"
                                      className="h-13 w-13 shrink-0 rounded-lg border border-sky-100 object-cover"
                                    />
                                    <div className="min-w-0">
                                      <div className="truncate font-display text-xs font-bold text-[#062A56]">
                                        {item.name}
                                      </div>
                                      <div className="mt-0.5 truncate font-sans text-[10px] text-slate-500">
                                        {item.subtitle}
                                      </div>
                                      <div className="mt-0.5 font-display text-[11px] font-semibold tabular-nums text-[#094382]">
                                        {item.priceLabel}
                                      </div>
                                    </div>
                                  </div>

                                  <span
                                    aria-hidden="true"
                                    className={`mr-1 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                                      checked
                                        ? 'border-[#094382] bg-[#094382] text-white'
                                        : 'border-slate-300 bg-white group-hover:border-[#0284C7]'
                                    }`}
                                  >
                                    {checked && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Lapis 2: Rincian Ukuran & Bahan Otomatis untuk Produk yang Dicentang */}
                        {selectedProductItems.length > 0 && (
                          <div className="space-y-2.5 border-t border-[#CBE3FA] pt-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-display text-xs font-bold text-emerald-700">
                                Detail Produk Dipilih ({selectedProductItems.length}) — Atur Ukuran &amp; Bahan
                              </span>
                              <span className="font-sans text-[11px] text-slate-500">
                                Harga otomatis mengikuti pilihan
                              </span>
                            </div>

                            <div className="space-y-2">
                              {selectedProductItems.map((item) => {
                                const config = selectedConfigs[item.id] ?? getDefaultConfigForItem(item);
                                const sizeOptions = getSizeOptionsForItem(item);
                                const evaluated = evaluatedSelectedProducts.find((e) => e.id === item.id);
                                const availableMaterials = item.allowedMaterialIds
                                  ? MATERIAL_SPECS.filter((m) => item.allowedMaterialIds?.includes(m.id))
                                  : [];
                                const isCustomSize = config.sizeId === 'custom';

                                return (
                                  <div
                                    key={item.id}
                                    className="rounded-xl border border-[#96C3F0] bg-white p-3 space-y-2.5 shadow-xs"
                                  >
                                    <div className="flex items-start justify-between gap-2.5">
                                      <div className="flex min-w-0 items-center gap-2.5">
                                        <img
                                          src={item.image}
                                          alt={item.name}
                                          referrerPolicy="no-referrer"
                                          className="h-10 w-10 shrink-0 rounded-lg border border-sky-100 object-cover"
                                        />
                                        <div className="min-w-0">
                                          <div className="truncate font-display text-xs font-bold text-[#062A56]">
                                            {item.name}
                                          </div>
                                          <div className="font-sans text-[11px] font-medium tabular-nums text-[#094382]">
                                            {evaluated?.estimatedPrice
                                              ? `Est. ${formatRupiah(evaluated.estimatedPrice)}`
                                              : item.priceLabel}
                                          </div>
                                        </div>
                                      </div>

                                      <button
                                        type="button"
                                        onClick={() => toggleProductSelection(item.id)}
                                        aria-label={`Hapus ${item.name}`}
                                        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-500 transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                                      >
                                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                                      </button>
                                    </div>

                                    <div
                                      className={`grid grid-cols-1 gap-2 ${
                                        availableMaterials.length > 0 ? 'sm:grid-cols-2' : ''
                                      }`}
                                    >
                                      <div>
                                        <label
                                          htmlFor={`comp-size-${item.id}`}
                                          className="block font-sans text-[11px] font-medium text-slate-600"
                                        >
                                          {item.configKind === 'layanan'
                                            ? 'Jenis Layanan'
                                            : item.configKind === 'komponen'
                                              ? 'Ukuran Kolam Terkait'
                                              : 'Ukuran Produk'}
                                        </label>
                                        <select
                                          id={`comp-size-${item.id}`}
                                          value={config.sizeId}
                                          onChange={(e) =>
                                            updateSelectedConfig(item.id, { sizeId: e.target.value })
                                          }
                                          className="mt-1 min-h-9 w-full rounded-lg border border-[#A8CEF5] bg-[#F8FBFF] px-2.5 font-sans text-xs font-medium text-[#062A56] focus:border-[#094382] focus:outline-none focus:ring-2 focus:ring-[#094382]/20"
                                        >
                                          {sizeOptions.map((opt) => (
                                            <option key={opt.id} value={opt.id}>
                                              {opt.label}
                                            </option>
                                          ))}
                                        </select>
                                      </div>

                                      {availableMaterials.length > 0 && (
                                        <div>
                                          <label
                                            htmlFor={`comp-mat-${item.id}`}
                                            className="block font-sans text-[11px] font-medium text-slate-600"
                                          >
                                            Jenis Bahan Terpal
                                          </label>
                                          <select
                                            id={`comp-mat-${item.id}`}
                                            value={config.materialId ?? item.defaultMaterialId ?? availableMaterials[0].id}
                                            onChange={(e) =>
                                              updateSelectedConfig(item.id, { materialId: e.target.value })
                                            }
                                            className="mt-1 min-h-9 w-full rounded-lg border border-[#A8CEF5] bg-[#F8FBFF] px-2.5 font-sans text-xs font-medium text-[#062A56] focus:border-[#094382] focus:outline-none focus:ring-2 focus:ring-[#094382]/20"
                                          >
                                            {availableMaterials.map((mat) => (
                                              <option key={mat.id} value={mat.id}>
                                                {mat.shortName} · {formatRupiah(mat.pricePerSqm)}/m²
                                              </option>
                                            ))}
                                          </select>
                                        </div>
                                      )}
                                    </div>

                                    {isCustomSize && (
                                      <div>
                                        <input
                                          type="text"
                                          value={config.customSizeText ?? ''}
                                          onChange={(e) =>
                                            updateSelectedConfig(item.id, {
                                              customSizeText: e.target.value,
                                            })
                                          }
                                          placeholder={
                                            item.configKind === 'layanan'
                                              ? 'Tuliskan detail layanan yang dimaksud...'
                                              : 'Tuliskan ukuran custom (contoh: 2.5 × 3.5 × 0.8 m)'
                                          }
                                          className="min-h-9 w-full rounded-lg border border-[#A8CEF5] bg-white px-2.5 font-sans text-xs text-[#062A56] focus:border-[#094382] focus:outline-none focus:ring-2 focus:ring-[#094382]/20"
                                        />
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>

                            {selectedEstimatedTotal > 0 && (
                              <div className="flex flex-wrap items-baseline justify-between gap-2 rounded-lg border border-[#CBE3FA] bg-[#EFF7FF] px-3 py-2">
                                <div>
                                  <span className="font-display text-xs font-bold text-[#062A56]">
                                    Acuan Nilai Produk Dipilih
                                  </span>
                                  <span className="ml-1.5 font-sans text-[10px] text-slate-500">
                                    (estimasi harga katalog standar)
                                  </span>
                                </div>
                                <span className="font-display text-sm font-extrabold tabular-nums text-[#094382]">
                                  {formatRupiah(selectedEstimatedTotal)}
                                </span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* 2. Pilih Bagian Keluhan (Produk, Pelayanan & Lainnya) */}
                      <div>
                        <span className="block font-display text-xs font-bold uppercase tracking-wider text-[#062A56]">
                          2. Pilih Bagian Keluhan (Produk, Pelayanan &amp; Lainnya) *
                        </span>
                        <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                          {COMPLAINT_CATEGORIES.map((cat) => {
                            const Icon = cat.icon;
                            const active = complaintCategory === cat.id;
                            return (
                              <button
                                key={cat.id}
                                type="button"
                                onClick={() => handleCategoryChange(cat.id)}
                                className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition-all cursor-pointer ${
                                  active
                                    ? 'border-[#094382] bg-[#DCEEFF] text-[#062A56] ring-1 ring-[#094382]/30'
                                    : 'border-[#CBE3FA] bg-[#F8FBFF] text-slate-700 hover:border-[#0284C7] hover:bg-white'
                                }`}
                              >
                                <div
                                  className={`mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                                    active
                                      ? 'bg-[#094382] text-white'
                                      : 'bg-white text-[#0284C7] border border-[#CBE3FA]'
                                  }`}
                                >
                                  <Icon className="h-4 w-4" aria-hidden="true" />
                                </div>
                                <div>
                                  <div className="font-display text-xs font-bold">{cat.label}</div>
                                  <div className="mt-0.5 font-sans text-[11px] leading-snug text-slate-600">
                                    {cat.shortDesc}
                                  </div>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Alasan Spesifik & Solusi yang Diinginkan */}
                      <div className="rounded-xl border border-[#CBE3FA] bg-[#F8FBFF] p-4 space-y-4">
                        <div>
                          <span className="block font-display text-xs font-bold uppercase tracking-wider text-[#094382]">
                            Pilih Alasan Kendala Spesifik *
                          </span>
                          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                            {activeReasons.map((reason) => {
                              const active = complaintReason === reason;
                              return (
                                <button
                                  key={reason}
                                  type="button"
                                  onClick={() => setComplaintReason(reason)}
                                  className={`min-h-10 rounded-xl border px-3 py-2 text-left font-sans text-xs font-medium transition-colors cursor-pointer ${
                                    active
                                      ? 'border-[#094382] bg-[#094382] text-white'
                                      : 'border-[#CBE3FA] bg-white text-[#062A56] hover:border-[#0284C7]'
                                  }`}
                                >
                                  {reason}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="comp-resolution"
                            className="block font-sans text-xs font-medium text-slate-700"
                          >
                            Solusi yang Diajukan *
                          </label>
                          <select
                            id="comp-resolution"
                            value={resolutionType}
                            onChange={(e) => setResolutionType(e.target.value)}
                            className="mt-1 min-h-10 w-full rounded-lg border border-[#A8CEF5] bg-white px-3 font-sans text-sm font-normal text-[#062A56] focus:border-[#094382] focus:outline-none focus:ring-2 focus:ring-[#094382]/20"
                          >
                            {RESOLUTION_OPTIONS.map((res) => (
                              <option key={res} value={res}>
                                {res}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* 3. Tanggal, Identitas Pelanggan, Penilaian & Uraian */}
                      <div className="rounded-xl border border-[#CBE3FA] bg-[#F8FBFF] p-4 space-y-3.5">
                        <span className="flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-wider text-[#094382]">
                          <Calendar className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
                          <span>3. Tanggal, Identitas &amp; Uraian Keluhan</span>
                        </span>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor="comp-date"
                              className="block font-sans text-xs font-medium text-slate-700"
                            >
                              Tanggal Pengaduan *
                            </label>
                            <input
                              id="comp-date"
                              type="date"
                              value={complaintDate}
                              onChange={(e) => setComplaintDate(e.target.value)}
                              className="mt-1 min-h-10 w-full rounded-lg border border-[#A8CEF5] bg-white px-3 font-sans text-sm font-normal text-[#062A56] focus:border-[#094382] focus:outline-none focus:ring-2 focus:ring-[#094382]/20"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="comp-buy-date"
                              className="block font-sans text-xs font-medium text-slate-700"
                            >
                              Tanggal Beli / Terima Barang (Opsional)
                            </label>
                            <input
                              id="comp-buy-date"
                              type="date"
                              value={purchaseDate}
                              onChange={(e) => setPurchaseDate(e.target.value)}
                              className="mt-1 min-h-10 w-full rounded-lg border border-[#A8CEF5] bg-white px-3 font-sans text-sm font-normal text-[#062A56] focus:border-[#094382] focus:outline-none focus:ring-2 focus:ring-[#094382]/20"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="comp-name"
                              className="block font-sans text-xs font-medium text-slate-700"
                            >
                              Nama Lengkap Pelanggan *
                            </label>
                            <input
                              id="comp-name"
                              type="text"
                              value={complainantName}
                              onChange={(e) => setComplainantName(e.target.value)}
                              placeholder="Contoh: Pak Hendra"
                              className="mt-1 min-h-10 w-full rounded-lg border border-[#A8CEF5] bg-white px-3 font-sans text-sm font-normal text-[#062A56] focus:border-[#094382] focus:outline-none focus:ring-2 focus:ring-[#094382]/20"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="comp-phone"
                              className="block font-sans text-xs font-medium text-slate-700"
                            >
                              Nomor WhatsApp Aktif *
                            </label>
                            <input
                              id="comp-phone"
                              type="tel"
                              value={complainantPhone}
                              onChange={(e) => setComplainantPhone(e.target.value)}
                              placeholder="0831xxxxxxxx"
                              className="mt-1 min-h-10 w-full rounded-lg border border-[#A8CEF5] bg-white px-3 font-sans text-sm font-normal tabular-nums text-[#062A56] focus:border-[#094382] focus:outline-none focus:ring-2 focus:ring-[#094382]/20"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="comp-address"
                              className="block font-sans text-xs font-medium text-slate-700"
                            >
                              Alamat / Kota Domisili
                            </label>
                            <input
                              id="comp-address"
                              type="text"
                              value={complainantAddress}
                              onChange={(e) => setComplainantAddress(e.target.value)}
                              placeholder="Contoh: Mojolaban, Sukoharjo"
                              className="mt-1 min-h-10 w-full rounded-lg border border-[#A8CEF5] bg-white px-3 font-sans text-sm font-normal text-[#062A56] focus:border-[#094382] focus:outline-none focus:ring-2 focus:ring-[#094382]/20"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="comp-receipt"
                              className="block font-sans text-xs font-medium text-slate-700"
                            >
                              No. Struk / Nota Pembelian (Opsional)
                            </label>
                            <input
                              id="comp-receipt"
                              type="text"
                              value={receiptCode}
                              onChange={(e) => setReceiptCode(e.target.value)}
                              placeholder="Contoh: #KT-20261209-1042"
                              className="mt-1 min-h-10 w-full rounded-lg border border-[#A8CEF5] bg-white px-3 font-sans text-sm font-normal text-[#062A56] focus:border-[#094382] focus:outline-none focus:ring-2 focus:ring-[#094382]/20"
                            />
                          </div>
                        </div>

                        {/* Penilaian Kepuasan Awal (Opsional) */}
                        <div>
                          <span className="block font-sans text-xs font-medium text-slate-700">
                            Penilaian Produk / Pelayanan yang Diterima (Opsional)
                          </span>
                          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                onClick={() =>
                                  setServiceRating((prev) => (prev === star ? 0 : star))
                                }
                                aria-label={`Beri nilai ${star} bintang`}
                                className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                                  star <= serviceRating
                                    ? 'border-amber-400 bg-amber-50 text-amber-500'
                                    : 'border-[#CBE3FA] bg-white text-slate-300 hover:text-amber-400'
                                }`}
                              >
                                <Star
                                  className="h-4 w-4"
                                  fill={star <= serviceRating ? 'currentColor' : 'none'}
                                />
                              </button>
                            ))}
                            {serviceRating > 0 && (
                              <span className="ml-2 font-sans text-xs font-medium text-slate-600 tabular-nums">
                                {serviceRating}/5 Bintang
                              </span>
                            )}
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="comp-detail"
                            className="block font-sans text-xs font-medium text-slate-700"
                          >
                            Uraian Lengkap Komplain *
                          </label>
                          <textarea
                            id="comp-detail"
                            rows={3}
                            value={complaintDetail}
                            onChange={(e) => setComplaintDetail(e.target.value)}
                            placeholder="Ceritakan kronologi kendala produk, kekurangan barang, pelayanan admin/teknisi, atau kendala pengiriman agar CS segera menindaklanjuti..."
                            className="mt-1 w-full rounded-lg border border-[#A8CEF5] bg-white p-3 font-sans text-sm font-normal text-[#062A56] focus:border-[#094382] focus:outline-none focus:ring-2 focus:ring-[#094382]/20"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="btn-water inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#094382] via-[#0B5BB5] to-[#0284C7] px-6 py-3 font-display text-sm font-semibold text-white shadow-sm cursor-pointer"
                      >
                        <MessageCircle className="h-4 w-4" aria-hidden="true" />
                        <span>Ajukan Komplain &amp; Buat Tiket CS</span>
                      </button>
                    </form>
                  </div>
                )}

                {/* Arsip Riwayat Komplain Bergambar & Pusat Unduh Dokumen Salinan */}
                <div className="mt-8 border-t border-[#CBE3FA] pt-6 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="flex items-center gap-2 font-display text-sm font-bold uppercase tracking-wide text-[#062A56]">
                        <Archive className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
                        <span>Riwayat Komplain Bergambar &amp; Dokumen Salinan</span>
                      </h3>
                      <p className="mt-0.5 font-sans text-[11px] leading-relaxed text-slate-600">
                        Semua gambar produk, ukuran, bahan, dan komentar pembeli tetap tersimpan di web
                        ini walau WhatsApp hanya menerima teks. Simpan dokumen salinan kapan saja.
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        ref={restoreInputRef}
                        type="file"
                        accept=".json,application/json"
                        onChange={handleRestoreBackupFile}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => restoreInputRef.current?.click()}
                        className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-[#96C3F0] bg-white px-3 py-1 font-display text-[11px] font-semibold text-[#062A56] hover:bg-[#EFF7FF] cursor-pointer"
                      >
                        <Upload className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
                        <span>Pulihkan Arsip (.json)</span>
                      </button>

                      {ticketHistory.length > 0 && !confirmClearAll && (
                        <button
                          type="button"
                          onClick={() => setConfirmClearAll(true)}
                          className="font-sans text-xs font-medium text-slate-500 hover:text-red-600 cursor-pointer"
                        >
                          Bersihkan
                        </button>
                      )}
                      {confirmClearAll && (
                        <div className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-2.5 py-1 text-[11px]">
                          <span className="font-semibold text-red-700">Hapus semua?</span>
                          <button
                            type="button"
                            onClick={() => {
                              setTicketHistory([]);
                              setConfirmClearAll(false);
                              showArchiveNotice('success', 'Seluruh riwayat lokal telah dibersihkan.');
                            }}
                            className="font-bold text-red-700 underline cursor-pointer"
                          >
                            Ya
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmClearAll(false)}
                            className="font-medium text-slate-600 cursor-pointer"
                          >
                            Batal
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {archiveNotice && (
                    <div
                      className={`rounded-lg border px-3 py-2 font-sans text-xs font-medium ${
                        archiveNotice.type === 'success'
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                          : 'border-red-200 bg-red-50 text-red-700'
                      }`}
                    >
                      {archiveNotice.text}
                    </div>
                  )}

                  {ticketHistory.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-[#96C3F0] bg-[#F8FBFF] p-5 text-center">
                      <Archive className="mx-auto h-6 w-6 text-[#0284C7]/70" aria-hidden="true" />
                      <p className="mt-2 font-display text-xs font-bold text-[#062A56]">
                        Belum ada komplain tersimpan di browser ini
                      </p>
                      <p className="mt-1 font-sans text-[11px] leading-relaxed text-slate-600">
                        Setiap komplain yang dikirim lewat formulir di atas akan otomatis muncul di sini
                        lengkap dengan gambar produk &amp; komentar pembeli, lalu bisa diunduh ke Excel,
                        Word, PDF/Cetak, maupun file teks.
                      </p>
                    </div>
                  ) : (
                    <>
                      {/* Ringkasan Statistik Arsip */}
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                        <div className="rounded-xl border border-[#CBE3FA] bg-[#EFF7FF] px-3 py-2 text-center">
                          <div className="font-sans text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                            Total Laporan
                          </div>
                          <div className="font-display text-base font-extrabold tabular-nums text-[#062A56]">
                            {archiveSummary.total}
                          </div>
                        </div>
                        <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-center">
                          <div className="font-sans text-[10px] font-semibold uppercase tracking-wide text-amber-700">
                            Menunggu / Proses
                          </div>
                          <div className="font-display text-base font-extrabold tabular-nums text-amber-800">
                            {archiveSummary.pending} / {archiveSummary.processing}
                          </div>
                        </div>
                        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-center">
                          <div className="font-sans text-[10px] font-semibold uppercase tracking-wide text-emerald-700">
                            Selesai
                          </div>
                          <div className="font-display text-base font-extrabold tabular-nums text-emerald-800">
                            {archiveSummary.done}
                          </div>
                        </div>
                        <div className="rounded-xl border border-[#CBE3FA] bg-white px-3 py-2 text-center">
                          <div className="font-sans text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                            Rata-rata Rating
                          </div>
                          <div className="font-display text-base font-extrabold tabular-nums text-[#094382]">
                            {archiveSummary.avgRating}
                            {archiveSummary.ratedCount > 0 ? '/5' : ''}
                          </div>
                        </div>
                      </div>

                      {/* Panel Unduh Dokumen Salinan Komentar Pembeli */}
                      <div className="rounded-xl border border-[#96C3F0] bg-gradient-to-br from-[#EFF7FF] to-white p-3.5 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="flex items-center gap-1.5 font-display text-xs font-bold text-[#062A56]">
                            <FileDown className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
                            <span>Unduh Dokumen Salinan ({filteredTicketHistory.length} laporan tampil)</span>
                          </span>
                          <span className="font-sans text-[10px] text-slate-500">
                            File PDF &amp; Word otomatis menyertakan gambar produk
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
                          <button
                            type="button"
                            disabled={isExportingDoc !== null}
                            onClick={() => handleExportDocument('pdf', filteredTicketHistory)}
                            className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-[#0284C7] bg-[#094382] px-2.5 py-1.5 font-display text-[11px] font-bold text-white hover:bg-[#062A56] cursor-pointer disabled:opacity-60"
                          >
                            <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>{isExportingDoc === 'pdf' ? 'Membuat PDF...' : 'Unduh PDF'}</span>
                          </button>

                          <button
                            type="button"
                            disabled={isExportingDoc !== null}
                            onClick={() => handleExportDocument('xlsx', filteredTicketHistory)}
                            className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-emerald-400 bg-emerald-600 px-2.5 py-1.5 font-display text-[11px] font-bold text-white hover:bg-emerald-700 cursor-pointer disabled:opacity-60"
                          >
                            <FileSpreadsheet className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>{isExportingDoc === 'xlsx' ? 'Menyiapkan...' : 'Excel (.xlsx)'}</span>
                          </button>

                          <button
                            type="button"
                            disabled={isExportingDoc !== null}
                            onClick={() => handleExportDocument('doc', filteredTicketHistory)}
                            className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-[#094382]/30 bg-white px-2.5 py-1.5 font-display text-[11px] font-bold text-[#094382] hover:bg-[#EBF6FF] cursor-pointer disabled:opacity-60"
                          >
                            <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>{isExportingDoc === 'doc' ? 'Menyiapkan...' : 'Word (.doc)'}</span>
                          </button>

                          <button
                            type="button"
                            disabled={isExportingDoc !== null}
                            onClick={() => handleExportDocument('txt', filteredTicketHistory)}
                            className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-display text-[11px] font-bold text-slate-700 hover:bg-slate-50 cursor-pointer disabled:opacity-60"
                          >
                            <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span>Arsip .txt</span>
                          </button>

                          <button
                            type="button"
                            disabled={isExportingDoc !== null}
                            onClick={() => handleExportDocument('json', ticketHistory)}
                            className="col-span-2 inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-[#CBE3FA] bg-[#F8FBFF] px-2.5 py-1.5 font-display text-[11px] font-bold text-[#062A56] hover:bg-[#DCEEFF] cursor-pointer sm:col-span-1 disabled:opacity-60"
                          >
                            <Archive className="h-3.5 w-3.5 shrink-0 text-[#0284C7]" aria-hidden="true" />
                            <span>Backup .json</span>
                          </button>
                        </div>
                      </div>

                      {/* Pencarian & Filter Riwayat */}
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                        <div className="relative sm:col-span-2">
                          <Search
                            className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
                            aria-hidden="true"
                          />
                          <input
                            type="text"
                            value={archiveSearch}
                            onChange={(e) => setArchiveSearch(e.target.value)}
                            placeholder="Cari nama pembeli, no. tiket, produk, atau komentar..."
                            className="min-h-9 w-full rounded-lg border border-[#A8CEF5] bg-white pl-8 pr-3 font-sans text-xs text-[#062A56] focus:border-[#094382] focus:outline-none focus:ring-2 focus:ring-[#094382]/20"
                          />
                        </div>

                        <select
                          aria-label="Filter kategori riwayat komplain"
                          value={archiveCategoryFilter}
                          onChange={(e) => setArchiveCategoryFilter(e.target.value)}
                          className="min-h-9 w-full rounded-lg border border-[#A8CEF5] bg-white px-2.5 font-sans text-xs font-medium text-[#062A56] focus:border-[#094382] focus:outline-none focus:ring-2 focus:ring-[#094382]/20"
                        >
                          <option value="Semua">Semua Bagian Keluhan</option>
                          {COMPLAINT_CATEGORIES.map((cat) => (
                            <option key={cat.id} value={cat.label}>
                              {cat.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Daftar Kartu Riwayat Komplain dengan Gambar Produk Tersimpan */}
                      {filteredTicketHistory.length === 0 ? (
                        <div className="rounded-xl border border-[#CBE3FA] bg-[#F8FBFF] p-4 text-center font-sans text-xs text-slate-600">
                          Tidak ada riwayat komplain yang cocok dengan pencarian Anda.
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {filteredTicketHistory.map((item) => {
                            const status = item.status ?? 'Menunggu';
                            const isExpanded = expandedTicketCode === item.ticketCode;
                            const statusBadgeClass =
                              status === 'Selesai'
                                ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                                : status === 'Diproses'
                                  ? 'border-sky-300 bg-sky-50 text-sky-800'
                                  : 'border-amber-300 bg-amber-50 text-amber-800';

                            return (
                              <div
                                key={item.ticketCode}
                                className="rounded-xl border border-[#96C3F0] bg-[#F8FBFF] p-3.5 text-xs space-y-2.5"
                              >
                                <div className="flex flex-wrap items-start justify-between gap-2">
                                  <div>
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <span className="font-mono font-bold tabular-nums text-[#094382]">
                                        #{item.ticketCode}
                                      </span>
                                      <span aria-hidden="true">·</span>
                                      <span className="font-semibold text-[#062A56]">
                                        {item.categoryLabel}
                                      </span>
                                      <span aria-hidden="true">·</span>
                                      <span className="text-slate-600">
                                        {item.complaintDate}
                                      </span>
                                    </div>
                                    <div className="mt-0.5 font-sans text-[11px] font-medium text-slate-700">
                                      {item.customerName} ({item.customerPhone}) · {item.reason}
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-2">
                                    <select
                                      aria-label={`Status tiket ${item.ticketCode}`}
                                      value={status}
                                      onChange={(e) =>
                                        handleUpdateTicketStatus(
                                          item.ticketCode,
                                          e.target.value as ComplaintTicketStatus
                                        )
                                      }
                                      className={`rounded-full border px-2.5 py-0.5 font-display text-[10px] font-bold cursor-pointer focus:outline-none ${statusBadgeClass}`}
                                    >
                                      <option value="Menunggu">Menunggu</option>
                                      <option value="Diproses">Diproses</option>
                                      <option value="Selesai">Selesai</option>
                                    </select>

                                    {item.rating > 0 && (
                                      <span className="inline-flex items-center gap-0.5 rounded-full border border-amber-200 bg-white px-2 py-0.5 font-display text-[10px] font-bold tabular-nums text-amber-600">
                                        <Star className="h-3 w-3" fill="currentColor" aria-hidden="true" />
                                        {item.rating}/5
                                      </span>
                                    )}
                                  </div>
                                </div>

                                {/* Komentar Pembeli Selalu Terlihat */}
                                <div className="rounded-lg border border-sky-100 bg-white px-3 py-2 text-slate-700 leading-relaxed">
                                  &ldquo;{item.detail}&rdquo;
                                </div>

                                {/* Strip Gambar Produk Tersimpan di Web */}
                                {item.selectedProducts && item.selectedProducts.length > 0 && (
                                  <div className="flex flex-wrap gap-2">
                                    {item.selectedProducts.map((prod) => (
                                      <div
                                        key={`${item.ticketCode}-${prod.id}`}
                                        className="flex items-center gap-2 rounded-lg border border-[#CBE3FA] bg-white p-1.5 pr-2.5 max-w-full"
                                      >
                                        <img
                                          src={prod.image}
                                          alt={prod.name}
                                          referrerPolicy="no-referrer"
                                          className="h-10 w-10 shrink-0 rounded-md border border-sky-100 object-cover"
                                        />
                                        <div className="min-w-0">
                                          <div className="truncate font-display text-[11px] font-bold text-[#062A56]">
                                            {prod.name}
                                          </div>
                                          <div className="truncate font-sans text-[10px] text-slate-500">
                                            {[
                                              prod.selectedSize,
                                              prod.selectedMaterial
                                                ? prod.selectedMaterial.split(' (')[0]
                                                : null,
                                              prod.estimatedPrice
                                                ? formatRupiah(prod.estimatedPrice)
                                                : prod.priceLabel,
                                            ]
                                              .filter(Boolean)
                                              .join(' · ')}
                                          </div>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                )}

                                {/* Rincian Tambahan (Expandable) */}
                                {isExpanded && (
                                  <dl className="grid grid-cols-1 gap-x-4 gap-y-1.5 rounded-lg border border-[#CBE3FA] bg-white p-3 text-[11px] sm:grid-cols-2">
                                    <div>
                                      <dt className="text-slate-500">Tgl Beli / Terima</dt>
                                      <dd className="font-semibold text-[#062A56]">{item.purchaseDate}</dd>
                                    </div>
                                    <div>
                                      <dt className="text-slate-500">Waktu Kirim</dt>
                                      <dd className="font-semibold text-[#062A56]">{item.submittedAt}</dd>
                                    </div>
                                    <div>
                                      <dt className="text-slate-500">Alamat / Kota</dt>
                                      <dd className="font-medium text-[#062A56]">{item.customerAddress}</dd>
                                    </div>
                                    <div>
                                      <dt className="text-slate-500">No. Struk / Nota</dt>
                                      <dd className="font-medium text-[#062A56]">{item.receiptCode}</dd>
                                    </div>
                                    <div className="sm:col-span-2">
                                      <dt className="text-slate-500">Solusi Diajukan</dt>
                                      <dd className="font-semibold text-[#094382]">{item.resolution}</dd>
                                    </div>
                                  </dl>
                                )}

                                {/* Baris Aksi */}
                                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setExpandedTicketCode(isExpanded ? null : item.ticketCode)
                                    }
                                    className="inline-flex items-center gap-1 font-display text-[11px] font-semibold text-[#0284C7] hover:text-[#062A56] cursor-pointer"
                                  >
                                    {isExpanded ? (
                                      <>
                                        <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                                        <span>Ringkas</span>
                                      </>
                                    ) : (
                                      <>
                                        <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                                        <span>Rincian Lengkap</span>
                                      </>
                                    )}
                                  </button>

                                  <div className="flex flex-wrap items-center gap-2">
                                    <button
                                      type="button"
                                      disabled={isExportingDoc !== null}
                                      onClick={() =>
                                        handleExportDocument(
                                          'pdf',
                                          [item],
                                          `Tiket-${item.ticketCode}-Kavana-Terpal`
                                        )
                                      }
                                      className="inline-flex items-center gap-1 rounded-full border border-[#CBE3FA] bg-white px-2.5 py-1 font-display text-[11px] font-semibold text-[#062A56] hover:bg-[#EFF7FF] cursor-pointer disabled:opacity-60"
                                    >
                                      <Download className="h-3 w-3 text-[#0284C7]" aria-hidden="true" />
                                      <span>PDF</span>
                                    </button>

                                    <button
                                      type="button"
                                      disabled={isExportingDoc !== null}
                                      onClick={() =>
                                        handleExportDocument(
                                          'xlsx',
                                          [item],
                                          `Tiket-${item.ticketCode}-Kavana-Terpal`
                                        )
                                      }
                                      className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-white px-2.5 py-1 font-display text-[11px] font-semibold text-emerald-800 hover:bg-emerald-50 cursor-pointer disabled:opacity-60"
                                    >
                                      <FileSpreadsheet className="h-3 w-3 text-emerald-600" aria-hidden="true" />
                                      <span>Excel</span>
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() => setSubmittedTicket(item)}
                                      className="rounded-full border border-[#96C3F0] bg-white px-3 py-1 font-display text-[11px] font-semibold text-[#094382] hover:bg-[#E0F2FE] cursor-pointer"
                                    >
                                      Buka Tiket &amp; WA
                                    </button>

                                    {confirmDeleteCode === item.ticketCode ? (
                                      <span className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-[10px]">
                                        <button
                                          type="button"
                                          onClick={() => handleDeleteTicket(item.ticketCode)}
                                          className="font-bold text-red-700 underline cursor-pointer"
                                        >
                                          Hapus
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => setConfirmDeleteCode(null)}
                                          className="text-slate-600 cursor-pointer"
                                        >
                                          Batal
                                        </button>
                                      </span>
                                    ) : (
                                      <button
                                        type="button"
                                        aria-label={`Hapus tiket ${item.ticketCode}`}
                                        onClick={() => setConfirmDeleteCode(item.ticketCode)}
                                        className="inline-flex h-6 w-6 items-center justify-center rounded-full text-slate-400 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                                      >
                                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            ) : (
              <div className="mt-6">
                <h2 className="water-heading-sharp text-xl font-bold tracking-tight">
                  Formulir Konsultasi &amp; Pemesanan Cepat
                </h2>
                <p className="copy-water-hover mt-1 font-sans text-sm font-normal leading-relaxed text-slate-600">
                  Isi ringkasan kebutuhan Anda lalu klik tombol kirim untuk meneruskan ke WhatsApp
                  bengkel.
                </p>

                <form onSubmit={handleOrderSubmit} className="mt-6 space-y-4">
                  {orderError && (
                    <p className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 font-sans text-xs font-normal text-red-700">
                      {orderError}
                    </p>
                  )}

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block font-sans text-xs font-medium text-slate-700"
                      >
                        Nama Lengkap
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          setPreparedOrderLink(null);
                        }}
                        placeholder="Contoh: Pak Hartono"
                        className="mt-1 min-h-11 w-full rounded-lg border border-[#A8CEF5] px-3.5 font-sans text-sm font-normal text-[#062A56] focus:border-[#094382] focus:outline-none focus:ring-2 focus:ring-[#094382]/20"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-city"
                        className="block font-sans text-xs font-medium text-slate-700"
                      >
                        Kota / Kecamatan
                      </label>
                      <input
                        id="contact-city"
                        type="text"
                        value={city}
                        onChange={(e) => {
                          setCity(e.target.value);
                          setPreparedOrderLink(null);
                        }}
                        placeholder="Contoh: Laweyan, Surakarta"
                        className="mt-1 min-h-11 w-full rounded-lg border border-[#A8CEF5] px-3.5 font-sans text-sm font-normal text-[#062A56] focus:border-[#094382] focus:outline-none focus:ring-2 focus:ring-[#094382]/20"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-need"
                      className="block font-sans text-xs font-medium text-slate-700"
                    >
                      Kebutuhan Produk
                    </label>
                    <select
                      id="contact-need"
                      value={pondNeed}
                      onChange={(e) => {
                        setPondNeed(e.target.value);
                        setPreparedOrderLink(null);
                      }}
                      className="mt-1 min-h-11 w-full rounded-lg border border-[#A8CEF5] bg-white px-3.5 font-sans text-sm font-normal text-[#062A56] focus:border-[#094382] focus:outline-none focus:ring-2 focus:ring-[#094382]/20"
                    >
                      <option value="Kolam Bulat Orchid D3 Full Set">
                        Kolam Bulat Orchid D3 Full Set
                      </option>
                      <option value="Kolam Bulat Semikaret Full Set">
                        Kolam Bulat Semikaret Full Set
                      </option>
                      <option value="Kolam Bulat Tanpa Rangka + Karpet Talang">
                        Kolam Bulat Tanpa Rangka + Karpet Talang
                      </option>
                      <option value="Kolam Terpal Kotak A12 / A15 / A20">
                        Kolam Terpal Kotak A12 / A15 / A20
                      </option>
                      <option value="Terpal Lembaran Custom">Terpal Lembaran Custom</option>
                      <option value="Pengadaan Kelompok Tani / Proyek">
                        Pengadaan Kelompok Tani / Proyek
                      </option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-msg"
                      className="block font-sans text-xs font-medium text-slate-700"
                    >
                      Ukuran / Jumlah / Catatan Tambahan
                    </label>
                    <textarea
                      id="contact-msg"
                      rows={3}
                      value={message}
                      onChange={(e) => {
                        setMessage(e.target.value);
                        setPreparedOrderLink(null);
                      }}
                      placeholder="Contoh: Mau pesan 4 unit diameter 3m lengkap rangka wiremesh..."
                      className="mt-1 w-full rounded-lg border border-[#A8CEF5] p-3.5 font-sans text-sm font-normal text-[#062A56] focus:border-[#094382] focus:outline-none focus:ring-2 focus:ring-[#094382]/20"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="submit"
                      className="btn-water min-h-11 rounded-full bg-gradient-to-r from-[#094382] via-[#0B5BB5] to-[#0284C7] px-6 py-3 font-display text-sm font-semibold text-white shadow-sm cursor-pointer"
                    >
                      Siapkan Pesan WhatsApp
                    </button>

                    {preparedOrderLink && (
                      <a
                        href={preparedOrderLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-water inline-flex min-h-11 items-center gap-2 rounded-full bg-emerald-700 px-6 py-3 font-display text-sm font-semibold text-white hover:bg-emerald-800"
                      >
                        <MessageCircle className="h-4 w-4" aria-hidden="true" />
                        <span>Buka WhatsApp Sekarang</span>
                      </a>
                    )}
                  </div>
                </form>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
