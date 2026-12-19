import { Calculator, Eye, ShieldCheck, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  CalculatorPreset,
  CategoryFilter,
  MATERIAL_SPECS,
  PRODUCTS,
  Product,
  ROUND_FULLSET_PRESETS,
  calculatePondEstimate,
  formatRupiah,
} from '../data/catalog';

interface ProductVisualMatrixProps {
  selectedCategory: CategoryFilter;
  onSelectProduct: (product: Product) => void;
  onOpenInCalculator?: (preset: CalculatorPreset) => void;
}

interface ColorSwatch {
  name: string;
  hex: string;
  border?: string;
}

interface VisualPriceRow {
  id: string;
  productId: string;
  category: Exclude<CategoryFilter, 'Semua'>;
  title: string;
  variantCountLabel: string;
  image: string;
  imageAlt: string;
  description: string;
  colors: ColorSwatch[];
  sizesLabel: string;
  qualityLabel: string;
  thicknessLabel: string;
  lifespanLabel: string;
  priceRangeLabel: string;
  pricePerSqmNote?: string;
  calculatorPreset: CalculatorPreset;
}

function formatCompactRp(amount: number): string {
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

function formatRange(min: number, max: number): string {
  if (min >= max) return formatRupiah(min);
  return `Rp ${formatCompactRp(min)} – ${formatCompactRp(max)}`;
}

function getRoundFullsetRange(materialId: string): string {
  const prices = ROUND_FULLSET_PRESETS.map(
    (p) =>
      calculatePondEstimate({
        shape: 'bulat',
        bulatPackage: 'fullset',
        diameter: p.diameter,
        height: p.height,
        materialId,
        includeDrain: true,
      }).totalPrice
  );
  return formatRange(Math.min(...prices), Math.max(...prices));
}

function getRoundPkgRange(
  bulatPackage: 'tanpa-rangka' | 'terpal-saja',
  materialIds: string[]
): string {
  const prices: number[] = [];
  for (const matId of materialIds) {
    for (const p of ROUND_FULLSET_PRESETS) {
      prices.push(
        calculatePondEstimate({
          shape: 'bulat',
          bulatPackage,
          diameter: p.diameter,
          height: p.height,
          materialId: matId,
          includeDrain: bulatPackage === 'tanpa-rangka',
        }).totalPrice
      );
    }
  }
  return formatRange(Math.min(...prices), Math.max(...prices));
}

const MATERIAL_COLORS: Record<string, ColorSwatch[]> = {
  a5: [
    { name: 'Biru', hex: '#1D4ED8' },
    { name: 'Oren–Biru', hex: '#EA580C' },
  ],
  a8: [
    { name: 'Biru', hex: '#1D4ED8' },
    { name: 'Oren–Biru', hex: '#EA580C' },
  ],
  a12: [
    { name: 'Oren', hex: '#EA580C' },
    { name: 'Biru', hex: '#1E40AF' },
  ],
  a15: [
    { name: 'Biru', hex: '#1D4ED8' },
    { name: 'Hijau', hex: '#15803D' },
  ],
  a20: [
    { name: 'Hijau Tua', hex: '#166534' },
    { name: 'Biru Tua', hex: '#1E3A8A' },
  ],
  semikaret: [
    { name: 'Biru Laut', hex: '#0284C7' },
    { name: 'Hijau', hex: '#15803D' },
    { name: 'Hitam', hex: '#1E293B' },
  ],
  orchid: [
    { name: 'Biru Orchid', hex: '#0369A1' },
    { name: 'Hijau', hex: '#166534' },
    { name: 'Hitam', hex: '#0F172A' },
  ],
};

function buildVisualRows(): VisualPriceRow[] {
  return [
    {
      id: 'row-bulat-semikaret-full',
      productId: 'kolam-bulat-semikaret-fullset',
      category: 'Kolam Bulat',
      title: 'Kolam Bulat Full Set — Semikaret',
      variantCountLabel: '8 ukuran standar (D1 t50 – D5)',
      image: '/src/assets/images/kolam_bulat_fullset_1796222956173.jpg',
      imageAlt: 'Kolam bulat biru bahan Semikaret full set rangka wiremesh dan karpet talang',
      description: 'Paket terlaris siap isi air: terpal Semikaret press, rangka wiremesh SNI, karpet talang & drain.',
      colors: [
        { name: 'Biru', hex: '#0284C7' },
        { name: 'Rangka Besi', hex: '#64748B' },
        { name: 'Talang Hitam', hex: '#1E293B' },
      ],
      sizesLabel: 'D1 t50 (0,5m) · D1, D1,5, D2, D2,5, D3, D4, D5 (T 1,1m)',
      qualityLabel: 'Semikaret PVC (Terlaris Fullset)',
      thicknessLabel: '0.48 mm',
      lifespanLabel: '4 – 6 Tahun',
      priceRangeLabel: getRoundFullsetRange('semikaret'),
      pricePerSqmNote: 'Bahan Rp 27.000 / m²',
      calculatorPreset: {
        shape: 'bulat',
        bulatPackage: 'fullset',
        diameter: 2,
        height: 1.1,
        materialId: 'semikaret',
        includeFrame: true,
        includeDrain: true,
      },
    },
    {
      id: 'row-bulat-orchid-full',
      productId: 'kolam-bulat-orchid-fullset',
      category: 'Kolam Bulat',
      title: 'Kolam Bulat Full Set — Orchid',
      variantCountLabel: '8 ukuran standar (D1 t50 – D5)',
      image: '/src/assets/images/product_kolam_bulat_orchid_1796187631801.jpg',
      imageAlt: 'Kolam bulat Orchid biru grade tertinggi lengkap dengan rangka wiremesh',
      description: 'Kasta tertinggi di Kavana Terpal. PVC semi-karet Orchid super tebal, halus & aman untuk kulit ikan.',
      colors: [
        { name: 'Biru Orchid', hex: '#0369A1' },
        { name: 'Hijau', hex: '#166534' },
        { name: 'Wiremesh', hex: '#94A3B8' },
      ],
      sizesLabel: 'D1 t50 · D1 – D5 (T 1,1m) · Ø 1m s/d 5m',
      qualityLabel: 'Orchid Original (Grade Tertinggi)',
      thicknessLabel: '0.50 mm',
      lifespanLabel: '5 – 7 Tahun',
      priceRangeLabel: getRoundFullsetRange('orchid'),
      pricePerSqmNote: 'Bahan Rp 28.000 / m²',
      calculatorPreset: {
        shape: 'bulat',
        bulatPackage: 'fullset',
        diameter: 3,
        height: 1.1,
        materialId: 'orchid',
        includeFrame: true,
        includeDrain: true,
      },
    },
    {
      id: 'row-bulat-orchid-varian',
      productId: 'kolam-bulat-orchid-fullset',
      category: 'Kolam Bulat',
      title: 'Kolam Bulat Orchid — Ukuran Besar',
      variantCountLabel: 'Ideal bioflok, nila, koi & gurame',
      image: '/src/assets/images/kolam_bulat_orchid_1796224340667.jpg',
      imageAlt: 'Detail kolam bulat bahan Orchid warna biru untuk budidaya intensif',
      description: 'Kapasitas besar 7.000 – 19.600 liter untuk pembesaran intensif & kolam komersial jangka panjang.',
      colors: [
        { name: 'Biru', hex: '#0284C7' },
        { name: 'Hitam', hex: '#0F172A' },
      ],
      sizesLabel: 'D3 (7.069 L) · D4 (12.566 L) · D5 (19.635 L)',
      qualityLabel: 'Orchid Original Anti-UV',
      thicknessLabel: '0.50 mm',
      lifespanLabel: '5 – 7 Tahun',
      priceRangeLabel: formatRange(
        calculatePondEstimate({
          shape: 'bulat',
          bulatPackage: 'fullset',
          diameter: 3,
          height: 1.1,
          materialId: 'orchid',
          includeDrain: true,
        }).totalPrice,
        calculatePondEstimate({
          shape: 'bulat',
          bulatPackage: 'fullset',
          diameter: 5,
          height: 1.1,
          materialId: 'orchid',
          includeDrain: true,
        }).totalPrice
      ),
      pricePerSqmNote: 'Pre-Order 2 hari untuk D4–D5',
      calculatorPreset: {
        shape: 'bulat',
        bulatPackage: 'fullset',
        diameter: 4,
        height: 1.1,
        materialId: 'orchid',
        includeFrame: true,
        includeDrain: true,
      },
    },
    {
      id: 'row-bulat-tanpa-rangka',
      productId: 'kolam-bulat-tanpa-rangka-talang',
      category: 'Kolam Bulat',
      title: 'Bulat Tanpa Rangka + Karpet Talang',
      variantCountLabel: 'Hemat ongkos kirim luar kota',
      image: '/src/assets/images/kolam_bulat_talang_1796224338592.jpg',
      imageAlt: 'Kolam bulat hijau tanpa rangka besi dengan dinding karpet talang hitam',
      description: 'Berdiri kokoh ditopang karpet talang tebal tanpa rangka besi. Ringan, praktis, dan hemat biaya kargo.',
      colors: [
        { name: 'Hijau Tua', hex: '#166534' },
        { name: 'Talang Hitam', hex: '#1E293B' },
        { name: 'Biru', hex: '#0284C7' },
      ],
      sizesLabel: 'D1 t50 · D1 – D5 (T 0,6 – 1,1m)',
      qualityLabel: 'A12, A15, A20, Semikaret & Orchid',
      thicknessLabel: '0.28 – 0.50 mm',
      lifespanLabel: '2 – 7 Tahun',
      priceRangeLabel: getRoundPkgRange('tanpa-rangka', ['a12', 'orchid']),
      pricePerSqmNote: 'Sudah termasuk karpet talang + drain',
      calculatorPreset: {
        shape: 'bulat',
        bulatPackage: 'tanpa-rangka',
        diameter: 1.5,
        height: 0.6,
        materialId: 'semikaret',
        includeDrain: true,
      },
    },
    {
      id: 'row-bulat-talang-detail',
      productId: 'kolam-bulat-tanpa-rangka-talang',
      category: 'Kolam Bulat',
      title: 'Set Karpet Talang & Terpal Bulat',
      variantCountLabel: 'Opsi ganti dinding / paket hemat',
      image: '/src/assets/images/terpal_bulat_talang_1796222955905.jpg',
      imageAlt: 'Kolam terpal bulat terpasang rapi dengan pelindung karpet talang',
      description: 'Cocok bagi pembudidaya yang menginginkan dinding rapi terlindung dari gesekan luar tanpa las besi.',
      colors: [
        { name: 'Biru', hex: '#0369A1' },
        { name: 'Talang Coklat', hex: '#78350F' },
        { name: 'Talang Hitam', hex: '#0F172A' },
      ],
      sizesLabel: 'D1 – D3 (Tinggi 0,5m – 1,1m)',
      qualityLabel: 'Semikaret PVC / Orchid + Talang Tebal',
      thicknessLabel: '0.48 – 0.50 mm',
      lifespanLabel: '4 – 7 Tahun',
      priceRangeLabel: getRoundPkgRange('tanpa-rangka', ['semikaret', 'orchid']),
      pricePerSqmNote: 'Tersedia kirim lipat hemat ongkir',
      calculatorPreset: {
        shape: 'bulat',
        bulatPackage: 'tanpa-rangka',
        diameter: 2,
        height: 1.1,
        materialId: 'semikaret',
        includeDrain: true,
      },
    },
    {
      id: 'row-bulat-saja-oren',
      productId: 'kolam-bulat-terpal-saja',
      category: 'Kolam Bulat',
      title: 'Terpal Bulat Saja — Oren–Biru',
      variantCountLabel: 'Pengganti terpal rangka yang ada',
      image: '/src/assets/images/kolam_bulat_oren_1796224340860.jpg',
      imageAlt: 'Terpal kolam bulat warna oren di dalam dan biru di luar bahan Korea A12',
      description: 'Kombinasi dua warna populer (oren bagian dalam, biru bagian luar). Ringan dengan press rapi & mata ayam.',
      colors: [
        { name: 'Oren Dalam', hex: '#EA580C' },
        { name: 'Biru Luar', hex: '#1E40AF' },
      ],
      sizesLabel: 'D1 t50 – D5 (T 0,5 – 1,1m)',
      qualityLabel: 'Korea A12 (Populer Hemat)',
      thicknessLabel: '0.28 mm',
      lifespanLabel: '2 – 2.5 Tahun',
      priceRangeLabel: getRoundPkgRange('terpal-saja', ['a12']),
      pricePerSqmNote: 'Bahan Rp 11.500 / m²',
      calculatorPreset: {
        shape: 'bulat',
        bulatPackage: 'terpal-saja',
        diameter: 2,
        height: 1.1,
        materialId: 'a12',
      },
    },
    {
      id: 'row-bulat-saja-hijau',
      productId: 'kolam-bulat-terpal-saja',
      category: 'Kolam Bulat',
      title: 'Terpal Bulat Saja — Hijau A20',
      variantCountLabel: 'Extra tebal PE anti-UV ganda',
      image: '/src/assets/images/kolam_bulat_hijau_1796224341501.jpg',
      imageAlt: 'Terpal kolam bulat warna hijau tua bahan Korea A20 tebal',
      description: 'Anyaman PE paling tebal sebelum PVC. Warna hijau tua kalem, cocok untuk pembesaran luar ruangan.',
      colors: [{ name: 'Hijau Tua', hex: '#166534' }],
      sizesLabel: 'D1 t50 – D5 (T 0,5 – 1,1m)',
      qualityLabel: 'Korea A20 Ultra (Heavy Duty PE)',
      thicknessLabel: '0.42 mm',
      lifespanLabel: '3 – 4 Tahun',
      priceRangeLabel: getRoundPkgRange('terpal-saja', ['a20']),
      pricePerSqmNote: 'Bahan Rp 13.500 / m²',
      calculatorPreset: {
        shape: 'bulat',
        bulatPackage: 'terpal-saja',
        diameter: 2,
        height: 1.1,
        materialId: 'a20',
      },
    },
    {
      id: 'row-bulat-saja-biru',
      productId: 'kolam-bulat-terpal-saja',
      category: 'Kolam Bulat',
      title: 'Terpal Bulat Saja — Siap Pasang',
      variantCountLabel: 'Pilihan bahan lengkap A12 – Orchid',
      image: '/src/assets/images/kolam_bulat_saja_1796222955730.jpg',
      imageAlt: 'Terpal kolam bulat saja siap pasang tanpa rangka besi',
      description: 'Khusus terpal bulat dengan lipatan tali & mata ayam keliling. Pas untuk ganti terpal kolam lama.',
      colors: [
        { name: 'Biru', hex: '#0284C7' },
        { name: 'Oren–Biru', hex: '#EA580C' },
        { name: 'Hijau', hex: '#15803D' },
      ],
      sizesLabel: 'D1 t50 – D5 (Ø 1m s/d 5m)',
      qualityLabel: 'A12 / A15 / A20 / Semikaret / Orchid',
      thicknessLabel: '0.28 – 0.50 mm',
      lifespanLabel: '2 – 7 Tahun',
      priceRangeLabel: getRoundPkgRange('terpal-saja', ['a12', 'orchid']),
      pricePerSqmNote: 'Rp 11.500 – 28.000 / m²',
      calculatorPreset: {
        shape: 'bulat',
        bulatPackage: 'terpal-saja',
        diameter: 2.5,
        height: 1.1,
        materialId: 'semikaret',
      },
    },
    {
      id: 'row-kotak-oren-biru',
      productId: 'kolam-kotak-terpal',
      category: 'Kolam Kotak',
      title: 'Kolam Kotak — Oren–Biru Hemat',
      variantCountLabel: 'Pilihan favorit pemula & bibit',
      image: '/src/assets/images/kotak_oren_biru_1796225802906.jpg',
      imageAlt: 'Kolam terpal kotak warna oren kemerahan di dalam dan biru di luar bahan A12',
      description: 'Lipat sudut press utuh tanpa bocor, cocok untuk lahan sempit, teras, dan pendederan benih lele/nila.',
      colors: [
        { name: 'Oren Dalam', hex: '#EA580C' },
        { name: 'Biru Luar', hex: '#1D4ED8' },
      ],
      sizesLabel: '2×1×0,5m · 2×1×1m · 3×2×1m · 4×2×1m',
      qualityLabel: 'Korea A5 / A8 / A12',
      thicknessLabel: '0.18 – 0.28 mm',
      lifespanLabel: '1 – 2.5 Tahun',
      priceRangeLabel: formatRange(
        calculatePondEstimate({ shape: 'kotak', length: 2, width: 1, height: 0.5, materialId: 'a5' }).totalPrice,
        calculatePondEstimate({ shape: 'kotak', length: 4, width: 2, height: 1.0, materialId: 'a12' }).totalPrice
      ),
      pricePerSqmNote: 'Rp 9.500 – 11.500 / m²',
      calculatorPreset: {
        shape: 'kotak',
        length: 2,
        width: 1,
        height: 0.5,
        materialId: 'a12',
      },
    },
    {
      id: 'row-kotak-premium',
      productId: 'kolam-kotak-terpal',
      category: 'Kolam Kotak',
      title: 'Kolam Kotak — Tebal & Premium',
      variantCountLabel: 'Custom P × L × T sesuai lahan',
      image: '/src/assets/images/product_kolam_kotak_terpal_1796187632421.jpg',
      imageAlt: 'Kolam terpal kotak biru rapi bahan tebal A15 hingga Orchid',
      description: 'Pilihan bahan tebal untuk pembesaran harian maupun komersial. Bisa tambah rangka pipa & central drain.',
      colors: [
        { name: 'Biru Tua', hex: '#1E3A8A' },
        { name: 'Hijau Tua', hex: '#166534' },
        { name: 'Hitam', hex: '#0F172A' },
      ],
      sizesLabel: '2×1×1m · 3×2×1m · 4×2×1m · Custom',
      qualityLabel: 'A15 / A20 / Semikaret / Orchid',
      thicknessLabel: '0.35 – 0.50 mm',
      lifespanLabel: '2.5 – 7 Tahun',
      priceRangeLabel: formatRange(
        calculatePondEstimate({ shape: 'kotak', length: 2, width: 1, height: 1.0, materialId: 'a15' }).totalPrice,
        calculatePondEstimate({ shape: 'kotak', length: 4, width: 2, height: 1.0, materialId: 'orchid' }).totalPrice
      ),
      pricePerSqmNote: 'Rp 12.000 – 28.000 / m²',
      calculatorPreset: {
        shape: 'kotak',
        length: 3,
        width: 2,
        height: 1.0,
        materialId: 'semikaret',
      },
    },
    {
      id: 'row-lembaran-hijau',
      productId: 'terpal-lembaran-custom',
      category: 'Terpal Lembaran',
      title: 'Terpal Lembaran Hijau (A20)',
      variantCountLabel: 'Sudah termasuk tali & mata ayam',
      image: '/assets/aistudio/lembaran_d61b900d.jpeg',
      imageAlt: 'Terpal lembaran warna hijau tua bahan Korea A20 dengan finishing mata ayam',
      description: 'Terpal datar serbaguna untuk alas kolam, tutup truk, jemur hasil panen, hingga atap pelindung.',
      colors: [{ name: 'Hijau Tua', hex: '#166534' }],
      sizesLabel: '3×4m · 4×6m · 5×6m · 6×8m · Custom',
      qualityLabel: 'Korea A20 Ultra',
      thicknessLabel: '0.42 mm',
      lifespanLabel: '3 – 4 Tahun',
      priceRangeLabel: formatRange(
        calculatePondEstimate({ shape: 'lembaran', length: 3, width: 4, materialId: 'a20' }).totalPrice,
        calculatePondEstimate({ shape: 'lembaran', length: 6, width: 8, materialId: 'a20' }).totalPrice
      ),
      pricePerSqmNote: 'Rp 13.500 / m²',
      calculatorPreset: {
        shape: 'lembaran',
        length: 4,
        width: 6,
        materialId: 'a20',
      },
    },
    {
      id: 'row-lembaran-roll',
      productId: 'terpal-lembaran-custom',
      category: 'Terpal Lembaran',
      title: 'Terpal Lembaran Custom / Roll',
      variantCountLabel: '7 grade bahan lengkap (A5 – Orchid)',
      image: '/src/assets/images/product_terpal_lembaran_roll_1796187632520.jpg',
      imageAlt: 'Gulungan bahan terpal lembaran custom dari grade ekonomis hingga Orchid',
      description: 'Potong & press custom sesuai kebutuhan meteran. Tersedia opsi mata ayam rapat per 50 cm.',
      colors: [
        { name: 'Biru', hex: '#1D4ED8' },
        { name: 'Oren–Biru', hex: '#EA580C' },
        { name: 'Hijau', hex: '#166534' },
        { name: 'Hitam', hex: '#1E293B' },
      ],
      sizesLabel: 'Bebas custom P × L (meteran / roll)',
      qualityLabel: 'A5, A8, A12, A15, A20, Semikaret, Orchid',
      thicknessLabel: '0.18 – 0.50 mm',
      lifespanLabel: '1 – 7 Tahun',
      priceRangeLabel: formatRange(
        calculatePondEstimate({ shape: 'lembaran', length: 3, width: 4, materialId: 'a5' }).totalPrice,
        calculatePondEstimate({ shape: 'lembaran', length: 4, width: 6, materialId: 'orchid' }).totalPrice
      ),
      pricePerSqmNote: 'Rp 9.500 – 28.000 / m²',
      calculatorPreset: {
        shape: 'lembaran',
        length: 4,
        width: 6,
        materialId: 'a12',
      },
    },
  ];
}

export function ProductVisualMatrix({
  selectedCategory,
  onSelectProduct,
  onOpenInCalculator,
}: ProductVisualMatrixProps) {
  const [zoomedRow, setZoomedRow] = useState<VisualPriceRow | null>(null);
  const allRows = useMemo(() => buildVisualRows(), []);

  const visibleRows = useMemo(() => {
    if (selectedCategory === 'Semua') return allRows;
    return allRows.filter((row) => row.category === selectedCategory);
  }, [allRows, selectedCategory]);

  const handleOpenProduct = (productId: string) => {
    const found = PRODUCTS.find((p) => p.id === productId);
    if (found) onSelectProduct(found);
  };

  return (
    <div className="mt-14 space-y-10 border-t border-[#BAE6FD] pt-12">
      {/* Bagian 1: Tabel Ringkasan Gambar, Jenis, Warna, Ukuran, Kualitas & Rentang Harga */}
      <div>
        <div className="max-w-3xl">
          <p className="inline-block font-editorial text-lg leading-snug tracking-[0.01em] text-[#0284C7] sm:text-xl text-water-interactive cursor-default">
            Panduan Visual &amp; Daftar Harga
          </p>
          <h2 className="water-title-flow mt-1 text-2xl font-extrabold tracking-[-0.02em] sm:text-3xl cursor-default">
            Gambar Produk, Warna, Ukuran &amp; Kualitas Bahan
          </h2>
          <p className="copy-water-hover mt-1.5 font-sans text-sm leading-relaxed text-slate-700 sm:text-base">
            Setiap foto disesuaikan langsung dengan jenis paket, pilihan warna, ukuran standar,
            ketebalan bahan, dan rentang harganya. Klik foto untuk memperbesar detail.
          </p>
        </div>

        {/* Desktop Table View */}
        <div className="mt-6 hidden overflow-hidden rounded-2xl border border-[#B8D6F5] bg-white shadow-sm md:block">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-[#062A56] text-white">
                <th className="px-5 py-3.5 font-display text-xs font-bold uppercase tracking-wider w-[21%]">
                  Jenis &amp; Kategori
                </th>
                <th className="px-4 py-3.5 font-display text-xs font-bold uppercase tracking-wider w-[15%] text-center">
                  Foto Produk
                </th>
                <th className="px-5 py-3.5 font-display text-xs font-bold uppercase tracking-wider w-[42%]">
                  Warna, Ukuran &amp; Kualitas Bahan
                </th>
                <th className="px-5 py-3.5 font-display text-xs font-bold uppercase tracking-wider w-[22%] text-right">
                  Rentang Harga
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sky-100">
              {visibleRows.map((row) => (
                <tr key={row.id} className="transition-colors hover:bg-[#F5FAFF]">
                  <td className="px-5 py-4 align-middle">
                    <div className="font-sans text-[11px] font-semibold uppercase tracking-wider text-[#0284C7]">
                      {row.category}
                    </div>
                    <div className="mt-0.5 font-display text-sm font-bold text-[#062A56] leading-snug">
                      {row.title}
                    </div>
                    <div className="mt-1 font-sans text-[11px] text-slate-500">
                      {row.variantCountLabel}
                    </div>
                  </td>

                  <td className="px-4 py-3.5 align-middle text-center">
                    <button
                      type="button"
                      onClick={() => setZoomedRow(row)}
                      aria-label={`Perbesar foto ${row.title}`}
                      className="group relative mx-auto block h-24 w-28 overflow-hidden rounded-xl border border-[#CBE3FA] bg-[#EFF7FF] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#094382]"
                    >
                      <img
                        src={row.image}
                        alt={row.imageAlt}
                        referrerPolicy="no-referrer"
                        className="photo-calibrated h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <span className="absolute bottom-1 right-1 inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#062A56]/75 text-white opacity-0 transition-opacity group-hover:opacity-100">
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </button>
                  </td>

                  <td className="px-5 py-4 align-middle space-y-2">
                    <p className="font-sans text-xs leading-relaxed text-slate-700">
                      {row.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
                      <span className="font-display font-semibold text-[#062A56]">Warna:</span>
                      {row.colors.map((c) => (
                        <span key={c.name} className="inline-flex items-center gap-1.5 text-slate-700">
                          <span
                            className="h-3 w-3 shrink-0 rounded-full border border-slate-300"
                            style={{ backgroundColor: c.hex }}
                            aria-hidden="true"
                          />
                          <span>{c.name}</span>
                        </span>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 gap-1 pt-0.5 text-[11px] text-slate-600 lg:grid-cols-2">
                      <div>
                        <span className="font-semibold text-[#062A56]">Ukuran:</span> {row.sizesLabel}
                      </div>
                      <div>
                        <span className="font-semibold text-[#062A56]">Kualitas:</span>{' '}
                        {row.qualityLabel} ({row.thicknessLabel} · awet {row.lifespanLabel})
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4 align-middle text-right">
                    <div className="font-display text-sm font-extrabold tabular-nums text-[#062A56]">
                      {row.priceRangeLabel}
                    </div>
                    {row.pricePerSqmNote && (
                      <div className="mt-0.5 font-sans text-[11px] text-slate-500">
                        {row.pricePerSqmNote}
                      </div>
                    )}
                    <div className="mt-2.5 flex items-center justify-end gap-1.5">
                      {onOpenInCalculator && (
                        <button
                          type="button"
                          onClick={() => onOpenInCalculator(row.calculatorPreset)}
                          className="inline-flex min-h-8 items-center gap-1 rounded-full border border-[#96C3F0] bg-[#F5FAFF] px-3 py-1 font-display text-[11px] font-semibold text-[#0284C7] hover:bg-[#E0F2FE] cursor-pointer"
                        >
                          <Calculator className="h-3 w-3" aria-hidden="true" />
                          <span>Hitung</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleOpenProduct(row.productId)}
                        className="inline-flex min-h-8 items-center rounded-full bg-[#094382] px-3 py-1 font-display text-[11px] font-semibold text-white hover:bg-[#062A56] cursor-pointer"
                      >
                        Detail
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Stacked Cards */}
        <div className="mt-6 grid grid-cols-1 gap-4 md:hidden">
          {visibleRows.map((row) => (
            <article
              key={row.id}
              className="overflow-hidden rounded-2xl border border-[#B8D6F5] bg-white p-4 shadow-xs space-y-3"
            >
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  onClick={() => setZoomedRow(row)}
                  aria-label={`Perbesar foto ${row.title}`}
                  className="h-20 w-24 shrink-0 overflow-hidden rounded-xl border border-[#CBE3FA] bg-[#EFF7FF] cursor-pointer"
                >
                  <img
                    src={row.image}
                    alt={row.imageAlt}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </button>
                <div className="min-w-0 flex-1">
                  <div className="font-sans text-[10px] font-semibold uppercase tracking-wider text-[#0284C7]">
                    {row.category}
                  </div>
                  <h3 className="mt-0.5 font-display text-sm font-bold leading-snug text-[#062A56]">
                    {row.title}
                  </h3>
                  <div className="mt-1 font-display text-sm font-extrabold tabular-nums text-[#094382]">
                    {row.priceRangeLabel}
                  </div>
                  {row.pricePerSqmNote && (
                    <div className="font-sans text-[10px] text-slate-500">{row.pricePerSqmNote}</div>
                  )}
                </div>
              </div>

              <p className="font-sans text-xs leading-relaxed text-slate-700">{row.description}</p>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
                <span className="font-semibold text-[#062A56]">Warna:</span>
                {row.colors.map((c) => (
                  <span key={c.name} className="inline-flex items-center gap-1 text-slate-700">
                    <span
                      className="h-2.5 w-2.5 rounded-full border border-slate-300"
                      style={{ backgroundColor: c.hex }}
                      aria-hidden="true"
                    />
                    {c.name}
                  </span>
                ))}
              </div>

              <div className="rounded-lg bg-[#F8FBFF] p-2.5 text-[11px] text-slate-700 space-y-1">
                <div>
                  <span className="font-semibold text-[#062A56]">Ukuran:</span> {row.sizesLabel}
                </div>
                <div>
                  <span className="font-semibold text-[#062A56]">Kualitas:</span> {row.qualityLabel}{' '}
                  ({row.thicknessLabel} · awet {row.lifespanLabel})
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                {onOpenInCalculator && (
                  <button
                    type="button"
                    onClick={() => onOpenInCalculator(row.calculatorPreset)}
                    className="inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-full border border-[#96C3F0] bg-[#F5FAFF] px-3 py-1.5 font-display text-xs font-semibold text-[#0284C7] cursor-pointer"
                  >
                    <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Hitung Harga</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleOpenProduct(row.productId)}
                  className="inline-flex min-h-9 flex-1 items-center justify-center rounded-full bg-[#094382] px-3 py-1.5 font-display text-xs font-semibold text-white cursor-pointer"
                >
                  Lihat Detail
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Bagian 2: Perbandingan Kualitas Bahan, Warna & Harga per Meter Persegi */}
      <div className="rounded-2xl border border-[#B8D6F5] bg-white p-5 sm:p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-wider text-[#0284C7]">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              <span>Tabel Mutu &amp; Warna Bahan</span>
            </div>
            <h3 className="mt-1 font-display text-lg font-extrabold tracking-tight text-[#062A56] sm:text-xl">
              Perbandingan Kualitas Terpal (A5 sampai Orchid)
            </h3>
            <p className="mt-1 font-sans text-xs text-slate-600 sm:text-sm">
              Memudahkan Anda membandingkan ketebalan, pilihan warna, estimasi keawetan, dan harga per
              m² sebelum memesan.
            </p>
          </div>
          <img
            src="/src/assets/images/ragam_ukuran_kolam_1796222958320.jpg"
            alt="Perbandingan ragam ukuran kolam terpal Kavana"
            referrerPolicy="no-referrer"
            className="hidden h-16 w-28 rounded-xl border border-[#CBE3FA] object-cover sm:block"
          />
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#B8D6F5] bg-[#EFF7FF] text-[#062A56]">
                <th className="px-3.5 py-2.5 font-display font-bold">Grade Bahan</th>
                <th className="px-3.5 py-2.5 font-display font-bold">Pilihan Warna</th>
                <th className="px-3.5 py-2.5 font-display font-bold">Ketebalan</th>
                <th className="px-3.5 py-2.5 font-display font-bold">Estimasi Awet</th>
                <th className="px-3.5 py-2.5 font-display font-bold">Rekomendasi Pemakaian</th>
                <th className="px-3.5 py-2.5 font-display font-bold text-right">Harga / m²</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sky-100">
              {MATERIAL_SPECS.map((mat) => {
                const swatches = MATERIAL_COLORS[mat.id] ?? [{ name: 'Biru', hex: '#0284C7' }];
                const isTop = mat.id === 'orchid' || mat.id === 'semikaret';
                return (
                  <tr
                    key={mat.id}
                    className={isTop ? 'bg-[#F5FAFF] hover:bg-[#EAF4FF]' : 'hover:bg-slate-50/70'}
                  >
                    <td className="px-3.5 py-3">
                      <div className="font-display font-bold text-[#062A56]">{mat.name}</div>
                      <div className="font-sans text-[10px] font-medium text-[#0284C7]">
                        {mat.tierLabel}
                      </div>
                    </td>
                    <td className="px-3.5 py-3">
                      <div className="flex flex-wrap items-center gap-2">
                        {swatches.map((s) => (
                          <span key={s.name} className="inline-flex items-center gap-1 text-[11px] text-slate-700">
                            <span
                              className="h-3 w-3 shrink-0 rounded-full border border-slate-300"
                              style={{ backgroundColor: s.hex }}
                              aria-hidden="true"
                            />
                            <span>{s.name}</span>
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-3.5 py-3 font-display font-semibold tabular-nums text-[#062A56]">
                      {mat.thickness}
                    </td>
                    <td className="px-3.5 py-3 font-sans text-slate-700">{mat.lifespan}</td>
                    <td className="px-3.5 py-3 font-sans text-slate-600 max-w-[230px]">
                      {mat.bestFor}
                    </td>
                    <td className="px-3.5 py-3 text-right font-display font-extrabold tabular-nums text-[#094382]">
                      {formatRupiah(mat.pricePerSqm)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Lightbox Zoom Foto Produk */}
      {zoomedRow && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Detail foto ${zoomedRow.title}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#062A56]/75 p-4 backdrop-blur-xs"
          onClick={() => setZoomedRow(null)}
        >
          <div
            className="w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[4/3] w-full bg-[#EFF7FF]">
              <img
                src={zoomedRow.image}
                alt={zoomedRow.imageAlt}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => setZoomedRow(null)}
                aria-label="Tutup pratinjau foto"
                className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-[#062A56] shadow-md hover:bg-sky-50 cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="p-5 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="font-sans text-xs font-semibold uppercase tracking-wider text-[#0284C7]">
                    {zoomedRow.category}
                  </div>
                  <h3 className="font-display text-lg font-extrabold text-[#062A56]">
                    {zoomedRow.title}
                  </h3>
                </div>
                <div className="text-right">
                  <div className="font-display text-base font-extrabold tabular-nums text-[#094382]">
                    {zoomedRow.priceRangeLabel}
                  </div>
                  {zoomedRow.pricePerSqmNote && (
                    <div className="font-sans text-[11px] text-slate-500">
                      {zoomedRow.pricePerSqmNote}
                    </div>
                  )}
                </div>
              </div>
              <p className="font-sans text-xs leading-relaxed text-slate-700">
                {zoomedRow.description}
              </p>
              <div className="flex flex-wrap items-center gap-3 rounded-xl bg-[#F8FBFF] px-3.5 py-2.5 text-xs">
                <span className="font-semibold text-[#062A56]">Warna:</span>
                {zoomedRow.colors.map((c) => (
                  <span key={c.name} className="inline-flex items-center gap-1.5 text-slate-700">
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-slate-300"
                      style={{ backgroundColor: c.hex }}
                      aria-hidden="true"
                    />
                    {c.name}
                  </span>
                ))}
              </div>
              <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                {onOpenInCalculator && (
                  <button
                    type="button"
                    onClick={() => {
                      const preset = zoomedRow.calculatorPreset;
                      setZoomedRow(null);
                      onOpenInCalculator(preset);
                    }}
                    className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#96C3F0] bg-[#F5FAFF] px-4 py-2 font-display text-xs font-semibold text-[#0284C7] hover:bg-[#E0F2FE] cursor-pointer"
                  >
                    <Calculator className="h-4 w-4" aria-hidden="true" />
                    <span>Hitung di Kalkulator</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    const pid = zoomedRow.productId;
                    setZoomedRow(null);
                    handleOpenProduct(pid);
                  }}
                  className="inline-flex min-h-10 items-center rounded-full bg-gradient-to-r from-[#094382] to-[#0284C7] px-5 py-2 font-display text-xs font-semibold text-white hover:opacity-95 cursor-pointer"
                >
                  Lihat Variasi &amp; Pesan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
