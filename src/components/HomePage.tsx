import {
  ArrowRight,
  BookOpen,
  Calculator,
  Compass,
  Image,
  MessageCircle,
  ShoppingBag,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';
import { PRODUCTS, Product, formatRupiah } from '../data/catalog';
import { PageId } from '../types/navigation';
import { HeroSection } from './HeroSection';
import { HomeBrandVideo } from './HomeBrandVideo';

interface HomePageProps {
  onNavigate: (page: PageId) => void;
  onSelectProduct: (product: Product) => void;
}

export function HomePage({ onNavigate, onSelectProduct }: HomePageProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const shouldReduceMotion = useReducedMotion();
  const featuredProducts = PRODUCTS.slice(0, 3);

  const menuShortcuts: {
    id: PageId;
    title: string;
    description: string;
    cta: string;
    icon: typeof ShoppingBag;
  }[] = [
    {
      id: 'produk',
      title: 'Produk & Katalog',
      description: 'Kolam bulat, kolam kotak, terpal lembaran, dan rangka wiremesh M6.',
      cta: 'Buka Produk',
      icon: ShoppingBag,
    },
    {
      id: 'kalkulator',
      title: 'Kalkulator Ukuran',
      description: 'Hitung volume air, kepadatan tebar benih, dan estimasi harga custom.',
      cta: 'Hitung Biaya',
      icon: Calculator,
    },
    {
      id: 'tentang',
      title: 'Tentang Kami',
      description: 'Profil workshop Polokarto Sukoharjo, standar press pemanas, dan testimoni mitra.',
      cta: 'Lihat Profil',
      icon: Compass,
    },
    {
      id: 'galeri',
      title: 'Galeri Proyek',
      description: 'Dokumentasi pemasangan kolam bioflok dan budidaya di Solo Raya.',
      cta: 'Buka Galeri',
      icon: Image,
    },
  ];

  return (
    <div>
      <HeroSection onNavigate={onNavigate} />

      {/* Ringkasan & Akses Semua Menu */}
      <section className="relative bg-gradient-to-b from-white via-[#F7FBFF] to-white py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"
          >
            <div>
              <p className="inline-block font-editorial text-lg leading-snug tracking-[0.01em] text-[#0284C7] sm:text-xl text-water-interactive cursor-default">
                Menu Kavana Terpal
              </p>
              <h2 className="water-title-flow mt-1 text-2xl font-extrabold tracking-[-0.02em] sm:text-3xl cursor-default">
                Pilih Layanan Sesuai Kebutuhan Anda
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => onNavigate('artikel')}
                className="nav-water-link inline-flex items-center gap-1.5 font-display text-sm font-semibold text-[#0284C7] cursor-pointer py-1"
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                <span>Artikel &amp; Panduan Budidaya</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('kontak')}
                className="nav-water-link inline-flex items-center gap-1.5 font-display text-sm font-semibold text-[#094382] cursor-pointer py-1"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Alamat, Kontak &amp; Media Sosial</span>
              </button>
            </div>
          </motion.div>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {menuShortcuts.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div key={item.id} className="relative [perspective:1000px]">
                  {/* Lapisan rak / bayangan dasar di belakang buku */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 translate-x-1.5 translate-y-1.5 rounded-xl border border-[#BAE6FD] bg-gradient-to-br from-[#E0F2FE] to-[#EFF8FF]"
                  />

                  <motion.button
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    initial={
                      shouldReduceMotion
                        ? false
                        : { opacity: 0, y: 18, rotateX: 6 }
                    }
                    whileInView={
                      shouldReduceMotion
                        ? undefined
                        : { opacity: 1, y: 0, rotateX: 0 }
                    }
                    viewport={{ once: true, amount: 0.2 }}
                    whileHover={
                      shouldReduceMotion
                        ? undefined
                        : {
                            y: -9,
                            x: -3,
                            rotateY: -6,
                            rotateX: 2,
                            scale: 1.015,
                            transition: {
                              type: 'spring',
                              stiffness: 360,
                              damping: 22,
                              delay: 0,
                            },
                          }
                    }
                    whileTap={
                      shouldReduceMotion
                        ? undefined
                        : {
                            y: -2,
                            x: 0,
                            scale: 0.985,
                            transition: {
                              type: 'spring',
                              stiffness: 420,
                              damping: 24,
                              delay: 0,
                            },
                          }
                    }
                    transition={{
                      type: 'spring',
                      stiffness: 300,
                      damping: 22,
                      delay: shouldReduceMotion ? 0 : idx * 0.06,
                    }}
                    className="group relative flex h-full w-full flex-col justify-between overflow-hidden rounded-xl border border-[#B8D6F5] border-l-4 border-l-[#0284C7] bg-gradient-to-br from-[#F4FAFF] to-[#E9F4FF] p-5 text-left shadow-[0_6px_16px_-6px_rgba(9,67,130,0.16)] transition-colors duration-200 hover:border-[#0284C7] hover:from-white hover:to-[#F0F9FF] hover:shadow-[10px_18px_30px_-10px_rgba(2,132,199,0.28)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#094382] focus-visible:ring-offset-2 [transform-style:preserve-3d]"
                  >
                    {/* Aksen garis punggung buku halus */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-0 w-1.5 bg-gradient-to-r from-[#0284C7]/15 to-transparent opacity-70 transition-opacity group-hover:opacity-100"
                    />

                    <div>
                      <div className="flex items-start justify-between">
                        <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-[#094382] to-[#0284C7] text-white shadow-xs transition-transform duration-200 group-hover:-rotate-3 group-hover:scale-105">
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </div>
                        <span className="font-display text-[11px] font-semibold tabular-nums text-[#0284C7]/70 transition-colors group-hover:text-[#094382]">
                          0{idx + 1}
                        </span>
                      </div>
                      <h3 className="water-heading-sharp mt-4 text-base font-bold tracking-tight transition-transform duration-200 group-hover:translate-x-0.5">
                        {item.title}
                      </h3>
                      <p className="copy-water-hover mt-1.5 font-sans text-sm font-normal leading-relaxed text-slate-600">
                        {item.description}
                      </p>
                    </div>

                    <div className="mt-5 inline-flex items-center gap-1.5 font-display text-xs font-semibold uppercase tracking-wide text-[#094382] transition-colors group-hover:text-[#0284C7]">
                      <span>{item.cta}</span>
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </div>
                  </motion.button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Video Estetik Beranda Kavana Terpal */}
      <HomeBrandVideo onNavigate={onNavigate} />

      {/* Produk Unggulan Preview dengan latar air mengalir */}
      <section className="relative overflow-hidden border-t border-[#BAE6FD] bg-water-surface py-14 sm:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-10 h-72 w-72 rounded-full bg-radial from-[#38BDF8]/20 to-transparent blur-3xl animate-water-caustic"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
          >
            <div>
              <h2 className="water-title-flow text-2xl font-extrabold tracking-[-0.02em] sm:text-3xl cursor-default">
                Produk Unggulan Kavana Terpal
              </h2>
              <p className="copy-water-hover mt-1.5 font-sans text-sm font-normal leading-relaxed text-slate-700 sm:text-base">
                Pilihan terlaris peternak ikan air tawar di Solo Raya dan luar kota.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('produk')}
              className="btn-water group inline-flex min-h-10 items-center gap-2 rounded-full bg-gradient-to-r from-[#094382] via-[#0B5BB5] to-[#0284C7] px-5 py-2 font-display text-xs font-semibold uppercase tracking-wide text-white shadow-sm shadow-[#094382]/25 hover:shadow-md hover:shadow-[#0284C7]/30 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Lihat Semua Produk</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </button>
          </motion.div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {featuredProducts.map((product, idx) => {
              const minPrice = Math.min(...product.variants.map((v) => v.price));
              return (
                <motion.button
                  key={product.id}
                  type="button"
                  onClick={() => onSelectProduct(product)}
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
                  whileTap={
                    shouldReduceMotion
                      ? undefined
                      : {
                          scale: 0.985,
                          transition: { type: 'spring', stiffness: 420, damping: 24, delay: 0 },
                        }
                  }
                  transition={{
                    duration: 0.42,
                    delay: shouldReduceMotion ? 0 : idx * 0.08,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="group flex flex-col overflow-hidden rounded-xl border border-[#BAE6FD] bg-white/95 text-left shadow-sm shadow-[#094382]/5 backdrop-blur-xs transition-colors duration-200 hover:border-[#38BDF8] hover:shadow-[0_18px_36px_-12px_rgba(2,132,199,0.28)] cursor-pointer"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#E8F2FC]">
                    {product.image && !failedImages[product.id] ? (
                      <img
                        src={product.image}
                        alt={product.imageAlt}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [product.id]: true }))
                        }
                        className="h-full w-full object-cover contrast-[1.06] saturate-[1.12] transition-transform duration-300 group-hover:scale-[1.04]"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center p-6 text-center font-display font-semibold text-[#062A56]">
                        {product.name}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="font-sans text-xs font-medium uppercase tracking-wider text-[#0284C7]">
                        {product.category}
                      </div>
                      <h3 className="water-heading-sharp mt-1 text-base font-bold leading-snug tracking-tight">
                        {product.name}
                      </h3>
                      <p className="copy-water-hover mt-1.5 font-sans text-sm font-normal leading-relaxed text-slate-600">
                        {product.summary}
                      </p>
                    </div>
                    <div className="mt-4 border-t border-sky-100 pt-3 flex items-baseline justify-between">
                      <span className="font-sans text-xs font-normal text-slate-500">Mulai dari</span>
                      <span className="font-display text-base font-semibold tabular-nums text-[#062A56] transition-colors duration-200 group-hover:text-[#0284C7]">
                        {formatRupiah(minPrice)}
                      </span>
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Ringkasan Keunggulan Bengkel Solo */}
      <section className="border-t border-[#BAE6FD] bg-gradient-to-b from-white to-[#F2F8FF] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {[
              {
                stat: '5+ Tahun',
                desc: 'Ketahanan terpal Orchid semi-karet outdoor',
              },
              {
                stat: '100% Press',
                desc: 'Sambungan pemanas ganda tanpa rembesan',
              },
              {
                stat: '1 – 6 m',
                desc: 'Ukuran standar & custom sesuai lahan',
              },
              {
                stat: 'COD Solo',
                desc: 'Antar & pasang langsung area Solo Raya',
              },
            ].map((item, idx) => (
              <motion.div
                key={item.stat}
                initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                whileHover={
                  shouldReduceMotion
                    ? undefined
                    : {
                        y: -5,
                        scale: 1.02,
                        transition: { type: 'spring', stiffness: 360, damping: 24, delay: 0 },
                      }
                }
                transition={{
                  duration: 0.4,
                  delay: shouldReduceMotion ? 0 : idx * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="group rounded-xl border border-[#BAE6FD] bg-gradient-to-br from-[#F0F9FF] via-[#E4F2FE] to-[#D6ECFF] p-5 transition-colors duration-200 hover:border-[#38BDF8] hover:shadow-[0_12px_26px_-10px_rgba(2,132,199,0.28)] cursor-default"
              >
                <div className="water-heading-sharp font-title text-2xl font-extrabold tracking-tight tabular-nums">
                  {item.stat}
                </div>
                <div className="copy-water-hover mt-1 font-sans text-xs sm:text-[13px] font-normal leading-relaxed text-[#062A56]">
                  {item.desc}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
