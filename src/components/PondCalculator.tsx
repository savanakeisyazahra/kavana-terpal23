import { ArrowLeft, Check, MessageCircle, ShoppingBag, SlidersHorizontal } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import {
  BulatPackage,
  CalculatorPreset,
  MATERIAL_SPECS,
  PondShape,
  ROUND_FULLSET_PRESETS,
  WHATSAPP_NUMBER,
  calculatePondEstimate,
  formatRupiah,
} from '../data/catalog';
import { PageId } from '../types/navigation';
import { PondShapeVisual, getShapePreviewImage } from './PondShapeVisual';

interface PondCalculatorProps {
  cartCount: number;
  initialPreset?: CalculatorPreset | null;
  onOpenCart: () => void;
  onNavigate: (page: PageId) => void;
  onAddCustomPond: (item: {
    name: string;
    variantLabel: string;
    unitPrice: number;
    customNote: string;
  }) => void;
}

const KOTAK_PRESETS = [
  { label: '2 × 1 × 0.5m', length: 2, width: 1, height: 0.5 },
  { label: '2 × 1 × 1.0m', length: 2, width: 1, height: 1.0 },
  { label: '3 × 2 × 1.0m', length: 3, width: 2, height: 1.0 },
  { label: '4 × 2 × 1.0m', length: 4, width: 2, height: 1.0 },
];

const LEMBARAN_PRESETS = [
  { label: '2 × 3m (6 m²)', length: 3, width: 2 },
  { label: '3 × 4m (12 m²)', length: 4, width: 3 },
  { label: '4 × 6m (24 m²)', length: 6, width: 4 },
  { label: '6 × 8m (48 m²)', length: 8, width: 6 },
];

export function PondCalculator({
  cartCount,
  initialPreset,
  onOpenCart,
  onNavigate,
  onAddCustomPond,
}: PondCalculatorProps) {
  const [shape, setShape] = useState<PondShape>('bulat');
  const [bulatPackage, setBulatPackage] = useState<BulatPackage>('fullset');
  const [diameter, setDiameter] = useState<number>(2);
  const [length, setLength] = useState<number>(3);
  const [width, setWidth] = useState<number>(2);
  const [height, setHeight] = useState<number>(1.1);
  const [materialId, setMaterialId] = useState<string>('semikaret');
  const [includeFrame, setIncludeFrame] = useState<boolean>(false);
  const [includeDrain, setIncludeDrain] = useState<boolean>(true);
  const [addedFeedback, setAddedFeedback] = useState<boolean>(false);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!initialPreset) return;
    setShape(initialPreset.shape);
    if (initialPreset.bulatPackage) setBulatPackage(initialPreset.bulatPackage);
    if (typeof initialPreset.diameter === 'number') setDiameter(initialPreset.diameter);
    if (typeof initialPreset.length === 'number') setLength(initialPreset.length);
    if (typeof initialPreset.width === 'number') setWidth(initialPreset.width);
    if (typeof initialPreset.height === 'number') setHeight(initialPreset.height);
    if (initialPreset.materialId) setMaterialId(initialPreset.materialId);
    if (typeof initialPreset.includeFrame === 'boolean') {
      setIncludeFrame(initialPreset.includeFrame);
    }
    if (typeof initialPreset.includeDrain === 'boolean') {
      setIncludeDrain(initialPreset.includeDrain);
    }
  }, [initialPreset]);

  const calc = useMemo(
    () =>
      calculatePondEstimate({
        shape,
        bulatPackage,
        diameter,
        length,
        width,
        height,
        materialId,
        includeFrame: shape === 'bulat' ? bulatPackage === 'fullset' : includeFrame,
        includeDrain: shape === 'lembaran' ? false : includeDrain,
      }),
    [shape, bulatPackage, diameter, length, width, height, materialId, includeFrame, includeDrain]
  );

  const previewPhoto = useMemo(
    () => getShapePreviewImage(shape, bulatPackage, materialId),
    [shape, bulatPackage, materialId]
  );

  const packageTitle = useMemo(() => {
    if (shape === 'lembaran') return 'Terpal Lembaran Press Custom & Penutup';
    if (shape === 'kotak') return 'Kolam Terpal Kotak';
    if (bulatPackage === 'fullset') return 'Kolam Bulat Full Set Wiremesh';
    if (bulatPackage === 'tanpa-rangka') return 'Terpal Kolam Bulat + Karpet Talang';
    return 'Kolam Bulat Saja (Terpal Saja)';
  }, [shape, bulatPackage]);

  const handleSelectBulatPackage = (pkg: BulatPackage) => {
    setBulatPackage(pkg);
    if (pkg === 'fullset') {
      setIncludeDrain(true);
    }
  };

  const handleSelectRoundPreset = (presetDiameter: number, presetHeight: number) => {
    setShape('bulat');
    setDiameter(presetDiameter);
    setHeight(presetHeight);
  };

  const handleAddConfigured = () => {
    const extras =
      shape === 'lembaran'
        ? 'Lipat Tepi Tali Tampar + Mata Ayam'
        : shape === 'bulat'
          ? [
              bulatPackage === 'fullset'
                ? 'Full Set Wiremesh + Karpet Talang'
                : bulatPackage === 'tanpa-rangka'
                  ? 'Tanpa Rangka + Karpet Talang'
                  : 'Terpal Bulat Saja',
              includeDrain ? 'Central Drain PVC' : null,
            ]
              .filter(Boolean)
              .join(' + ')
          : [
              includeFrame ? 'Rangka Pipa Penguat' : 'Terpal Kotak Saja',
              includeDrain ? 'Central Drain PVC' : null,
            ]
              .filter(Boolean)
              .join(' + ');

    onAddCustomPond({
      name: `${packageTitle} (${calc.material.shortName})`,
      variantLabel: `${calc.matchedPresetCode ? `${calc.matchedPresetCode} · ` : ''}${calc.dimensionLabel} · ${extras}`,
      unitPrice: calc.totalPrice,
      customNote:
        shape === 'lembaran'
          ? `Luas ${calc.areaSqm.toFixed(1).replace('.0', '')} m² (${formatRupiah(calc.material.pricePerSqm)}/m²)`
          : `Volume air ± ${calc.volumeLiters.toLocaleString('id-ID')} L (${calc.areaSqm.toFixed(1)} m² bahan)`,
    });

    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1800);
  };

  const whatsappText = encodeURIComponent(
    `Halo Kavana Terpal, saya ingin konsultasi/pesan dari Kalkulator Harga:\n` +
      `- Produk: ${packageTitle}\n` +
      `- Ukuran: ${calc.matchedPresetCode ? `${calc.matchedPresetCode} — ` : ''}${calc.dimensionLabel}\n` +
      `- Bahan: ${calc.material.name} (${formatRupiah(calc.material.pricePerSqm)}/m²)\n` +
      (shape !== 'lembaran'
        ? `- Drainase Central Drain: ${includeDrain ? 'Ya' : 'Tidak'}\n`
        : '') +
      `- Estimasi Harga: ${formatRupiah(calc.totalPrice)}`
  );

  return (
    <section className="bg-water-surface py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <motion.p
              initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="inline-block font-editorial text-lg leading-snug tracking-[0.01em] text-[#0284C7] sm:text-xl text-water-interactive cursor-default"
            >
              Kalkulator Ukuran &amp; Harga Otomatis · Kavana Terpal
            </motion.p>
            <motion.h1
              initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
              className="water-title-flow mt-1.5 text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl cursor-default"
            >
              Kalkulator Harga Kolam &amp; Terpal
            </motion.h1>
            <motion.p
              initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="copy-water-hover mt-2 font-sans text-base font-normal leading-relaxed text-slate-700"
            >
              Pilih bentuk kolam, paket rangka, ukuran standar D1 t50–D5 atau custom, serta jenis
              bahan A5 hingga Orchid. Harga otomatis sinkron dengan daftar harga resmi Kavana.
            </motion.p>
          </div>

          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-wrap items-center gap-3 shrink-0"
          >
            <button
              type="button"
              onClick={() => onNavigate('produk')}
              className="btn-water inline-flex min-h-11 items-center gap-2 rounded-full border border-[#96C3F0] bg-white px-4 py-2 font-display text-sm font-semibold text-[#062A56] hover:border-[#0284C7] hover:bg-[#EBF6FF] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
              <span>Kembali ke Produk</span>
            </button>
            <button
              type="button"
              onClick={onOpenCart}
              className="btn-water inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-[#094382] bg-white px-5 py-2 font-display text-sm font-semibold text-[#094382] hover:border-[#0284C7] hover:bg-[#EBF6FF] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Keranjang</span>
              <span className="tabular-nums">({cartCount})</span>
            </button>
          </motion.div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Panel Pengaturan Kiri */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-2xl border border-[#BAE6FD] bg-white/95 p-6 shadow-sm lg:col-span-7"
          >
            {/* 1. Bentuk Produk */}
            <div>
              <span className="block font-display text-xs font-semibold uppercase tracking-wide text-[#062A56]">
                1. Pilih Bentuk &amp; Jenis Produk
              </span>
              <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {(
                  [
                    { id: 'bulat', label: 'Kolam Bulat', sub: 'Fullset / Talang / Terpal' },
                    { id: 'kotak', label: 'Kolam Kotak', sub: 'Persegi P × L × T' },
                    { id: 'lembaran', label: 'Terpal Lembaran', sub: 'Press Custom & Penutup' },
                  ] as const
                ).map((item) => {
                  const active = shape === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setShape(item.id);
                        if (item.id === 'bulat' && height > 1.2) setHeight(1.1);
                      }}
                      className={`btn-water rounded-xl border px-3.5 py-2.5 text-left transition-all cursor-pointer ${
                        active
                          ? 'border-[#094382] bg-gradient-to-r from-[#094382] to-[#0284C7] text-white shadow-sm'
                          : 'border-[#B8D6F5] bg-[#F8FBFF] text-[#062A56] hover:border-[#0284C7] hover:bg-[#EBF6FF]'
                      }`}
                    >
                      <div className="font-display text-sm font-semibold">{item.label}</div>
                      <div
                        className={`font-sans text-[11px] ${
                          active ? 'text-sky-100' : 'text-slate-600'
                        }`}
                      >
                        {item.sub}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 1B. Sub-paket khusus Kolam Bulat */}
            {shape === 'bulat' && (
              <div className="mt-5">
                <span className="block font-display text-xs font-semibold uppercase tracking-wide text-[#062A56]">
                  2. Paket Kelengkapan Kolam Bulat
                </span>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {(
                    [
                      {
                        id: 'fullset',
                        title: 'Full Set Wiremesh',
                        desc: 'Terpal + Wiremesh + Talang + Drain',
                      },
                      {
                        id: 'tanpa-rangka',
                        title: 'Tanpa Rangka + Talang',
                        desc: 'Terpal Bulat + Karpet Talang',
                      },
                      {
                        id: 'terpal-saja',
                        title: 'Kolam Bulat Saja',
                        desc: 'Terpal Bulat Siap Pasang',
                      },
                    ] as const
                  ).map((pkg) => {
                    const active = bulatPackage === pkg.id;
                    return (
                      <button
                        key={pkg.id}
                        type="button"
                        onClick={() => handleSelectBulatPackage(pkg.id)}
                        className={`rounded-xl border px-3.5 py-2.5 text-left transition-all cursor-pointer ${
                          active
                            ? 'border-[#0284C7] bg-[#E0F2FE] text-[#062A56] ring-1 ring-[#0284C7]'
                            : 'border-[#CBE3FA] bg-white text-[#062A56] hover:border-[#0284C7] hover:bg-[#F3FAFF]'
                        }`}
                      >
                        <div className="font-display text-xs font-semibold">{pkg.title}</div>
                        <div className="mt-0.5 font-sans text-[11px] text-slate-600">{pkg.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 3. Pilih Ukuran Standar & Slider */}
            <div className="mt-6 border-t border-sky-100 pt-5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-xs font-semibold uppercase tracking-wide text-[#062A56]">
                  {shape === 'bulat' ? '3. Pilih Ukuran Standar / Custom' : '2. Pilih Ukuran'}
                </span>
                <span className="inline-flex items-center gap-1 font-sans text-xs text-[#0284C7]">
                  <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Otomatis hitung</span>
                </span>
              </div>

              {shape === 'bulat' && (
                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {ROUND_FULLSET_PRESETS.map((preset) => {
                    const isSelected =
                      Math.abs(diameter - preset.diameter) < 0.02 &&
                      Math.abs(height - preset.height) < 0.02;
                    const presetEst = calculatePondEstimate({
                      shape: 'bulat',
                      bulatPackage,
                      diameter: preset.diameter,
                      height: preset.height,
                      materialId,
                      includeDrain,
                    });
                    return (
                      <button
                        key={preset.code}
                        type="button"
                        onClick={() => handleSelectRoundPreset(preset.diameter, preset.height)}
                        className={`rounded-xl border px-3 py-2 text-left transition-all cursor-pointer active:scale-[0.97] ${
                          isSelected
                            ? 'border-[#094382] bg-[#094382] text-white shadow-xs'
                            : 'border-[#CBE3FA] bg-[#F7FBFF] text-[#062A56] hover:border-[#0284C7] hover:bg-[#EBF6FF]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-display text-xs font-bold">{preset.code}</span>
                          <span
                            className={`font-sans text-[10px] ${
                              isSelected ? 'text-sky-200' : 'text-slate-500'
                            }`}
                          >
                            T {preset.height}m
                          </span>
                        </div>
                        <div
                          className={`mt-0.5 font-display text-xs font-semibold tabular-nums ${
                            isSelected ? 'text-[#7DD3FC]' : 'text-[#0284C7]'
                          }`}
                        >
                          {formatRupiah(presetEst.totalPrice)}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {shape === 'kotak' && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {KOTAK_PRESETS.map((preset) => {
                    const active =
                      length === preset.length &&
                      width === preset.width &&
                      height === preset.height;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => {
                          setLength(preset.length);
                          setWidth(preset.width);
                          setHeight(preset.height);
                        }}
                        className={`rounded-full border px-3.5 py-1.5 font-display text-xs font-semibold transition-all cursor-pointer ${
                          active
                            ? 'border-[#094382] bg-[#094382] text-white'
                            : 'border-[#B8D6F5] bg-[#F7FBFF] text-[#062A56] hover:border-[#0284C7]'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              )}

              {shape === 'lembaran' && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {LEMBARAN_PRESETS.map((preset) => {
                    const active = length === preset.length && width === preset.width;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => {
                          setLength(preset.length);
                          setWidth(preset.width);
                        }}
                        className={`rounded-full border px-3.5 py-1.5 font-display text-xs font-semibold transition-all cursor-pointer ${
                          active
                            ? 'border-[#094382] bg-[#094382] text-white'
                            : 'border-[#B8D6F5] bg-[#F7FBFF] text-[#062A56] hover:border-[#0284C7]'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Sliders Custom Ukuran */}
              <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
                {shape === 'bulat' ? (
                  <div>
                    <div className="flex items-center justify-between text-sm">
                      <label htmlFor="calc-diameter" className="font-sans font-medium text-[#062A56]">
                        Diameter Kolam
                      </label>
                      <span className="font-display font-semibold tabular-nums text-[#094382]">
                        {diameter} m
                      </span>
                    </div>
                    <input
                      id="calc-diameter"
                      type="range"
                      min={1}
                      max={6}
                      step={0.5}
                      value={diameter}
                      onChange={(e) => setDiameter(Number(e.target.value))}
                      className="mt-2 w-full accent-[#094382] cursor-pointer"
                    />
                    <div className="mt-1 flex justify-between font-sans text-xs tabular-nums text-slate-600">
                      <span>D1 (1m)</span>
                      <span>D3 (3m)</span>
                      <span>D6 (6m)</span>
                    </div>
                  </div>
                ) : (
                  <>
                    <div>
                      <div className="flex items-center justify-between text-sm">
                        <label htmlFor="calc-length" className="font-sans font-medium text-[#062A56]">
                          Panjang
                        </label>
                        <span className="font-display font-semibold tabular-nums text-[#094382]">
                          {length} m
                        </span>
                      </div>
                      <input
                        id="calc-length"
                        type="range"
                        min={1}
                        max={12}
                        step={0.5}
                        value={length}
                        onChange={(e) => setLength(Number(e.target.value))}
                        className="mt-2 w-full accent-[#094382] cursor-pointer"
                      />
                      <div className="mt-1 flex justify-between font-sans text-xs tabular-nums text-slate-600">
                        <span>1m</span>
                        <span>6m</span>
                        <span>12m</span>
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center justify-between text-sm">
                        <label htmlFor="calc-width" className="font-sans font-medium text-[#062A56]">
                          Lebar
                        </label>
                        <span className="font-display font-semibold tabular-nums text-[#094382]">
                          {width} m
                        </span>
                      </div>
                      <input
                        id="calc-width"
                        type="range"
                        min={1}
                        max={8}
                        step={0.5}
                        value={width}
                        onChange={(e) => setWidth(Number(e.target.value))}
                        className="mt-2 w-full accent-[#094382] cursor-pointer"
                      />
                      <div className="mt-1 flex justify-between font-sans text-xs tabular-nums text-slate-600">
                        <span>1m</span>
                        <span>4m</span>
                        <span>8m</span>
                      </div>
                    </div>
                  </>
                )}

                {shape !== 'lembaran' && (
                  <div>
                    <div className="flex items-center justify-between text-sm">
                      <label htmlFor="calc-height" className="font-sans font-medium text-[#062A56]">
                        Tinggi Dinding
                      </label>
                      <span className="font-display font-semibold tabular-nums text-[#094382]">
                        {height.toFixed(2)} m
                      </span>
                    </div>
                    <input
                      id="calc-height"
                      type="range"
                      min={0.5}
                      max={1.2}
                      step={0.05}
                      value={height}
                      onChange={(e) => setHeight(Number(e.target.value))}
                      className="mt-2 w-full accent-[#094382] cursor-pointer"
                    />
                    <div className="mt-1 flex justify-between font-sans text-xs tabular-nums text-slate-600">
                      <span>0.50m (t50)</span>
                      <span>1.10m (Std)</span>
                      <span>1.20m</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* 4. Pilih Bahan (A5 s/d Orchid) */}
            <div className="mt-6 border-t border-sky-100 pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-display text-xs font-semibold uppercase tracking-wide text-[#062A56]">
                  {shape === 'bulat' ? '4.' : '3.'} Jenis Bahan Terpal (A5 s/d Orchid Paling Premium)
                </span>
                <span className="font-sans text-xs text-slate-600">
                  Harga per m² langsung dihitung
                </span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {MATERIAL_SPECS.map((mat) => {
                  const active = mat.id === materialId;
                  return (
                    <button
                      key={mat.id}
                      type="button"
                      onClick={() => setMaterialId(mat.id)}
                      className={`rounded-xl border px-3 py-2.5 text-left transition-all cursor-pointer active:scale-[0.97] ${
                        active
                          ? 'border-[#094382] bg-gradient-to-br from-[#094382] to-[#0284C7] text-white shadow-sm'
                          : 'border-[#CBE3FA] bg-white text-[#062A56] hover:border-[#0284C7] hover:bg-[#F3FAFF]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-display text-xs font-bold">{mat.shortName}</span>
                        <span
                          className={`font-sans text-[10px] ${
                            active ? 'text-sky-100' : 'text-slate-500'
                          }`}
                        >
                          {mat.thickness}
                        </span>
                      </div>
                      <div
                        className={`mt-1 font-display text-xs font-semibold tabular-nums ${
                          active ? 'text-[#7DD3FC]' : 'text-[#094382]'
                        }`}
                      >
                        {formatRupiah(mat.pricePerSqm)}/m²
                      </div>
                      <div
                        className={`mt-0.5 font-sans text-[10px] ${
                          active ? 'text-sky-100/90' : 'text-slate-500'
                        }`}
                      >
                        {mat.tierLabel}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Perlengkapan Tambahan */}
            {shape !== 'lembaran' && (
              <div className="mt-6 space-y-3 border-t border-sky-100 pt-5">
                <span className="block font-display text-xs font-semibold uppercase tracking-wide text-[#062A56]">
                  Perlengkapan Tambahan
                </span>

                {shape === 'kotak' && (
                  <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border border-[#B8D6F5] bg-white p-3.5 hover:border-[#0284C7]">
                    <input
                      type="checkbox"
                      checked={includeFrame}
                      onChange={(e) => setIncludeFrame(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded accent-[#094382]"
                    />
                    <div className="text-sm">
                      <div className="font-display font-semibold text-[#062A56]">
                        Sertakan Rangka Pipa Galvanis Knockdown
                      </div>
                      <div className="font-sans text-xs font-normal text-slate-600">
                        Opsional jika belum memiliki rangka bambu/besi di rumah.
                      </div>
                    </div>
                  </label>
                )}

                <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border border-[#B8D6F5] bg-white p-3.5 hover:border-[#0284C7]">
                  <input
                    type="checkbox"
                    checked={includeDrain}
                    onChange={(e) => setIncludeDrain(e.target.checked)}
                    className="mt-0.5 h-4 w-4 rounded accent-[#094382]"
                  />
                  <div className="text-sm">
                    <div className="font-display font-semibold text-[#062A56]">
                      Sertakan Set Pembuangan Central Drain PVC (+{formatRupiah(65000)})
                    </div>
                    <div className="font-sans text-xs font-normal text-slate-600">
                      Memudahkan pembuangan kotoran dasar kolam tanpa menguras total.
                    </div>
                  </div>
                </label>
              </div>
            )}
          </motion.div>

          {/* Panel Ringkasan & Visual Kanan */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col justify-between rounded-2xl border border-[#BAE6FD] bg-white/95 p-6 shadow-sm lg:col-span-5"
          >
            <div>
              {/* Visualisasi Foto & Skema Ukuran Real-Time */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
                <div className="overflow-hidden rounded-xl border border-[#BAE6FD] bg-[#EFF7FF]">
                  <PondShapeVisual
                    shape={shape}
                    bulatPackage={bulatPackage}
                    diameter={diameter}
                    length={length}
                    width={width}
                    height={height}
                    materialId={materialId}
                    includeFrame={shape === 'bulat' ? bulatPackage === 'fullset' : includeFrame}
                    includeDrain={includeDrain}
                  />
                </div>
                <div className="relative aspect-[16/9] overflow-hidden rounded-xl border border-[#BAE6FD] bg-[#E8F2FC]">
                  <img
                    src={previewPhoto.src}
                    alt={previewPhoto.alt}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover contrast-[1.05] saturate-[1.1]"
                  />
                </div>
              </div>

              <div className="mt-5 font-sans text-xs font-medium uppercase tracking-wider text-[#0284C7]">
                {packageTitle}
              </div>
              <h3 className="water-heading-sharp mt-1 text-xl font-bold tracking-tight">
                {calc.matchedPresetCode ? `${calc.matchedPresetCode} · ` : ''}
                {calc.dimensionLabel}
              </h3>
              <p className="copy-water-hover mt-0.5 font-sans text-sm font-normal text-slate-600">
                {calc.material.name} ({formatRupiah(calc.material.pricePerSqm)}/m²)
              </p>

              <div className="mt-5 grid grid-cols-2 gap-4 border-y border-sky-100 py-4">
                <div>
                  <div className="font-sans text-xs font-normal text-slate-500">
                    {shape === 'lembaran' ? 'Luas Lembaran' : 'Volume Air Efektif'}
                  </div>
                  <div className="mt-1 font-display text-xl font-semibold tabular-nums text-[#062A56]">
                    {shape === 'lembaran'
                      ? `${calc.areaSqm.toFixed(1).replace('.0', '')} m²`
                      : `${calc.volumeLiters.toLocaleString('id-ID')} L`}
                  </div>
                  <div className="font-sans text-xs tabular-nums text-slate-500">
                    {shape === 'lembaran'
                      ? 'Press lipat tepi tali'
                      : `(${calc.volumeCubic.toFixed(2)} m³)`}
                  </div>
                </div>

                <div>
                  <div className="font-sans text-xs font-normal text-slate-500">
                    {shape === 'lembaran' ? 'Tarif Bahan / m²' : 'Kebutuhan Bahan'}
                  </div>
                  <div className="mt-1 font-display text-xl font-semibold tabular-nums text-[#062A56]">
                    {shape === 'lembaran'
                      ? formatRupiah(calc.material.pricePerSqm)
                      : `${calc.areaSqm.toFixed(1)} m²`}
                  </div>
                  <div className="font-sans text-xs font-normal text-slate-500">
                    {shape === 'lembaran' ? 'Per meter persegi' : 'Termasuk lipatan press'}
                  </div>
                </div>

                {shape !== 'lembaran' && (
                  <>
                    <div>
                      <div className="font-sans text-xs font-normal text-slate-500">
                        Tebar Lele (Normal / Bioflok)
                      </div>
                      <div className="mt-1 font-display text-sm font-semibold tabular-nums text-[#062A56]">
                        {calc.tebarLeleNormal.toLocaleString('id-ID')} –{' '}
                        {calc.tebarLeleBioflok.toLocaleString('id-ID')} ekor
                      </div>
                    </div>

                    <div>
                      <div className="font-sans text-xs font-normal text-slate-500">
                        Tebar Nila / Gurame
                      </div>
                      <div className="mt-1 font-display text-sm font-semibold tabular-nums text-[#062A56]">
                        ± {calc.tebarNila.toLocaleString('id-ID')} ekor
                      </div>
                    </div>
                  </>
                )}
              </div>

              <dl className="mt-4 space-y-2 font-sans text-sm">
                <div className="flex justify-between text-slate-700">
                  <dt className="font-normal">
                    Terpal {calc.material.shortName} ({calc.material.thickness})
                  </dt>
                  <dd className="font-display font-semibold tabular-nums text-[#062A56]">
                    {formatRupiah(calc.tarpCost)}
                  </dd>
                </div>
                {calc.talangCost > 0 && (
                  <div className="flex justify-between text-slate-700">
                    <dt className="font-normal">Karpet Talang Pelindung</dt>
                    <dd className="font-display font-semibold tabular-nums text-[#062A56]">
                      {formatRupiah(calc.talangCost)}
                    </dd>
                  </div>
                )}
                {calc.frameCost > 0 && (
                  <div className="flex justify-between text-slate-700">
                    <dt className="font-normal">
                      {shape === 'bulat' ? 'Rangka Besi Wiremesh' : 'Rangka Pipa Penguat'}
                    </dt>
                    <dd className="font-display font-semibold tabular-nums text-[#062A56]">
                      {formatRupiah(calc.frameCost)}
                    </dd>
                  </div>
                )}
                {calc.drainCost > 0 && (
                  <div className="flex justify-between text-slate-700">
                    <dt className="font-normal">Set Central Drain PVC</dt>
                    <dd className="font-display font-semibold tabular-nums text-[#062A56]">
                      {formatRupiah(calc.drainCost)}
                    </dd>
                  </div>
                )}
                <div className="flex items-baseline justify-between border-t border-sky-100 pt-3">
                  <dt className="font-display font-semibold text-[#062A56]">Total Harga</dt>
                  <dd className="font-display text-2xl font-bold tabular-nums text-[#094382]">
                    {formatRupiah(calc.totalPrice)}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="mt-6 flex flex-col gap-3">
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={handleAddConfigured}
                  className={`btn-water inline-flex min-h-11 items-center justify-center gap-2 rounded-full border px-4 py-3 font-display text-xs font-semibold cursor-pointer ${
                    addedFeedback
                      ? 'border-emerald-700 bg-emerald-700 text-white'
                      : 'border-[#094382] bg-white text-[#094382] hover:bg-[#EBF6FF]'
                  }`}
                >
                  {addedFeedback ? (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      <span>Masuk Keranjang</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                      <span>+ Keranjang</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    handleAddConfigured();
                    onOpenCart();
                  }}
                  className="btn-water inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#094382] via-[#0B5BB5] to-[#0284C7] px-4 py-3 font-display text-xs font-semibold text-white shadow-sm cursor-pointer"
                >
                  <span>Beli &amp; Buat Struk WA</span>
                </button>
              </div>

              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=${whatsappText}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-water inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-[#96C3F0] bg-white px-5 py-3 font-display text-sm font-semibold text-[#062A56] hover:border-[#0284C7] hover:bg-[#EBF6FF]"
              >
                <MessageCircle className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
                <span>Pesan / Tanya Ukuran via WhatsApp</span>
              </a>
            </div>
          </motion.div>
        </div>

        {/* Tabel Daftar Harga Lengkap (Klik baris otomatis masuk ke Kalkulator) */}
        <motion.div
          id="daftar-harga-fullset"
          initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="mt-16 border-t border-[#C6DFF7] pt-12"
        >
          <div className="max-w-2xl">
            <h3 className="water-heading-sharp text-xl font-bold tracking-tight sm:text-2xl">
              Daftar Harga Fullset Kolam Bulat (Tinggi 1,1m &amp; D1 t50)
            </h3>
            <p className="copy-water-hover mt-1.5 font-sans text-sm font-normal leading-relaxed text-slate-600">
              Klik salah satu ukuran di tabel untuk langsung memasukkan spesifikasi dan harga ke
              kalkulator di atas.
            </p>
          </div>

          <div className="mt-6 overflow-x-auto rounded-xl border border-[#B8D6F5]">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead className="bg-[#062A56] font-display text-xs font-semibold uppercase tracking-wide text-white">
                <tr>
                  <th className="px-4 py-3.5">Ukuran Kolam</th>
                  <th className="px-4 py-3.5">Dimensi</th>
                  <th className="px-4 py-3.5">Fullset Semikaret</th>
                  <th className="px-4 py-3.5">Fullset Orchid</th>
                  <th className="px-4 py-3.5">Terpal Saja (Semikaret)</th>
                  <th className="px-4 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white font-sans font-normal">
                {ROUND_FULLSET_PRESETS.map((preset) => {
                  const orchidEst = calculatePondEstimate({
                    shape: 'bulat',
                    bulatPackage: 'fullset',
                    diameter: preset.diameter,
                    height: preset.height,
                    materialId: 'orchid',
                    includeDrain: true,
                  });
                  const terpalSajaEst = calculatePondEstimate({
                    shape: 'bulat',
                    bulatPackage: 'terpal-saja',
                    diameter: preset.diameter,
                    height: preset.height,
                    materialId: 'semikaret',
                    includeDrain: false,
                  });
                  return (
                    <tr key={preset.code} className="hover:bg-[#EBF4FF]">
                      <td className="px-4 py-3.5 font-display font-semibold text-[#062A56]">
                        {preset.code}
                      </td>
                      <td className="px-4 py-3.5 tabular-nums text-slate-700">
                        Ø {preset.diameter}m × T {preset.height}m
                      </td>
                      <td className="px-4 py-3.5 font-display font-semibold tabular-nums text-[#094382]">
                        {formatRupiah(preset.semikaretFullsetPrice)}
                      </td>
                      <td className="px-4 py-3.5 font-display font-semibold tabular-nums text-[#0284C7]">
                        {formatRupiah(orchidEst.totalPrice)}
                      </td>
                      <td className="px-4 py-3.5 tabular-nums text-slate-700">
                        {formatRupiah(terpalSajaEst.totalPrice)}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setShape('bulat');
                            setBulatPackage('fullset');
                            setDiameter(preset.diameter);
                            setHeight(preset.height);
                            setMaterialId('semikaret');
                            setIncludeDrain(true);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="rounded-full border border-[#96C3F0] bg-[#F5FAFF] px-3 py-1 font-display text-xs font-semibold text-[#094382] hover:border-[#0284C7] hover:bg-[#E0F2FE] cursor-pointer"
                        >
                          Pakai di Kalkulator
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* Tabel Harga Bahan Per Meter */}
        <motion.div
          id="material"
          initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="mt-12 border-t border-[#C6DFF7] pt-10"
        >
          <div className="max-w-2xl">
            <h3 className="water-heading-sharp text-xl font-bold tracking-tight sm:text-2xl">
              Daftar Harga Bahan Terpal Per Meter Persegi (m²)
            </h3>
            <p className="copy-water-hover mt-1.5 font-sans text-sm font-normal leading-relaxed text-slate-600">
              Mulai dari Korea A5 ekonomis hingga Orchid paling premium. Klik bahan untuk memilih di
              kalkulator.
            </p>
          </div>

          <div className="mt-6 overflow-x-auto rounded-xl border border-[#B8D6F5]">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead className="bg-[#062A56] font-display text-xs font-semibold uppercase tracking-wide text-white">
                <tr>
                  <th className="px-4 py-3.5">Jenis Bahan</th>
                  <th className="px-4 py-3.5">Ketebalan</th>
                  <th className="px-4 py-3.5">Usia Pakai</th>
                  <th className="px-4 py-3.5">Harga / m²</th>
                  <th className="px-4 py-3.5">Rekomendasi Pemakaian</th>
                  <th className="px-4 py-3.5 text-right">Pilih</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white font-sans font-normal">
                {MATERIAL_SPECS.map((mat) => (
                  <tr key={mat.id} className="hover:bg-[#EBF4FF]">
                    <td className="px-4 py-3.5 font-display font-semibold text-[#062A56]">
                      {mat.name}
                    </td>
                    <td className="px-4 py-3.5 tabular-nums text-slate-700">{mat.thickness}</td>
                    <td className="px-4 py-3.5 tabular-nums text-slate-700">{mat.lifespan}</td>
                    <td className="px-4 py-3.5 font-display font-semibold tabular-nums text-[#094382]">
                      {formatRupiah(mat.pricePerSqm)}
                    </td>
                    <td className="px-4 py-3.5 text-slate-700">{mat.bestFor}</td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setMaterialId(mat.id);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="rounded-full border border-[#96C3F0] bg-[#F5FAFF] px-3 py-1 font-display text-xs font-semibold text-[#094382] hover:border-[#0284C7] hover:bg-[#E0F2FE] cursor-pointer"
                      >
                        Pilih Bahan
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
