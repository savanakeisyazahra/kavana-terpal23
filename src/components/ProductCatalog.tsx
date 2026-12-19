import {
  Calculator,
  Check,
  Plus,
  QrCode,
  Search,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useMemo, useState } from 'react';
import {
  CalculatorPreset,
  CategoryFilter,
  PRODUCTS,
  Product,
  ProductVariant,
  formatRupiah,
} from '../data/catalog';
import { PageId } from '../types/navigation';
import { HomeBrandVideo } from './HomeBrandVideo';
import { ProductVisualMatrix } from './ProductVisualMatrix';
import { ShowcaseReel } from './ShowcaseReel';

interface ProductCatalogProps {
  cartCount: number;
  selectedCategory: CategoryFilter;
  searchQuery: string;
  onCategoryChange: (cat: CategoryFilter) => void;
  onSearchChange: (q: string) => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product, variant: ProductVariant) => void;
  onOpenCart: () => void;
  onNavigate: (page: PageId) => void;
  onOpenInCalculator?: (preset: CalculatorPreset) => void;
}

const CATEGORIES: CategoryFilter[] = [
  'Semua',
  'Kolam Bulat',
  'Kolam Kotak',
  'Terpal Lembaran',
];

export function ProductCatalog({
  cartCount,
  selectedCategory,
  searchQuery,
  onCategoryChange,
  onSearchChange,
  onSelectProduct,
  onQuickAdd,
  onOpenCart,
  onNavigate,
  onOpenInCalculator,
}: ProductCatalogProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);
  const shouldReduceMotion = useReducedMotion();

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PRODUCTS.filter((product) => {
      const matchesCategory =
        selectedCategory === 'Semua' || product.category === selectedCategory;
      const matchesQuery =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.material.toLowerCase().includes(q) ||
        product.summary.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [selectedCategory, searchQuery]);

  const handleQuickAddClick = (product: Product) => {
    const defaultVariant = product.variants[0];
    onQuickAdd(product, defaultVariant);
    setRecentlyAddedId(product.id);
    window.setTimeout(() => {
      setRecentlyAddedId((curr) => (curr === product.id ? null : curr));
    }, 1500);
  };

  return (
    <section className="bg-water-surface py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <motion.p
              initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="inline-block font-editorial text-lg leading-snug tracking-[0.01em] text-[#0284C7] sm:text-xl text-water-interactive cursor-default"
            >
              Katalog Produk · Kavana Terpal
            </motion.p>
            <motion.h1
              initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
              className="water-title-flow mt-1.5 text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl cursor-default"
            >
              Produk &amp; Katalog Kolam Terpal
            </motion.h1>
            <motion.p
              initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="copy-water-hover mt-2 font-sans text-base font-normal leading-relaxed text-slate-700"
            >
              Pilih tipe kolam, ukuran, atau bahan terpal. Klik produk untuk melihat variasi dimensi
              atau gunakan kalkulator untuk ukuran custom.
            </motion.p>
          </div>

          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-wrap items-center gap-3"
          >
            <div className="relative w-full sm:w-60">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#094382]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Cari ukuran, Orchid, A15..."
                aria-label="Cari produk kolam terpal"
                className="min-h-11 w-full rounded-full border border-[#A8CEF5] bg-white pl-9 pr-4 font-sans text-sm font-normal text-[#062A56] placeholder:text-slate-400 focus:border-[#094382] focus:outline-none focus:ring-2 focus:ring-[#094382]/20"
              />
            </div>

            <button
              type="button"
              onClick={() => onNavigate('kalkulator')}
              className="btn-water inline-flex min-h-11 items-center gap-2 rounded-full border border-[#96C3F0] bg-white px-4 py-2 font-display text-sm font-semibold text-[#062A56] hover:border-[#0284C7] hover:bg-[#EBF6FF] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Calculator className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
              <span>Kalkulator Custom</span>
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

        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          role="tablist"
          aria-label="Filter kategori produk"
          className="mt-6 flex flex-wrap items-center gap-2 border-b border-[#BAE6FD] pb-4"
        >
          {CATEGORIES.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onCategoryChange(category)}
                className={`btn-water min-h-10 rounded-full px-4 py-2 font-display text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#094382] ${
                  isActive
                    ? 'bg-gradient-to-r from-[#094382] to-[#0284C7] text-white shadow-xs'
                    : 'bg-white border border-[#B0D2F5] text-[#062A56] hover:border-[#0284C7] hover:bg-[#E6F4FF]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </motion.div>

        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-xl border border-[#CBE3FA] bg-white/85 px-4 py-2.5 font-sans text-xs font-medium text-[#062A56]">
          <span className="inline-flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#0284C7] shrink-0" aria-hidden="true" />
            <span>Garansi Press Anti Bocor</span>
          </span>
          <span className="inline-flex items-center gap-2">
            <QrCode className="h-4 w-4 text-[#0284C7] shrink-0" aria-hidden="true" />
            <span>Bayar QRIS / Transfer Bank</span>
          </span>
          <span className="inline-flex items-center gap-2">
            <Truck className="h-4 w-4 text-[#0284C7] shrink-0" aria-hidden="true" />
            <span>Subsidi Ongkir Otomatis di Checkout</span>
          </span>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="mt-10 rounded-xl border border-[#B8D6F5] bg-white p-10 text-center">
            <p className="water-heading-sharp text-lg font-bold">
              Produk tidak ditemukan
            </p>
            <p className="copy-water-hover mt-1 font-sans text-sm font-normal text-slate-600">
              Coba ubah kata kunci pencarian atau pilih kategori Semua.
            </p>
            <button
              type="button"
              onClick={() => {
                onCategoryChange('Semua');
                onSearchChange('');
              }}
              className="mt-4 inline-flex min-h-10 items-center rounded-full bg-[#094382] px-5 py-2 font-display text-sm font-semibold text-white hover:bg-[#06305E] cursor-pointer"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {filteredProducts.map((product, idx) => {
              const minPrice = Math.min(...product.variants.map((v) => v.price));
              const isAdded = recentlyAddedId === product.id;

              return (
                <motion.article
                  key={product.id}
                  initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  whileHover={
                    shouldReduceMotion
                      ? undefined
                      : {
                          y: -6,
                          transition: { type: 'spring', stiffness: 360, damping: 24, delay: 0 },
                        }
                  }
                  transition={{
                    duration: 0.42,
                    delay: shouldReduceMotion ? 0 : (idx % 3) * 0.06,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="group flex flex-col overflow-hidden rounded-xl border border-[#BAE6FD] bg-white/95 shadow-sm shadow-[#094382]/5 transition-colors duration-200 hover:border-[#38BDF8] hover:shadow-[0_18px_34px_-12px_rgba(2,132,199,0.28)]"
                >
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    className="relative aspect-[4/3] w-full overflow-hidden bg-[#E8F2FC] text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#094382]"
                  >
                    {product.image && !failedImages[product.id] ? (
                      <img
                        src={product.image}
                        alt={product.imageAlt}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [product.id]: true }))
                        }
                        className="photo-calibrated h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center bg-[#E8F2FC] p-6 text-center">
                        <span className="font-display text-base font-semibold text-[#062A56]">
                          {product.name}
                        </span>
                        <span className="mt-1 font-sans text-xs font-normal text-slate-600">
                          {product.material}
                        </span>
                      </div>
                    )}
                  </button>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <div className="flex items-center justify-between gap-2 font-sans text-xs text-slate-600">
                        <span className="font-medium uppercase tracking-wider text-[#0284C7]">
                          {product.category}
                        </span>
                        <span className="font-normal">{product.variants.length} variasi</span>
                      </div>

                      <h2 className="mt-1.5 text-base font-bold leading-snug tracking-tight">
                        <button
                          type="button"
                          onClick={() => onSelectProduct(product)}
                          className="water-heading-sharp text-left active:scale-[0.98] cursor-pointer"
                        >
                          {product.name}
                        </button>
                      </h2>

                      <p className="copy-water-hover mt-1.5 font-sans text-sm font-normal leading-relaxed text-slate-700">
                        {product.summary}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between gap-3 border-t border-sky-100 pt-4">
                      <div>
                        <span className="block font-sans text-xs font-normal text-slate-500">
                          Mulai dari
                        </span>
                        <span className="font-display text-base font-semibold tabular-nums text-[#062A56] transition-colors group-hover:text-[#0284C7]">
                          {formatRupiah(minPrice)}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {onOpenInCalculator && (
                          <button
                            type="button"
                            onClick={() => onOpenInCalculator(product.defaultCalculatorPreset)}
                            title="Hitung ukuran & bahan di kalkulator"
                            aria-label={`Hitung ${product.name} di kalkulator`}
                            className="btn-water inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#96C3F0] bg-[#F5FAFF] text-[#0284C7] hover:border-[#0284C7] hover:bg-[#E0F2FE] shrink-0 cursor-pointer"
                          >
                            <Calculator className="h-4 w-4" aria-hidden="true" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onSelectProduct(product)}
                          className="btn-water min-h-10 rounded-full border border-[#96C3F0] bg-white px-3.5 py-2 font-display text-xs font-semibold text-[#062A56] hover:border-[#0284C7] hover:bg-[#EBF6FF] whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Detail
                        </button>
                        <button
                          type="button"
                          onClick={() => handleQuickAddClick(product)}
                          aria-label={`Tambah ${product.name} ke keranjang`}
                          className={`btn-water inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 py-2 font-display text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer ${
                            isAdded
                              ? 'bg-emerald-700 hover:bg-emerald-800'
                              : 'bg-gradient-to-r from-[#094382] to-[#0284C7]'
                          }`}
                        >
                          {isAdded ? (
                            <>
                              <Check className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Masuk</span>
                            </>
                          ) : (
                            <>
                              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Keranjang</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}

        <ProductVisualMatrix
          selectedCategory={selectedCategory}
          onSelectProduct={onSelectProduct}
          onOpenInCalculator={onOpenInCalculator}
        />

        <HomeBrandVideo variant="produk" onNavigate={onNavigate} />

        <motion.div
          initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
          className="mt-14 border-t border-[#BAE6FD] pt-12"
        >
          <div className="max-w-2xl">
            <p className="inline-block font-editorial text-lg leading-snug tracking-[0.01em] text-[#0284C7] sm:text-xl text-water-interactive cursor-default">
              Referensi Warna &amp; Model Asli
            </p>
            <h2 className="water-title-flow mt-1 text-2xl font-extrabold tracking-[-0.02em] sm:text-3xl cursor-default">
              Kolam Bulat Karpet Talang &amp; Varian Bahan
            </h2>
            <p className="copy-water-hover mt-1.5 font-sans text-sm font-normal leading-relaxed text-slate-700 sm:text-base">
              Lihat detail foto kolam bulat karpet talang tanpa rangka besi serta referensi warna
              asli bahan A12 oren-biru dan A20 hijau tua.
            </p>
          </div>

          <ShowcaseReel onOpenInCalculator={onOpenInCalculator} />
        </motion.div>
      </div>
    </section>
  );
}
