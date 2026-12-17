import {
  Calculator,
  Check,
  MessageCircle,
  Minus,
  Plus,
  QrCode,
  ShieldCheck,
  ShoppingCart,
  Truck,
  X,
  Zap,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  CalculatorPreset,
  KelengkapanOption,
  Product,
  ProductVariant,
  WHATSAPP_NUMBER,
  formatRupiah,
  getKelengkapanOptionsForProduct,
} from '../data/catalog';
import { PondShapeVisual } from './PondShapeVisual';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (
    product: Product,
    variant: ProductVariant,
    quantity: number,
    kelengkapan?: KelengkapanOption
  ) => void;
  onBuyNow?: (
    product: Product,
    variant: ProductVariant,
    quantity: number,
    kelengkapan?: KelengkapanOption
  ) => void;
  onOpenInCalculator?: (preset: CalculatorPreset) => void;
}

export function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
  onBuyNow,
  onOpenInCalculator,
}: ProductDetailModalProps) {
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [selectedKelengkapanId, setSelectedKelengkapanId] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [imgError, setImgError] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedVariantId(product.variants[0]?.id ?? '');
      const opts = getKelengkapanOptionsForProduct(product);
      const defaultOpt =
        opts.find((o) => o.id === 'pembuangan-keni-l') ?? opts[0];
      setSelectedKelengkapanId(defaultOpt?.id ?? '');
      setQuantity(1);
      setImgError(false);
      setAddedFeedback(false);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const selectedVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];

  const kelengkapanOptions = getKelengkapanOptionsForProduct(product);
  const selectedKelengkapan =
    kelengkapanOptions.find((k) => k.id === selectedKelengkapanId) ??
    kelengkapanOptions[0];

  const unitPrice = selectedVariant.price + (selectedKelengkapan?.extraPrice ?? 0);
  const totalPrice = unitPrice * quantity;

  const basePreset =
    selectedVariant.calculatorPreset ?? product.defaultCalculatorPreset;
  const activePreset: CalculatorPreset = {
    ...basePreset,
    includeDrain:
      selectedKelengkapan?.id !== 'tanpa-pembuangan' &&
      product.category !== 'Terpal Lembaran',
  };

  const handleAddToCart = () => {
    onAddToCart(product, selectedVariant, quantity, selectedKelengkapan);
    setAddedFeedback(true);
    window.setTimeout(() => {
      setAddedFeedback(false);
    }, 1600);
  };

  const handleBuyNow = () => {
    if (onBuyNow) {
      onBuyNow(product, selectedVariant, quantity, selectedKelengkapan);
    } else {
      onAddToCart(product, selectedVariant, quantity, selectedKelengkapan);
    }
    onClose();
  };

  const waOrderMessage =
    `Halo Kavana Terpal, saya ingin memesan:\n` +
    `• Produk      : ${product.name}\n` +
    `• Ukuran/Bahan: ${selectedVariant.label}\n` +
    `• Kelengkapan : ${selectedKelengkapan?.label ?? 'Standar'}\n` +
    `• Jumlah      : ${quantity} pcs\n` +
    `• Total Harga : ${formatRupiah(totalPrice)}\n\n` +
    `Mohon info ongkir dan konfirmasi ketersediaan. Terima kasih!`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#052347]/65 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-[#B8D6F5] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup detail produk"
          className="absolute right-4 top-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#A8CEF5] bg-white text-[#062A56] hover:bg-[#DCEEFF] cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="flex flex-col justify-between gap-3 bg-[#E8F2FC] p-4 lg:col-span-5">
            <div className="aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#BAE6FD] bg-white">
              {product.image && !imgError ? (
                <img
                  src={product.image}
                  alt={product.imageAlt}
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover contrast-[1.06] saturate-[1.12]"
                />
              ) : (
                <div className="flex h-full min-h-[220px] items-center justify-center p-6 text-center">
                  <span className="font-display text-lg font-semibold text-[#062A56]">
                    {product.name}
                  </span>
                </div>
              )}
            </div>

            <div className="overflow-hidden rounded-xl border border-[#BAE6FD] bg-[#EFF7FF]">
              <PondShapeVisual
                shape={activePreset.shape}
                bulatPackage={activePreset.bulatPackage}
                diameter={activePreset.diameter}
                length={activePreset.length}
                width={activePreset.width}
                height={activePreset.height}
                materialId={activePreset.materialId}
                includeFrame={activePreset.includeFrame}
                includeDrain={activePreset.includeDrain}
              />
            </div>
          </div>

          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
            <div>
              <div className="flex items-center gap-2 font-sans text-xs text-slate-600">
                <span className="font-medium uppercase tracking-wider text-[#094382]">
                  {product.category}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-normal">{product.material}</span>
              </div>

              <h2
                id="pdp-title"
                className="mt-2 pr-10 font-display text-2xl font-semibold tracking-tight text-[#062A56]"
              >
                {product.name}
              </h2>

              <div className="mt-3 flex flex-wrap items-baseline gap-3">
                <span className="font-display text-2xl font-bold tabular-nums text-[#062A56]">
                  {formatRupiah(unitPrice)}
                </span>
                <span className="font-sans text-xs font-medium text-[#094382]">
                  Status: {selectedVariant.stockStatus}
                </span>
              </div>

              <p className="mt-3.5 font-sans text-sm font-normal leading-relaxed text-slate-700">
                {product.description}
              </p>

              {/* Pilihan Ukuran / Variasi */}
              <div className="mt-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="block font-display text-xs font-semibold uppercase tracking-wide text-[#062A56]">
                    Pilih Ukuran / Variasi ({product.variants.length} opsi)
                  </label>
                  {onOpenInCalculator && (
                    <button
                      type="button"
                      onClick={() => onOpenInCalculator(activePreset)}
                      className="inline-flex items-center gap-1.5 font-display text-xs font-semibold text-[#0284C7] hover:text-[#094382] cursor-pointer"
                    >
                      <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Atur di Kalkulator Otomatis</span>
                    </button>
                  )}
                </div>
                <div className="mt-2 flex max-h-48 flex-col gap-2 overflow-y-auto pr-1">
                  {product.variants.map((variant) => {
                    const active = variant.id === selectedVariant.id;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => setSelectedVariantId(variant.id)}
                        className={`flex items-center justify-between gap-4 rounded-xl border px-4 py-2.5 text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-[#094382] bg-[#DCEEFF] text-[#062A56]'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-[#96C3F0]'
                        }`}
                      >
                        <div>
                          <div className="font-display text-sm font-semibold">{variant.label}</div>
                          <div className="mt-0.5 font-sans text-xs font-normal text-slate-600">
                            {variant.dimensions}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-display text-sm font-semibold tabular-nums text-[#062A56]">
                            {formatRupiah(variant.price)}
                          </span>
                          {active && <Check className="h-4 w-4 text-[#094382]" aria-hidden="true" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Pilih Kelengkapan (Sesuai Referensi Profesional E-Commerce) */}
              <div className="mt-5 border-t border-slate-200 pt-4">
                <label className="block font-display text-xs font-semibold uppercase tracking-wide text-[#062A56]">
                  Pilih Kelengkapan
                </label>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {kelengkapanOptions.map((opt) => {
                    const active = opt.id === selectedKelengkapan?.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSelectedKelengkapanId(opt.id)}
                        className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-display text-xs font-semibold tracking-wide transition-colors cursor-pointer ${
                          active
                            ? 'border-[#094382] bg-gradient-to-r from-[#094382] to-[#0284C7] text-white shadow-xs'
                            : 'border-[#B8D6F5] bg-white text-[#062A56] hover:border-[#0284C7] hover:bg-[#F0F9FF]'
                        }`}
                      >
                        <span>{opt.label}</span>
                        {opt.extraPrice > 0 && (
                          <span
                            className={`tabular-nums text-[11px] font-medium ${
                              active ? 'text-sky-100' : 'text-[#0284C7]'
                            }`}
                          >
                            +{formatRupiah(opt.extraPrice).replace('Rp', '').trim()}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Spesifikasi Produk */}
              <dl className="mt-5 grid grid-cols-1 gap-2.5 border-t border-slate-200 pt-4 sm:grid-cols-2">
                {product.specs.map((spec) => (
                  <div key={spec.label}>
                    <dt className="font-sans text-xs font-normal text-slate-500">{spec.label}</dt>
                    <dd className="font-sans text-sm font-medium text-[#062A56]">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Jumlah, Tombol Aksi & Keterangan Jaminan Layanan */}
            <div className="mt-6 space-y-4 border-t border-slate-200 pt-5">
              {/* Baris Jumlah */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="font-display text-sm font-semibold text-[#062A56]">
                    Jumlah
                  </span>
                  <div className="inline-flex items-center rounded-xl border border-[#A8CEF5] bg-[#F8FBFF]">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      aria-label="Kurangi jumlah"
                      className="inline-flex h-10 w-10 items-center justify-center text-[#062A56] hover:bg-[#DCEEFF] rounded-l-xl cursor-pointer"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-11 border-x border-[#CBE3FA] bg-white py-2 text-center font-display text-sm font-bold tabular-nums text-[#062A56]">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => q + 1)}
                      aria-label="Tambah jumlah"
                      className="inline-flex h-10 w-10 items-center justify-center text-[#062A56] hover:bg-[#DCEEFF] rounded-r-xl cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                  <span className="font-sans text-sm text-slate-500">pcs</span>
                </div>

                <div className="text-right">
                  <span className="block font-sans text-[11px] text-slate-500">Subtotal</span>
                  <span className="font-display text-base font-bold tabular-nums text-[#094382]">
                    {formatRupiah(totalPrice)}
                  </span>
                </div>
              </div>

              {/* 2 Tombol Utama: Beli Sekarang & Tambah ke Keranjang */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="btn-water inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#094382] via-[#0B5BB5] to-[#0284C7] px-5 py-2.5 font-display text-sm font-semibold text-white shadow-sm cursor-pointer"
                >
                  <Zap className="h-4 w-4" aria-hidden="true" />
                  <span>Beli Sekarang</span>
                </button>

                <button
                  type="button"
                  onClick={handleAddToCart}
                  className={`btn-water inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-5 py-2.5 font-display text-sm font-semibold text-white shadow-sm cursor-pointer ${
                    addedFeedback
                      ? 'bg-emerald-700 hover:bg-emerald-800'
                      : 'bg-[#062A56] hover:bg-[#094382]'
                  }`}
                >
                  {addedFeedback ? (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      <span>Masuk ke Keranjang</span>
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="h-4 w-4" aria-hidden="true" />
                      <span>Tambah ke Keranjang</span>
                    </>
                  )}
                </button>
              </div>

              {/* Tombol Penuh: Beli via WhatsApp */}
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waOrderMessage)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-water inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border-2 border-[#0284C7] bg-white px-5 py-2 font-display text-sm font-semibold text-[#094382] hover:bg-[#EFF7FF] transition-colors cursor-pointer"
              >
                <MessageCircle className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
                <span>Beli via WhatsApp</span>
              </a>

              {/* Keterangan Jaminan Layanan & Pembayaran Profesional */}
              <div className="rounded-xl border border-[#CBE3FA] bg-[#F6FAFF] p-3.5">
                <ul className="space-y-2 font-sans text-xs font-medium text-[#062A56]">
                  <li className="flex items-center gap-2.5">
                    <ShieldCheck
                      className="h-4 w-4 shrink-0 text-[#0284C7]"
                      aria-hidden="true"
                    />
                    <span>Garansi Press Anti Bocor</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <QrCode
                      className="h-4 w-4 shrink-0 text-[#0284C7]"
                      aria-hidden="true"
                    />
                    <span>Bayar QRIS / Transfer Bank</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Truck
                      className="h-4 w-4 shrink-0 text-[#0284C7]"
                      aria-hidden="true"
                    />
                    <span>Subsidi Ongkir Otomatis di Checkout</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
