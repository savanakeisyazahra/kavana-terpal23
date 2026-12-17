import { ArrowRight } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import { PageId } from '../types/navigation';

interface GalleryPageProps {
  onNavigate: (page: PageId) => void;
}

interface GalleryItem {
  id: string;
  title: string;
  location: string;
  specs: string;
  image: string;
  alt: string;
}

const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'g1',
    title: 'Kolam Bulat Biru Full Set Wiremesh',
    location: 'Polokarto, Sukoharjo',
    specs: 'Bahan Semikaret 27rb/m² · D1 t50 s/d D5 Tinggi 1,1m',
    image: '/src/assets/images/kolam_bulat_fullset_1796222956173.jpg',
    alt: 'Kolam terpal bulat biru full set rangka besi wiremesh dan karpet talang',
  },
  {
    id: 'g2',
    title: 'Kolam Bulat Tanpa Rangka + Karpet Talang',
    location: 'Siap Kirim Luar Kota',
    specs: 'Dinding Karpet Talang Tebal Bergelombang · Kokoh Tanpa Besi',
    image: '/src/assets/images/kolam_bulat_talang_1796224338592.jpg',
    alt: 'Kolam bulat hijau tanpa rangka dengan dinding karpet talang hitam bergelombang',
  },
  {
    id: 'g3',
    title: 'Kolam Terpal Kotak Oren Kemerahan – Biru (A12)',
    location: 'Mojolaban, Sukoharjo',
    specs: 'Bahan Korea A12 · Lipatan Sudut Press Rapi & Mata Ayam',
    image: '/src/assets/images/kotak_oren_biru_1796225802906.jpg',
    alt: 'Kolam terpal kotak warna oren kemerahan di bagian dalam dan biru di luar bahan A12',
  },
  {
    id: 'g4',
    title: 'Ragam Ukuran Kolam Bulat D1 t50 – D5',
    location: 'Sawit, Boyolali',
    specs: 'Diameter 1m, 1.5m, 2m, 2.5m, 3m, 4m hingga 5m Full Set',
    image: '/src/assets/images/ragam_ukuran_kolam_1796222958320.jpg',
    alt: 'Barisan kolam terpal bulat biru rangka wiremesh berbagai ukuran D1 hingga D5',
  },
  {
    id: 'g5',
    title: 'Kolam Bulat Orchid Biru Grade Tertinggi',
    location: 'Colomadu, Karanganyar',
    specs: 'Bahan Orchid Original 28rb/m² · Rangka Wiremesh M6',
    image: '/src/assets/images/product_kolam_bulat_orchid_1796187631801.jpg',
    alt: 'Unit kolam terpal bulat Orchid biru dengan rangka besi wiremesh di workshop',
  },
  {
    id: 'g6',
    title: 'Terpal Lembaran Hijau Tua Bahan Korea A20',
    location: 'Workshop Kavana Terpal',
    specs: 'A20 Hijau Tua (13,5rb/m²) · Lipat Tali & Ring Mata Ayam',
    image: '/assets/aistudio/lembaran_d61b900d.jpeg',
    alt: 'Terpal lembaran warna hijau tua bahan Korea A20 dengan tali tampar dan ring mata ayam',
  },
];

export function GalleryPage({ onNavigate }: GalleryPageProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="bg-water-surface py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <motion.p
              initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="inline-block font-editorial text-lg leading-snug tracking-[0.01em] text-[#0284C7] sm:text-xl text-water-interactive cursor-default"
            >
              Galeri Pemasangan · Solo Raya
            </motion.p>
            <motion.h1
              initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
              className="water-title-flow mt-1.5 text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl cursor-default"
            >
              Dokumentasi Kolam Terpal &amp; Proyek Mitra
            </motion.h1>
            <motion.p
              initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="copy-water-hover mt-2 font-sans text-base font-normal leading-relaxed text-slate-700"
            >
              Hasil produksi dan instalasi kolam bulat, kotak, serta terpal lembaran di berbagai
              lokasi budidaya.
            </motion.p>
          </div>

          <motion.button
            type="button"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            onClick={() => onNavigate('produk')}
            className="btn-water group inline-flex min-h-11 items-center gap-2 rounded-full bg-gradient-to-r from-[#094382] via-[#0B5BB5] to-[#0284C7] px-6 py-2.5 font-display text-sm font-semibold text-white shadow-sm whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Pesan Model Serupa</span>
            <ArrowRight
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </motion.button>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {GALLERY_ITEMS.map((item, idx) => (
            <motion.article
              key={item.id}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              whileHover={
                shouldReduceMotion
                  ? undefined
                  : {
                      y: -7,
                      scale: 1.01,
                      transition: { type: 'spring', stiffness: 360, damping: 24, delay: 0 },
                    }
              }
              transition={{
                duration: 0.42,
                delay: shouldReduceMotion ? 0 : (idx % 3) * 0.06,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="group overflow-hidden rounded-xl border border-[#BAE6FD] bg-white/95 shadow-sm shadow-[#094382]/5 transition-colors duration-200 hover:border-[#38BDF8] hover:shadow-[0_18px_34px_-12px_rgba(2,132,199,0.28)]"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-[#E8F2FC]">
                {!failedImages[item.id] ? (
                  <img
                    src={item.image}
                    alt={item.alt}
                    referrerPolicy="no-referrer"
                    onError={() => setFailedImages((prev) => ({ ...prev, [item.id]: true }))}
                    className="h-full w-full object-cover contrast-[1.06] saturate-[1.12] transition-transform duration-300 group-hover:scale-[1.04]"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center p-6 text-center font-display font-semibold text-[#062A56]">
                    {item.title}
                  </div>
                )}
              </div>
              <div className="p-5">
                <div className="font-sans text-xs font-medium uppercase tracking-wider text-[#0284C7]">
                  {item.location}
                </div>
                <h2 className="water-heading-sharp mt-1 text-base font-bold leading-snug tracking-tight">
                  {item.title}
                </h2>
                <p className="copy-water-hover mt-1 font-sans text-xs font-normal leading-relaxed text-slate-600">
                  {item.specs}
                </p>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
