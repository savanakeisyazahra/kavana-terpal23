import { Calculator, Check } from 'lucide-react';
import { useState } from 'react';
import { CalculatorPreset } from '../data/catalog';

interface ReferenceItem {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  materialSpec: string;
  priceTag: string;
  image: string;
  alt: string;
  preset: CalculatorPreset;
}

const REFERENCE_GALLERY: ReferenceItem[] = [
  {
    id: 'ref-talang-hijau',
    badge: 'Referensi Karpet Talang',
    title: 'Kolam Bulat Karpet Talang Tanpa Rangka',
    subtitle:
      'Kombinasi terpal press bulat dengan dinding karpet talang bergelombang agar berdiri tegak dan stabil tanpa rangka besi.',
    materialSpec: 'Semikaret + Karpet Talang',
    priceTag: 'Hemat Ongkir',
    image: '/src/assets/images/kolam_bulat_talang_1796224338592.jpg',
    alt: 'Kolam bulat dengan dinding karpet talang tebal tanpa rangka besi',
    preset: {
      shape: 'bulat',
      bulatPackage: 'tanpa-rangka',
      diameter: 1.5,
      height: 0.6,
      materialId: 'semikaret',
      includeDrain: false,
    },
  },
  {
    id: 'ref-talang-roll',
    badge: 'Paket Siap Pasang',
    title: 'Terpal Bulat + Gulungan Karpet Talang',
    subtitle:
      'Dikirim ringkas dalam bentuk gulungan rapi siap pasang di pekarangan rumah maupun lahan budidaya.',
    materialSpec: 'Gulungan Ringkas',
    priceTag: 'Siap Kirim Kargo',
    image: '/src/assets/images/terpal_bulat_talang_1796222955905.jpg',
    alt: 'Terpal kolam bulat beserta gulungan karpet talang',
    preset: {
      shape: 'bulat',
      bulatPackage: 'tanpa-rangka',
      diameter: 2,
      height: 1.1,
      materialId: 'semikaret',
      includeDrain: false,
    },
  },
  {
    id: 'ref-kotak-oren-biru',
    badge: 'Referensi A12 · Oren–Biru',
    title: 'Kolam Kotak Oren Kemerahan – Biru',
    subtitle:
      'Tampilan warna khas A12 yang cerah dan rapi dengan lipatan sudut terpal utuh tanpa jahitan tembus.',
    materialSpec: 'Korea A12',
    priceTag: 'Rp11.500 / m²',
    image: '/src/assets/images/kotak_oren_biru_1796225802906.jpg',
    alt: 'Kolam terpal kotak warna oren kemerahan di dalam dan biru di luar',
    preset: {
      shape: 'kotak',
      length: 2,
      width: 2,
      height: 0.5,
      materialId: 'a12',
    },
  },
  {
    id: 'ref-lembaran-hijau-a20',
    badge: 'Referensi A20 · Hijau Tua',
    title: 'Terpal Lembaran Hijau Tua A20',
    subtitle:
      'Pilihan warna hijau tua berbahan Korea A20 yang lebih tebal untuk ketahanan cuaca luar ruangan.',
    materialSpec: 'Korea A20',
    priceTag: 'Rp13.500 / m²',
    image: '/assets/aistudio/lembaran_d61b900d.jpeg',
    alt: 'Lipatan terpal lembaran warna hijau tua bahan A20',
    preset: {
      shape: 'lembaran',
      length: 4,
      width: 6,
      materialId: 'a20',
    },
  },
  {
    id: 'ref-bulat-oren-biru',
    badge: 'Referensi Bulat Saja · A12',
    title: 'Terpal Kolam Bulat Saja Oren – Biru',
    subtitle:
      'Terpal kolam bulat saja siap pakai dengan lubang mata ayam keliling untuk dipasang pada rangka Anda.',
    materialSpec: 'Korea A12',
    priceTag: 'Rp11.500 / m²',
    image: '/src/assets/images/kolam_bulat_oren_1796224340860.jpg',
    alt: 'Terpal kolam bulat saja warna oren kemerahan dan biru',
    preset: {
      shape: 'bulat',
      bulatPackage: 'terpal-saja',
      diameter: 2,
      height: 1.1,
      materialId: 'a12',
      includeDrain: false,
    },
  },
];

interface ShowcaseReelProps {
  onOpenInCalculator?: (preset: CalculatorPreset) => void;
}

export function ShowcaseReel({ onOpenInCalculator }: ShowcaseReelProps) {
  const [activeRefIndex, setActiveRefIndex] = useState(0);
  const activeRef = REFERENCE_GALLERY[activeRefIndex];

  return (
    <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
      {/* Kiri: Foto Referensi Besar Full-Bleed Tanpa Teks di Atas Foto */}
      <div className="overflow-hidden rounded-2xl border border-[#BAE6FD] bg-[#E8F2FC] shadow-sm lg:col-span-6">
        <div className="aspect-[4/3] h-full w-full overflow-hidden">
          <img
            src={activeRef.image}
            alt={activeRef.alt}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover contrast-[1.05] saturate-[1.08] transition-all duration-300"
          />
        </div>
      </div>

      {/* Kanan: Keterangan Detail Referensi & Pemilih Thumbnail */}
      <div className="flex flex-col justify-between rounded-2xl border border-[#BAE6FD] bg-white/95 p-6 shadow-sm sm:p-7 lg:col-span-6">
        <div>
          <span className="inline-block font-sans text-xs font-semibold uppercase tracking-wider text-[#0284C7]">
            {activeRef.badge}
          </span>
          <h3 className="mt-1.5 font-display text-xl font-bold tracking-tight text-[#062A56] sm:text-2xl">
            {activeRef.title}
          </h3>
          <p className="mt-2 font-sans text-sm leading-relaxed text-slate-600">
            {activeRef.subtitle}
          </p>

          <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl border border-[#CBE3FA] bg-[#F5FAFF] px-4 py-3 text-xs">
            <div>
              <div className="text-slate-500">Spesifikasi Bahan</div>
              <div className="mt-0.5 font-display font-semibold text-[#062A56]">
                {activeRef.materialSpec}
              </div>
            </div>
            <div>
              <div className="text-slate-500">Keterangan Tarif</div>
              <div className="mt-0.5 font-display font-semibold tabular-nums text-[#0284C7]">
                {activeRef.priceTag}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6">
          <div className="font-display text-xs font-semibold uppercase tracking-wide text-[#062A56]">
            Pilih Foto Referensi ({activeRefIndex + 1} / {REFERENCE_GALLERY.length})
          </div>
          <div className="mt-2.5 grid grid-cols-5 gap-2.5">
            {REFERENCE_GALLERY.map((item, idx) => {
              const active = idx === activeRefIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveRefIndex(idx)}
                  aria-label={`Lihat referensi ${item.title}`}
                  className={`relative aspect-square overflow-hidden rounded-xl border-2 transition-all cursor-pointer ${
                    active
                      ? 'border-[#0284C7] ring-2 ring-[#38BDF8]/50 scale-[1.03]'
                      : 'border-[#CBD5E1] opacity-75 hover:opacity-100 hover:border-[#0284C7]'
                  }`}
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                  {active && (
                    <span className="absolute right-1 top-1 inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#0284C7] text-white shadow-xs">
                      <Check className="h-2.5 w-2.5" aria-hidden="true" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {onOpenInCalculator && (
            <button
              type="button"
              onClick={() => onOpenInCalculator(activeRef.preset)}
              className="btn-water mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#094382] to-[#0284C7] px-5 py-2.5 font-display text-xs sm:text-sm font-semibold text-white cursor-pointer"
            >
              <Calculator className="h-4 w-4" aria-hidden="true" />
              <span>Hitung Harga Model Referensi Ini</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
