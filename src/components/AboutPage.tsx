import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Pause,
  Play,
  Quote,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';
import { TESTIMONIALS, WHATSAPP_NUMBER } from '../data/catalog';
import { PageId } from '../types/navigation';

interface AboutPageProps {
  onNavigate: (page: PageId) => void;
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  const [imgError, setImgError] = useState(false);
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [autoRotate, setAutoRotate] = useState(true);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!autoRotate || shouldReduceMotion) return;
    const timer = window.setInterval(() => {
      setActiveTestimonial((prev) => (prev + 1) % TESTIMONIALS.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [autoRotate, shouldReduceMotion]);

  const handlePrevTestimonial = () => {
    setActiveTestimonial((prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);
  };

  const handleNextTestimonial = () => {
    setActiveTestimonial((prev) => (prev + 1) % TESTIMONIALS.length);
  };

  return (
    <section className="bg-water-surface py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <motion.p
            initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="inline-block font-editorial text-lg leading-snug tracking-[0.01em] text-[#0284C7] sm:text-xl text-water-interactive cursor-default"
          >
            Tentang Kami · Kavana Terpal
          </motion.p>
          <motion.h1
            initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: 'easeOut' }}
            className="water-title-flow mt-1.5 text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl cursor-default"
          >
            Produsen Kolam Terpal Terpercaya di Sukoharjo &amp; Solo Raya
          </motion.h1>
          <motion.p
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.16, ease: 'easeOut' }}
            className="copy-water-hover mt-3 font-sans text-base font-normal leading-relaxed text-slate-700"
          >
            Kami mengolah bahan Orchid semi-karet dan terpal Korea A12 hingga A20 langsung di
            workshop Desa Blimbing, Kecamatan Polokarto, Kabupaten Sukoharjo menggunakan mesin
            press pemanas frekuensi tinggi.
          </motion.p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch lg:gap-12">
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.18, ease: 'easeOut' }}
            className="lg:col-span-6"
          >
            <div className="h-full min-h-[280px] overflow-hidden rounded-2xl border border-[#BAE6FD] bg-white shadow-sm transition-all duration-300 hover:border-[#38BDF8] hover:shadow-[0_18px_36px_-14px_rgba(2,132,199,0.28)]">
              {!imgError ? (
                <img
                  src="/src/assets/images/gallery_panen_budidaya_solo_1796187632759.jpg"
                  alt="Instalasi kolam bioflok beratap paranet dan polikarbonat hasil produksi Kavana Terpal Solo"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover contrast-[1.06] saturate-[1.12] transition-transform duration-500 hover:scale-[1.03]"
                />
              ) : (
                <div className="flex h-full min-h-[300px] items-center justify-center p-8 text-center font-display font-bold text-[#062A56]">
                  Workshop Kavana Terpal Solo
                </div>
              )}
            </div>
          </motion.div>

          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.24, ease: 'easeOut' }}
            className="flex flex-col justify-between rounded-2xl border border-[#BAE6FD] bg-white/95 p-6 shadow-sm sm:p-8 lg:col-span-6"
          >
            <div>
              <h2 className="water-heading-sharp text-xl font-bold tracking-tight sm:text-2xl cursor-default">
                Standar Pengerjaan Workshop Solo
              </h2>
              <p className="copy-water-hover mt-3 font-sans text-sm font-normal leading-relaxed text-slate-700 sm:text-base">
                Setiap kolam dipotong presisi mengikuti dimensi rangka, dilengkapi tali tampar
                penguat di tepi atas, ring mata ayam kuningan anti karat, serta sambungan press
                ganda yang tahan terhadap tekanan air penuh maupun paparan sinar matahari.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-4 border-t border-sky-100 pt-6 sm:grid-cols-3">
                {[
                  {
                    num: '01. Pilih Ukuran',
                    desc: 'Tentukan model bulat, kotak, atau kirim ukuran lahan custom Anda.',
                  },
                  {
                    num: '02. Press & Cek',
                    desc: 'Pengerjaan rapi 1–2 hari kerja dengan uji lipat sudut dan ring mata ayam.',
                  },
                  {
                    num: '03. COD / Kargo',
                    desc: 'Bayar di tempat area Solo Raya atau kirim ekspedisi kargo hemat ke luar kota.',
                  },
                ].map((step) => (
                  <div
                    key={step.num}
                    className="group rounded-xl border border-transparent p-2.5 -m-2.5 transition-all duration-200 hover:border-[#BAE6FD] hover:bg-[#F3FAFF]"
                  >
                    <div className="font-display text-sm font-semibold tabular-nums text-[#094382] transition-colors group-hover:text-[#0284C7]">
                      {step.num}
                    </div>
                    <p className="mt-1 font-sans text-xs font-normal leading-relaxed text-slate-600 group-hover:text-slate-700">
                      {step.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('produk')}
                className="btn-water group inline-flex min-h-11 items-center gap-2 rounded-full bg-gradient-to-r from-[#094382] via-[#0B5BB5] to-[#0284C7] px-6 py-2.5 font-display text-sm font-semibold text-white shadow-sm cursor-pointer"
              >
                <span>Lihat Katalog Produk</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </button>

              <button
                type="button"
                onClick={() => {
                  onNavigate('beranda');
                  window.setTimeout(() => {
                    document.getElementById('video-profil')?.scrollIntoView({ behavior: 'smooth' });
                  }, 180);
                }}
                className="btn-water inline-flex min-h-11 items-center gap-2 rounded-full border border-[#0284C7] bg-[#F0F9FF] px-5 py-2.5 font-display text-sm font-semibold text-[#094382] hover:bg-[#E0F2FE] cursor-pointer"
              >
                <Play className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
                <span>Tonton Video Profil 3D</span>
              </button>

              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                  'Halo Kavana Terpal, saya ingin berkonsultasi mengenai pembuatan kolam terpal.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-water inline-flex min-h-11 items-center gap-2 rounded-full border border-[#96C3F0] bg-white px-5 py-2.5 font-display text-sm font-semibold text-[#062A56] hover:border-[#0284C7] hover:bg-[#EBF6FF]"
              >
                <MessageCircle className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
                <span>Chat Workshop</span>
              </a>
            </div>
          </motion.div>
        </div>

        {/* Pengalaman Pembudidaya dengan Efek Kartu Memutar & Bergeser 3D */}
        <div className="mt-14 border-t border-[#C6DFF7] pt-12">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="inline-block font-editorial text-lg leading-snug tracking-[0.01em] text-[#0284C7] text-water-interactive cursor-default">
                Cerita Mitra Budidaya
              </p>
              <h2 className="water-title-flow mt-1 text-2xl font-extrabold tracking-[-0.02em] sm:text-3xl cursor-default">
                Pengalaman Pembudidaya Mitra Solo Raya
              </h2>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              <button
                type="button"
                onClick={handlePrevTestimonial}
                aria-label="Geser pengalaman sebelumnya"
                className="btn-water inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#96C3F0] bg-white text-[#094382] hover:border-[#0284C7] hover:bg-[#EBF6FF] cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setAutoRotate((r) => !r)}
                aria-label={autoRotate ? 'Jeda putaran pengalaman' : 'Putar otomatis pengalaman'}
                className="btn-water inline-flex h-9 items-center gap-1.5 rounded-full border border-[#96C3F0] bg-white px-3.5 font-display text-xs font-semibold text-[#094382] hover:border-[#0284C7] hover:bg-[#EBF6FF] cursor-pointer"
              >
                {autoRotate ? (
                  <>
                    <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Berputar</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Putar</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleNextTestimonial}
                aria-label="Geser pengalaman berikutnya"
                className="btn-water inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#96C3F0] bg-white text-[#094382] hover:border-[#0284C7] hover:bg-[#EBF6FF] cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-3 [perspective:1200px]">
            {TESTIMONIALS.map((item, idx) => {
              const offset =
                (idx - activeTestimonial + TESTIMONIALS.length) % TESTIMONIALS.length;
              const isSpotlight = offset === 0;
              const rotateAngle = offset === 1 ? -6 : offset === 2 ? 6 : 0;
              const shiftX = offset === 1 ? 4 : offset === 2 ? -4 : 0;

              return (
                <motion.blockquote
                  key={item.id}
                  onClick={() => setActiveTestimonial(idx)}
                  initial={
                    shouldReduceMotion
                      ? false
                      : { opacity: 0, y: 24, rotateY: -10 }
                  }
                  whileInView={
                    shouldReduceMotion
                      ? undefined
                      : {
                          opacity: isSpotlight ? 1 : 0.9,
                          y: isSpotlight ? -8 : 2,
                          x: shiftX,
                          scale: isSpotlight ? 1.03 : 0.97,
                          rotateY: rotateAngle,
                        }
                  }
                  animate={
                    shouldReduceMotion
                      ? undefined
                      : {
                          opacity: isSpotlight ? 1 : 0.9,
                          y: isSpotlight ? -8 : 2,
                          x: shiftX,
                          scale: isSpotlight ? 1.03 : 0.97,
                          rotateY: rotateAngle,
                        }
                  }
                  viewport={{ once: true, amount: 0.2 }}
                  whileHover={
                    shouldReduceMotion
                      ? undefined
                      : {
                          y: -12,
                          rotateY: idx === 0 ? -5 : idx === 2 ? 5 : 0,
                          rotateX: 3,
                          scale: 1.04,
                          transition: {
                            type: 'spring',
                            stiffness: 340,
                            damping: 22,
                            delay: 0,
                          },
                        }
                  }
                  whileTap={
                    shouldReduceMotion
                      ? undefined
                      : {
                          scale: 0.98,
                          rotateY: 0,
                          transition: { type: 'spring', stiffness: 420, damping: 24, delay: 0 },
                        }
                  }
                  transition={{
                    type: 'spring',
                    stiffness: 220,
                    damping: 22,
                  }}
                  className={`group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border p-6 transition-colors duration-300 [transform-style:preserve-3d] ${
                    isSpotlight
                      ? 'border-[#0284C7] bg-gradient-to-br from-white via-[#F3FAFF] to-[#E3F3FF] shadow-[0_20px_38px_-14px_rgba(2,132,199,0.34)] ring-1 ring-[#38BDF8]/45'
                      : 'border-[#BAE6FD] bg-white/95 shadow-sm hover:border-[#0284C7]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#094382] via-[#0EA5E9] to-[#38BDF8] transition-opacity duration-300 ${
                      isSpotlight ? 'opacity-100' : 'opacity-40 group-hover:opacity-100'
                    }`}
                  />

                  <div>
                    <div className="mb-3 flex items-center justify-between">
                      <span
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-transform duration-300 group-hover:rotate-12 ${
                          isSpotlight
                            ? 'bg-gradient-to-br from-[#094382] to-[#0284C7] text-white'
                            : 'bg-[#E6F2FE] text-[#094382]'
                        }`}
                      >
                        <Quote className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="font-display text-[11px] font-semibold uppercase tracking-wider text-[#0284C7]">
                        Mitra 0{idx + 1}
                      </span>
                    </div>

                    <p className="font-sans text-sm font-normal leading-relaxed text-slate-700 transition-colors group-hover:text-[#062A56]">
                      &ldquo;{item.statement}&rdquo;
                    </p>
                  </div>

                  <footer className="mt-5 border-t border-sky-100 pt-4">
                    <div className="font-display text-sm font-bold text-[#062A56] transition-colors group-hover:text-[#0284C7]">
                      {item.name}
                    </div>
                    <div className="mt-0.5 font-sans text-xs font-normal text-slate-600">
                      {item.role} <span aria-hidden="true">·</span> {item.location}
                    </div>
                  </footer>
                </motion.blockquote>
              );
            })}
          </div>

          <div className="mt-6 flex justify-center gap-2">
            {TESTIMONIALS.map((item, idx) => {
              const active = idx === activeTestimonial;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTestimonial(idx)}
                  aria-label={`Pilih pengalaman ${item.name}`}
                  className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                    active ? 'w-8 bg-[#0284C7]' : 'w-2.5 bg-[#BAE6FD] hover:bg-[#38BDF8]'
                  }`}
                />
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
