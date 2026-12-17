import { ArrowRight } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import { PageId } from '../types/navigation';

interface HeroSectionProps {
  onNavigate: (page: PageId) => void;
}

export function HeroSection({ onNavigate }: HeroSectionProps) {
  const [imgError, setImgError] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  return (
    <section className="relative min-h-[540px] overflow-hidden bg-gradient-to-br from-[#B5DEFF] via-[#D6EEFF] to-[#EEF8FF] lg:min-h-[600px]">
      {!imgError && (
        <div className="pointer-events-none absolute inset-0">
          <img
            src="/src/assets/images/hero_kolam_outdoor_biru_1796188822116.jpg"
            alt="Kolam terpal bulat biru rangka wiremesh Kavana Terpal di halaman rumput hijau"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover object-[75%_65%] brightness-[0.99] contrast-[1.09] saturate-[1.22] lg:object-right-bottom"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#C0E1FF] from-24% via-[#D8EEFF]/92 via-46% to-transparent to-75%"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#BCE0FF]/95 via-[#D8EEFF]/60 to-transparent"
          />
          <div aria-hidden="true" className="absolute inset-0 bg-[#D2EAFF]/65 lg:hidden" />
        </div>
      )}

      {/* Sentuhan cahaya air mengalir halus */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-16 h-80 w-80 rounded-full bg-radial from-[#38BDF8]/30 via-[#7DD3FC]/12 to-transparent blur-2xl animate-water-caustic"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/3 bottom-12 h-64 w-96 rounded-full bg-radial from-[#0EA5E9]/20 via-[#BAE6FD]/10 to-transparent blur-3xl animate-water-caustic"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 pb-32 pt-28 sm:px-6 sm:pb-36 sm:pt-32 lg:px-8 lg:pb-40 lg:pt-36">
        <div className="max-w-xl">
          <motion.h1
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
            className="water-title-flow font-extrabold tracking-[-0.03em] leading-[1.04] cursor-default select-none"
            style={{
              fontSize: 'clamp(2.85rem, 5.2vw, 4.35rem)',
              textWrap: 'balance',
            }}
          >
            Kavana Terpal
          </motion.h1>

          <motion.p
            initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, delay: 0.09, ease: [0.22, 1, 0.36, 1] }}
            className="mt-2.5 inline-block font-editorial text-[1.65rem] leading-[1.2] tracking-[0.01em] text-[#093A73] sm:text-[2.1rem] text-water-interactive cursor-default"
          >
            Kualitas Terbaik untuk Kolam Anda
          </motion.p>

          <motion.p
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, delay: 0.17, ease: [0.22, 1, 0.36, 1] }}
            className="copy-water-hover mt-3.5 max-w-md font-sans text-base font-normal leading-relaxed text-[#0E3663] sm:text-[1.0625rem]"
          >
            Dengan bahan pilihan dan pengerjaan rapi, kolam lebih kuat dan awet.
          </motion.p>

          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8"
          >
            <button
              type="button"
              onClick={() => onNavigate('produk')}
              className="btn-water group inline-flex min-h-12 items-center gap-2.5 rounded-full bg-gradient-to-r from-[#094382] via-[#0B5BB5] to-[#0284C7] px-7 py-3 font-display text-sm font-semibold tracking-[0.01em] text-white shadow-md shadow-[#094382]/30 hover:shadow-lg hover:shadow-[#0284C7]/35 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#094382] focus-visible:ring-offset-2"
            >
              <span>Lihat Produk</span>
              <ArrowRight
                className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </button>
          </motion.div>
        </div>
      </div>

      {/* Ombak air mengalir berlapis di bagian bawah hero */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 overflow-hidden leading-none h-20 sm:h-28 lg:h-32">
        <svg
          viewBox="0 0 2880 130"
          preserveAspectRatio="none"
          className="animate-wave-slow absolute bottom-0 left-0 h-full w-[200%]"
          aria-hidden="true"
        >
          <path
            d="M0,62 C360,12 1080,112 1440,62 C1800,12 2520,112 2880,62 L2880,130 L0,130 Z"
            fill="#0EA5E9"
            fillOpacity="0.28"
          />
        </svg>

        <svg
          viewBox="0 0 2880 130"
          preserveAspectRatio="none"
          className="animate-wave-medium absolute bottom-0 left-0 h-full w-[200%]"
          aria-hidden="true"
        >
          <path
            d="M0,80 C360,122 1080,38 1440,80 C1800,122 2520,38 2880,80 L2880,130 L0,130 Z"
            fill="#38BDF8"
            fillOpacity="0.42"
          />
        </svg>

        <svg
          viewBox="0 0 2880 130"
          preserveAspectRatio="none"
          className="animate-wave-fast absolute bottom-0 left-0 h-full w-[200%]"
          aria-hidden="true"
        >
          <path
            d="M0,96 C360,64 1080,126 1440,96 C1800,64 2520,126 2880,96 L2880,130 L0,130 Z"
            fill="#93D5FF"
            fillOpacity="0.65"
          />
        </svg>

        <svg
          viewBox="0 0 1440 130"
          preserveAspectRatio="none"
          className="relative z-10 block h-full w-full"
          aria-hidden="true"
        >
          <path
            d="M0,112 C260,128 480,84 740,94 C980,104 1180,128 1440,114 L1440,130 L0,130 Z"
            fill="#FFFFFF"
          />
        </svg>
      </div>
    </section>
  );
}
