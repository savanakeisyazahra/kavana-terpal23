import {
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  QrCode,
  ReceiptText,
  ShieldCheck,
  Trash2,
  Truck,
  User,
  X,
} from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import {
  CartItem,
  WHATSAPP_DISPLAY,
  WHATSAPP_NUMBER,
  WORKSHOP_ADDRESS,
  formatRupiah,
} from '../data/catalog';
import {
  appendAdminOrders,
  createAdminOrdersFromReceipt,
} from '../utils/adminOrderStore';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (cartItemId: string, delta: number) => void;
  onRemoveItem: (cartItemId: string) => void;
  onClearCart: () => void;
  onOpenAdmin?: () => void;
}

interface ReceiptItemSnapshot {
  name: string;
  variantLabel: string;
  quantity: number;
  unitPrice: number;
  customNote?: string;
}

interface OrderConfirmation {
  receiptNumber: string;
  orderDateLabel: string;
  orderTimeLabel: string;
  cashierLabel: string;
  deliveryDate: string;
  deliveryTimeSlot: string;
  shippingService: string;
  paymentMethod: string;
  dpAmount: number;
  remainingBalance: number;
  colorPreference: string;
  customerName: string;
  businessName: string;
  phone: string;
  secondaryPhone: string;
  address: string;
  districtCity: string;
  postalCode: string;
  landmark: string;
  notes: string;
  items: ReceiptItemSnapshot[];
  totalUnits: number;
  subtotal: number;
  shippingNote: string;
  estimatedPrepNote: string;
  summaryText: string;
}

function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getCurrentTimeInput(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

function formatReadableDate(isoDate: string): string {
  if (!isoDate) return '-';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const dt = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  return dt.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function formatShortDate(isoDate: string): string {
  if (!isoDate) return '-';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const dt = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  return dt.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

const DELIVERY_TIME_SLOTS = [
  'Pagi (08.00 – 11.00 WIB)',
  'Siang (11.00 – 14.00 WIB)',
  'Sore (14.00 – 17.00 WIB)',
  'Kirim Kargo Secepatnya',
] as const;

const SHIPPING_SERVICES = [
  'COD & Pasang di Lokasi (Solo Raya)',
  'COD Antar ke Alamat (Solo Raya)',
  'Ambil Langsung di Workshop Polokarto',
  'Ekspedisi Kargo Luar Kota',
] as const;

const PAYMENT_METHODS = [
  'Bayar di Tempat (COD)',
  'QRIS / Transfer Bank (Lunas)',
  'DP 50% + Pelunasan COD',
] as const;

const COLOR_PREFERENCES = [
  'Biru / Biru-Silver (Standar)',
  'Oren Kemerahan – Biru (A12)',
  'Hijau Tua (A20 / Talang)',
  'Sesuai Bahan / Pilihan Terbaik Toko',
] as const;

export function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onOpenAdmin,
}: CartDrawerProps) {
  const [orderDate, setOrderDate] = useState<string>(getTodayIsoDate);
  const [orderTime, setOrderTime] = useState<string>(getCurrentTimeInput);
  const [customerName, setCustomerName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [phone, setPhone] = useState('');
  const [secondaryPhone, setSecondaryPhone] = useState('');
  const [address, setAddress] = useState('');
  const [districtCity, setDistrictCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [landmark, setLandmark] = useState('');
  const [deliveryDate, setDeliveryDate] = useState<string>(getTodayIsoDate);
  const [deliveryTimeSlot, setDeliveryTimeSlot] = useState<string>(DELIVERY_TIME_SLOTS[0]);
  const [shippingService, setShippingService] = useState<string>(SHIPPING_SERVICES[0]);
  const [colorPreference, setColorPreference] = useState<string>(COLOR_PREFERENCES[0]);
  const [paymentMethod, setPaymentMethod] = useState<string>(PAYMENT_METHODS[0]);
  const [notes, setNotes] = useState('');
  const [confirmation, setConfirmation] = useState<OrderConfirmation | null>(null);
  const [formError, setFormError] = useState('');
  const [copiedReceipt, setCopiedReceipt] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const totalUnits = items.reduce((sum, item) => sum + item.quantity, 0);
  const isFreeSoloCod = subtotal >= 1000000;
  const hasAutoSubsidy = subtotal >= 500000 && !isFreeSoloCod;
  const isDpPayment = paymentMethod === 'DP 50% + Pelunasan COD';
  const dpAmount = isDpPayment ? Math.round(subtotal * 0.5) : 0;
  const remainingBalance = isDpPayment ? subtotal - dpAmount : 0;

  const handleCheckoutSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!orderDate || !orderTime) {
      setFormError('Mohon lengkapi tanggal dan jam pemesanan.');
      return;
    }
    if (!customerName.trim() || !phone.trim() || !address.trim() || !districtCity.trim()) {
      setFormError(
        'Mohon lengkapi nama pembeli, nomor WhatsApp aktif, alamat jalan/desa, dan kecamatan/kabupaten.'
      );
      return;
    }
    if (!deliveryDate) {
      setFormError('Mohon pilih tanggal kirim atau pengambilan.');
      return;
    }
    setFormError('');

    const cleanDateDigits = orderDate.replace(/-/g, '');
    const randomCode = Math.floor(1000 + Math.random() * 9000);
    const receiptNumber = `KT-${cleanDateDigits}-${randomCode}`;
    const orderDateLabel = formatReadableDate(orderDate);
    const orderTimeLabel = `${orderTime} WIB`;
    const readableDeliveryDate = formatReadableDate(deliveryDate);
    const cashierLabel = 'Kasir Online · Kavana Terpal Polokarto';

    const shippingNote =
      shippingService === 'Ambil Langsung di Workshop Polokarto'
        ? 'Ambil di Workshop (Ongkir Rp 0)'
        : isFreeSoloCod && shippingService.includes('Solo Raya')
          ? 'Gratis Ongkir COD Solo Raya (Subsidi Penuh)'
          : isFreeSoloCod
            ? 'Subsidi Ongkir Otomatis Rp 35.000 (Min. Rp1jt)'
            : hasAutoSubsidy
              ? 'Subsidi Ongkir Otomatis Rp 20.000 (Min. Rp500rb)'
              : 'Ongkir / Jadwal dikonfirmasi Admin CS';

    const estimatedPrepNote =
      totalUnits >= 4
        ? 'Estimasi produksi & QC press: 1 – 2 hari kerja'
        : 'Siap kirim / pengerjaan cepat 1 hari kerja';

    const itemSnapshots: ReceiptItemSnapshot[] = items.map((item) => ({
      name: item.name,
      variantLabel: item.variantLabel,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      customNote: item.customNote,
    }));

    const itemLines = itemSnapshots
      .map(
        (item, idx) =>
          `${idx + 1}. *${item.name}*\n` +
          `   Variasi : ${item.variantLabel}\n` +
          (item.customNote ? `   Spek    : ${item.customNote}\n` : '') +
          `   Harga   : ${item.quantity} unit × ${formatRupiah(item.unitPrice)} = *${formatRupiah(
            item.unitPrice * item.quantity
          )}*`
      )
      .join('\n\n');

    const fullAddressParts = [
      address.trim(),
      districtCity.trim(),
      postalCode.trim() ? `Kode Pos ${postalCode.trim()}` : '',
    ].filter(Boolean);
    const fullAddressLine = fullAddressParts.join(', ');

    const paymentDetailBlock = isDpPayment
      ? `Pembayaran   : ${paymentMethod}\n` +
        `DP 50% Awal  : ${formatRupiah(dpAmount)}\n` +
        `Sisa COD     : ${formatRupiah(remainingBalance)}`
      : `Pembayaran   : ${paymentMethod}`;

    const summaryText =
      `*NOTA / STRUK PEMBELIAN RESMI*\n` +
      `*KAVANA TERPAL SUKOHARJO*\n` +
      `================================\n` +
      `No. Nota     : #${receiptNumber}\n` +
      `Tgl Pemesanan: ${orderDateLabel}\n` +
      `Jam Pemesanan: ${orderTimeLabel}\n` +
      `Kasir / Toko : ${cashierLabel}\n` +
      `--------------------------------\n` +
      `*IDENTITAS & ALAMAT PEMBELI*\n` +
      `Nama Pembeli : ${customerName.trim()}\n` +
      (businessName.trim() ? `Usaha / Farm : ${businessName.trim()}\n` : '') +
      `No. WhatsApp : ${phone.trim()}\n` +
      (secondaryPhone.trim() ? `HP Cadangan  : ${secondaryPhone.trim()}\n` : '') +
      `Alamat Kirim : ${fullAddressLine}\n` +
      (landmark.trim() ? `Patokan      : ${landmark.trim()}\n` : '') +
      `--------------------------------\n` +
      `*RINCIAN BARANG DIBELI (${totalUnits} Unit)*\n` +
      `${itemLines}\n` +
      `--------------------------------\n` +
      `*PENGIRIMAN & PEMBAYARAN*\n` +
      `Total Item   : ${itemSnapshots.length} jenis (${totalUnits} unit)\n` +
      `Subtotal     : ${formatRupiah(subtotal)}\n` +
      `Layanan      : ${shippingService}\n` +
      `Ket. Ongkir  : ${shippingNote}\n` +
      `Tgl Kirim    : ${readableDeliveryDate}\n` +
      `Jam Kirim    : ${deliveryTimeSlot}\n` +
      `Warna Pilihan: ${colorPreference}\n` +
      `${paymentDetailBlock}\n` +
      `*TOTAL TAGIHAN: ${formatRupiah(subtotal)}*\n` +
      (notes.trim() ? `Catatan Toko : ${notes.trim()}\n` : '') +
      `================================\n` +
      `Workshop: ${WORKSHOP_ADDRESS}\n` +
      `CS / WA : ${WHATSAPP_DISPLAY}\n` +
      `Garansi sambungan press workshop resmi. Mohon diproses & konfirmasi pesanan kami. Terima kasih!`;

    setConfirmation({
      receiptNumber,
      orderDateLabel,
      orderTimeLabel,
      cashierLabel,
      deliveryDate: readableDeliveryDate,
      deliveryTimeSlot,
      shippingService,
      paymentMethod,
      dpAmount,
      remainingBalance,
      colorPreference,
      customerName: customerName.trim(),
      businessName: businessName.trim(),
      phone: phone.trim(),
      secondaryPhone: secondaryPhone.trim(),
      address: address.trim(),
      districtCity: districtCity.trim(),
      postalCode: postalCode.trim(),
      landmark: landmark.trim(),
      notes: notes.trim(),
      items: itemSnapshots,
      totalUnits,
      subtotal,
      shippingNote,
      estimatedPrepNote,
      summaryText,
    });

    const orderRecords = createAdminOrdersFromReceipt({
      receiptNumber,
      orderDateIso: orderDate,
      customerName: customerName.trim(),
      phone: phone.trim(),
      address: address.trim(),
      districtCity: districtCity.trim(),
      paymentMethod,
      dpAmount,
      shippingService,
      notes: notes.trim(),
      items: itemSnapshots,
    });
    appendAdminOrders(orderRecords);
    window.dispatchEvent(new Event('kavana-orders-updated'));

    onClearCart();
  };

  const handleCopyReceipt = async () => {
    if (!confirmation) return;
    try {
      await navigator.clipboard.writeText(confirmation.summaryText);
      setCopiedReceipt(true);
      window.setTimeout(() => setCopiedReceipt(false), 1800);
    } catch {
      // Clipboard API fallback ignored if blocked
    }
  };

  const handleDownloadReceipt = () => {
    if (!confirmation) return;
    const plainText = confirmation.summaryText.replace(/\*/g, '');
    const blob = new Blob([plainText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Struk-${confirmation.receiptNumber}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const resetAndClose = () => {
    setConfirmation(null);
    setCopiedReceipt(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#052347]/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Keranjang Belanja dan Struk Pembelian"
      onClick={resetAndClose}
    >
      <div
        className="flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Drawer */}
        <div className="flex items-center justify-between border-b border-[#A8CEF5] bg-gradient-to-r from-[#062A56] via-[#094382] to-[#0284C7] px-6 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <ReceiptText className="h-5 w-5 text-[#7DD3FC] shrink-0" aria-hidden="true" />
            <div>
              <h2 className="font-display text-lg font-bold tracking-tight">
                {confirmation ? 'Struk Pembelian Resmi Toko' : 'Formulir Pesanan & Struk Toko'}
              </h2>
              {!confirmation ? (
                <p className="font-sans text-xs font-normal text-sky-100 tabular-nums">
                  {items.length} jenis ({totalUnits} unit) · Tanggal Pesan:{' '}
                  {formatShortDate(orderDate)} · Gratis ongkir COD Solo Raya min. Rp1jt
                </p>
              ) : (
                <p className="font-sans text-xs font-normal text-sky-100 tabular-nums">
                  No. Nota #{confirmation.receiptNumber} · {confirmation.orderDateLabel} (
                  {confirmation.orderTimeLabel})
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Tutup keranjang"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/30 text-white hover:bg-white/15 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {confirmation ? (
            <div className="space-y-5">
              <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-4">
                <div className="flex items-center gap-2.5 text-emerald-900">
                  <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span className="font-display text-sm font-bold">
                    Struk Pembelian Lengkap Siap Dikirim ke WhatsApp
                  </span>
                </div>
                <p className="mt-1.5 font-sans text-xs font-normal leading-relaxed text-emerald-900">
                  Nota resmi seperti pembelian di toko sudah tersusun lengkap dan otomatis tercatat
                  di <strong className="font-semibold">Rekap Admin (.xlsx)</strong>. Klik kirim agar
                  data masuk ke WhatsApp Kavana Terpal ({WHATSAPP_DISPLAY}).
                </p>
                {onOpenAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmation(null);
                      onOpenAdmin();
                    }}
                    className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-white px-3 py-1 font-display text-[11px] font-semibold text-emerald-900 hover:bg-emerald-100 cursor-pointer"
                  >
                    <span>Lihat di Rekap Admin &amp; Excel</span>
                  </button>
                )}
              </div>

              {/* Tampilan Struk Toko Fisik / Digital Lengkap */}
              <div className="rounded-2xl border border-[#96C3F0] bg-[#F8FBFF] p-5 shadow-inner">
                {/* Kepala Nota Toko */}
                <div className="border-b border-dashed border-[#96C3F0] pb-4 text-center">
                  <div className="font-title text-base font-extrabold tracking-tight text-[#062A56]">
                    NOTA / STRUK PEMBELIAN · KAVANA TERPAL
                  </div>
                  <div className="mt-1 font-sans text-[11px] leading-snug text-slate-600">
                    {WORKSHOP_ADDRESS}
                  </div>
                  <div className="mt-0.5 font-sans text-[11px] font-medium tabular-nums text-[#094382]">
                    WhatsApp &amp; CS Resmi: {WHATSAPP_DISPLAY}
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-mono text-xs font-semibold tabular-nums text-[#062A56]">
                    <span>#{confirmation.receiptNumber}</span>
                    <span aria-hidden="true">·</span>
                    <span>{confirmation.cashierLabel}</span>
                  </div>
                </div>

                {/* Waktu Transaksi & Jadwal */}
                <dl className="mt-4 grid grid-cols-1 gap-x-4 gap-y-1.5 border-b border-dashed border-[#96C3F0] pb-4 font-sans text-xs sm:grid-cols-2">
                  <div>
                    <dt className="text-slate-500">Tanggal Pemesanan</dt>
                    <dd className="font-semibold text-[#062A56]">{confirmation.orderDateLabel}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Jam Pemesanan</dt>
                    <dd className="font-semibold tabular-nums text-[#062A56]">
                      {confirmation.orderTimeLabel}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Tanggal Kirim / Ambil</dt>
                    <dd className="font-semibold text-[#094382]">{confirmation.deliveryDate}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Jam Pengiriman</dt>
                    <dd className="font-medium text-[#094382]">{confirmation.deliveryTimeSlot}</dd>
                  </div>
                </dl>

                {/* Identitas Pembeli & Alamat Lengkap */}
                <dl className="mt-4 space-y-1.5 border-b border-dashed border-[#96C3F0] pb-4 font-sans text-xs">
                  <div className="font-display text-[11px] font-bold uppercase tracking-wider text-[#0284C7]">
                    Identitas &amp; Tujuan Pengiriman
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-slate-500">Nama Pembeli</dt>
                    <dd className="text-right font-semibold text-[#062A56]">
                      {confirmation.customerName}
                    </dd>
                  </div>
                  {confirmation.businessName && (
                    <div className="flex justify-between gap-3">
                      <dt className="text-slate-500">Usaha / Farm</dt>
                      <dd className="text-right font-medium text-[#062A56]">
                        {confirmation.businessName}
                      </dd>
                    </div>
                  )}
                  <div className="flex justify-between gap-3">
                    <dt className="text-slate-500">No. WhatsApp</dt>
                    <dd className="text-right tabular-nums text-[#062A56]">
                      {confirmation.phone}
                    </dd>
                  </div>
                  {confirmation.secondaryPhone && (
                    <div className="flex justify-between gap-3">
                      <dt className="text-slate-500">HP Penerima / Cadangan</dt>
                      <dd className="text-right tabular-nums text-[#062A56]">
                        {confirmation.secondaryPhone}
                      </dd>
                    </div>
                  )}
                  <div className="flex justify-between gap-3">
                    <dt className="text-slate-500 shrink-0">Alamat Lengkap</dt>
                    <dd className="text-right text-[#062A56]">
                      {confirmation.address}, {confirmation.districtCity}
                      {confirmation.postalCode ? ` (${confirmation.postalCode})` : ''}
                    </dd>
                  </div>
                  {confirmation.landmark && (
                    <div className="flex justify-between gap-3">
                      <dt className="text-slate-500 shrink-0">Patokan Lokasi</dt>
                      <dd className="text-right text-slate-700">{confirmation.landmark}</dd>
                    </div>
                  )}
                  <div className="flex justify-between gap-3">
                    <dt className="text-slate-500 shrink-0">Layanan Kirim</dt>
                    <dd className="text-right font-medium text-[#062A56]">
                      {confirmation.shippingService}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-slate-500 shrink-0">Pilihan Warna</dt>
                    <dd className="text-right font-medium text-[#062A56]">
                      {confirmation.colorPreference}
                    </dd>
                  </div>
                </dl>

                {/* Rincian Item Pembelian (Format Kolom Nota Toko) */}
                <div className="mt-4 border-b border-dashed border-[#96C3F0] pb-4">
                  <div className="flex items-center justify-between font-display text-[11px] font-bold uppercase tracking-wider text-[#0284C7]">
                    <span>Rincian Barang ({confirmation.totalUnits} Unit)</span>
                    <span>Total Harga</span>
                  </div>
                  <div className="mt-2.5 space-y-3">
                    {confirmation.items.map((item, idx) => (
                      <div
                        key={`${item.name}-${idx}`}
                        className="flex items-start justify-between gap-3 text-xs"
                      >
                        <div>
                          <div className="font-display font-semibold text-[#062A56]">
                            {idx + 1}. {item.name}
                          </div>
                          <div className="font-sans text-[11px] text-slate-600">
                            {item.variantLabel}
                          </div>
                          {item.customNote && (
                            <div className="font-sans text-[11px] text-[#094382]">
                              {item.customNote}
                            </div>
                          )}
                          <div className="mt-0.5 font-sans text-[11px] tabular-nums text-slate-500">
                            {item.quantity} unit × {formatRupiah(item.unitPrice)}
                          </div>
                        </div>
                        <div className="font-display font-semibold tabular-nums text-[#062A56] shrink-0">
                          {formatRupiah(item.unitPrice * item.quantity)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Ringkasan Pembayaran, DP, & Garansi Toko */}
                <div className="mt-4 space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Total Jenis &amp; Jumlah Barang</span>
                    <span className="tabular-nums font-medium text-[#062A56]">
                      {confirmation.items.length} jenis ({confirmation.totalUnits} unit)
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Subtotal Harga Barang</span>
                    <span className="tabular-nums font-medium text-[#062A56]">
                      {formatRupiah(confirmation.subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Keterangan Ongkir</span>
                    <span className="text-right font-medium text-[#0284C7]">
                      {confirmation.shippingNote}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Metode Pembayaran</span>
                    <span className="text-right font-semibold text-[#062A56]">
                      {confirmation.paymentMethod}
                    </span>
                  </div>
                  {confirmation.dpAmount > 0 && (
                    <>
                      <div className="flex justify-between text-[#094382]">
                        <span>Nominal DP Awal (50%)</span>
                        <span className="tabular-nums font-semibold">
                          {formatRupiah(confirmation.dpAmount)}
                        </span>
                      </div>
                      <div className="flex justify-between text-slate-700">
                        <span>Sisa Pelunasan COD saat Terima</span>
                        <span className="tabular-nums font-semibold">
                          {formatRupiah(confirmation.remainingBalance)}
                        </span>
                      </div>
                    </>
                  )}
                  {confirmation.notes && (
                    <div className="rounded-lg bg-white/80 p-2.5 text-[11px] text-slate-700 border border-sky-100">
                      <span className="font-semibold text-[#062A56]">Catatan Pembeli:</span>{' '}
                      {confirmation.notes}
                    </div>
                  )}

                  <div className="mt-2 flex items-baseline justify-between border-t border-[#96C3F0] pt-3">
                    <span className="font-display text-sm font-bold text-[#062A56]">
                      TOTAL TAGIHAN
                    </span>
                    <span className="font-display text-xl font-extrabold tabular-nums text-[#094382]">
                      {formatRupiah(confirmation.subtotal)}
                    </span>
                  </div>

                  <div className="mt-3 flex items-start gap-2 rounded-lg border border-sky-200 bg-[#EFF7FF] px-3 py-2 text-[11px] text-[#094382]">
                    <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0284C7]" aria-hidden="true" />
                    <div>
                      <div className="font-semibold">{confirmation.estimatedPrepNote}</div>
                      <div className="text-slate-600">
                        Garansi sambungan press workshop resmi Kavana Terpal. Simpan struk ini
                        sebagai bukti transaksi &amp; klaim layanan CS.
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                <a
                  href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                    confirmation.summaryText
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-water inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#094382] via-[#0B5BB5] to-[#0284C7] px-5 py-3 font-display text-sm font-semibold text-white shadow-md cursor-pointer"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Kirim Struk Pembelian ke WhatsApp</span>
                </a>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  <button
                    type="button"
                    onClick={handleCopyReceipt}
                    className="btn-water inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-[#96C3F0] bg-white px-4 py-2 font-display text-xs font-semibold text-[#062A56] hover:bg-[#EBF6FF] cursor-pointer"
                  >
                    {copiedReceipt ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                        <span>Struk Tersalin</span>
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
                    onClick={handleDownloadReceipt}
                    className="btn-water inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-[#96C3F0] bg-white px-4 py-2 font-display text-xs font-semibold text-[#062A56] hover:bg-[#EBF6FF] cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
                    <span>Simpan Struk</span>
                  </button>

                  <button
                    type="button"
                    onClick={resetAndClose}
                    className="btn-water min-h-10 rounded-full border border-[#96C3F0] bg-white px-4 py-2 font-display text-xs font-semibold text-[#062A56] hover:bg-[#EBF6FF] cursor-pointer"
                  >
                    Kembali ke Web
                  </button>
                </div>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-16 text-center">
              <p className="font-display text-lg font-bold text-[#062A56]">
                Keranjang masih kosong
              </p>
              <p className="mt-1.5 max-w-xs font-sans text-sm font-normal leading-relaxed text-slate-600">
                Pilih kolam bulat, kolam kotak, atau hitung ukuran custom Anda untuk membuat struk
                pembelian toko otomatis.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="btn-water mt-5 min-h-10 rounded-full bg-gradient-to-r from-[#094382] to-[#0284C7] px-6 py-2 font-display text-sm font-semibold text-white cursor-pointer"
              >
                Lihat Produk
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Daftar Item */}
              <ul className="divide-y divide-slate-200 border-b border-slate-200 pb-4">
                {items.map((item) => (
                  <li key={item.cartItemId} className="py-4 first:pt-0">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-display text-sm font-semibold text-[#062A56]">
                          {item.name}
                        </h3>
                        <p className="mt-0.5 font-sans text-xs font-normal text-slate-600">
                          {item.variantLabel}
                        </p>
                        {item.customNote && (
                          <p className="mt-0.5 font-sans text-xs font-medium text-[#094382]">
                            {item.customNote}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.cartItemId)}
                        aria-label={`Hapus ${item.name}`}
                        className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-red-600 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-[#A8CEF5]">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.cartItemId, -1)}
                          aria-label="Kurangi jumlah"
                          className="inline-flex h-9 w-9 items-center justify-center text-[#062A56] hover:bg-[#DCEEFF] rounded-l-full cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-8 text-center font-display text-xs font-semibold tabular-nums text-[#062A56]">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.cartItemId, 1)}
                          aria-label="Tambah jumlah"
                          className="inline-flex h-9 w-9 items-center justify-center text-[#062A56] hover:bg-[#DCEEFF] rounded-r-full cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="text-right">
                        <div className="font-sans text-[11px] tabular-nums text-slate-500">
                          {formatRupiah(item.unitPrice)} / unit
                        </div>
                        <div className="font-display text-sm font-semibold tabular-nums text-[#062A56]">
                          {formatRupiah(item.unitPrice * item.quantity)}
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Formulir Kelengkapan Data Pembelian Seperti Nota Toko */}
              <form id="checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-5">
                <div>
                  <h3 className="font-display text-sm font-bold uppercase tracking-wide text-[#062A56]">
                    Formulir Struk Pembelian Lengkap
                  </h3>
                  <p className="mt-0.5 font-sans text-xs text-slate-600">
                    Lengkapi tanggal pemesanan, identitas pembeli, alamat, dan pembayaran agar struk
                    tercatat rapi layaknya nota toko dan langsung masuk ke WhatsApp.
                  </p>
                </div>

                {formError && (
                  <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 font-sans text-xs font-normal text-red-700">
                    {formError}
                  </p>
                )}

                {/* 1. Waktu & Tanggal Pemesanan */}
                <div className="rounded-xl border border-[#CBE3FA] bg-[#F8FBFF] p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-wider text-[#094382]">
                      <Calendar className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
                      <span>1. Waktu &amp; Tanggal Pemesanan</span>
                    </span>
                    <span className="font-mono text-[11px] font-semibold tabular-nums text-[#0284C7]">
                      Nota #KT-{orderDate.replace(/-/g, '')}-XXXX
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="order-date"
                        className="block font-sans text-xs font-medium text-slate-700"
                      >
                        Tanggal Pemesanan *
                      </label>
                      <input
                        id="order-date"
                        type="date"
                        value={orderDate}
                        onChange={(e) => setOrderDate(e.target.value)}
                        className="mt-1 min-h-10 w-full rounded-lg border border-[#A8CEF5] bg-white px-3 font-sans text-sm font-normal text-slate-900 focus:border-[#094382] focus:outline-none focus:ring-2 focus:ring-[#094382]/20"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="order-time"
                        className="block font-sans text-xs font-medium text-slate-700"
                      >
                        Jam Pemesanan (WIB) *
                      </label>
                      <input
                        id="order-time"
                        type="time"
                        value={orderTime}
                        onChange={(e) => setOrderTime(e.target.value)}
                        className="mt-1 min-h-10 w-full rounded-lg border border-[#A8CEF5] bg-white px-3 font-sans text-sm font-normal tabular-nums text-slate-900 focus:border-[#094382] focus:outline-none focus:ring-2 focus:ring-[#094382]/20"
                      />
                    </div>
                  </div>
                </div>

                {/* 2. Identitas Pembeli */}
                <div className="rounded-xl border border-[#CBE3FA] bg-[#F8FBFF] p-4 space-y-3">
                  <span className="flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-wider text-[#094382]">
                    <User className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
                    <span>2. Identitas Pembeli</span>
                  </span>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="cust-name"
                        className="block font-sans text-xs font-medium text-slate-700"
                      >
                        Nama Lengkap Pembeli *
                      </label>
                      <input
                        id="cust-name"
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Contoh: Budi Santoso"
                        className="mt-1 min-h-10 w-full rounded-lg border border-[#A8CEF5] bg-white px-3 font-sans text-sm font-normal text-slate-900 focus:border-[#094382] focus:outline-none focus:ring-2 focus:ring-[#094382]/20"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="cust-business"
                        className="block font-sans text-xs font-medium text-slate-700"
                      >
                        Nama Usaha / Kelompok Tani (Opsional)
                      </label>
                      <input
                        id="cust-business"
                        type="text"
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value)}
                        placeholder="Contoh: Farm Mina Jaya"
                        className="mt-1 min-h-10 w-full rounded-lg border border-[#A8CEF5] bg-white px-3 font-sans text-sm font-normal text-slate-900 focus:border-[#094382] focus:outline-none focus:ring-2 focus:ring-[#094382]/20"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="cust-phone"
                        className="block font-sans text-xs font-medium text-slate-700"
                      >
                        Nomor WhatsApp Aktif *
                      </label>
                      <input
                        id="cust-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="0831xxxxxxxx"
                        className="mt-1 min-h-10 w-full rounded-lg border border-[#A8CEF5] bg-white px-3 font-sans text-sm font-normal tabular-nums text-slate-900 focus:border-[#094382] focus:outline-none focus:ring-2 focus:ring-[#094382]/20"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="cust-phone-alt"
                        className="block font-sans text-xs font-medium text-slate-700"
                      >
                        No. HP Penerima Cadangan (Opsional)
                      </label>
                      <input
                        id="cust-phone-alt"
                        type="tel"
                        value={secondaryPhone}
                        onChange={(e) => setSecondaryPhone(e.target.value)}
                        placeholder="Jika penerima di rumah berbeda"
                        className="mt-1 min-h-10 w-full rounded-lg border border-[#A8CEF5] bg-white px-3 font-sans text-sm font-normal tabular-nums text-slate-900 focus:border-[#094382] focus:outline-none focus:ring-2 focus:ring-[#094382]/20"
                      />
                    </div>
                  </div>
                </div>

                {/* 3. Alamat & Wilayah Pengiriman */}
                <div className="rounded-xl border border-[#CBE3FA] bg-[#F8FBFF] p-4 space-y-3">
                  <span className="flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-wider text-[#094382]">
                    <MapPin className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
                    <span>3. Alamat &amp; Wilayah Pengiriman</span>
                  </span>

                  <div>
                    <label
                      htmlFor="cust-addr"
                      className="block font-sans text-xs font-medium text-slate-700"
                    >
                      Alamat Jalan / Dukuh / Desa &amp; RT/RW *
                    </label>
                    <textarea
                      id="cust-addr"
                      rows={2}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Contoh: Jl. Melati No. 12, Dukuh Krajan RT 02 RW 05, Desa Blimbing"
                      className="mt-1 w-full rounded-lg border border-[#A8CEF5] bg-white p-3 font-sans text-sm font-normal text-slate-900 focus:border-[#094382] focus:outline-none focus:ring-2 focus:ring-[#094382]/20"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="cust-district"
                        className="block font-sans text-xs font-medium text-slate-700"
                      >
                        Kecamatan &amp; Kabupaten/Kota *
                      </label>
                      <input
                        id="cust-district"
                        type="text"
                        value={districtCity}
                        onChange={(e) => setDistrictCity(e.target.value)}
                        placeholder="Contoh: Kec. Polokarto, Kab. Sukoharjo"
                        className="mt-1 min-h-10 w-full rounded-lg border border-[#A8CEF5] bg-white px-3 font-sans text-sm font-normal text-slate-900 focus:border-[#094382] focus:outline-none focus:ring-2 focus:ring-[#094382]/20"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="cust-postal"
                        className="block font-sans text-xs font-medium text-slate-700"
                      >
                        Kode Pos
                      </label>
                      <input
                        id="cust-postal"
                        type="text"
                        inputMode="numeric"
                        maxLength={10}
                        value={postalCode}
                        onChange={(e) => setPostalCode(e.target.value)}
                        placeholder="57555"
                        className="mt-1 min-h-10 w-full rounded-lg border border-[#A8CEF5] bg-white px-3 font-sans text-sm font-normal tabular-nums text-slate-900 focus:border-[#094382] focus:outline-none focus:ring-2 focus:ring-[#094382]/20"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="cust-landmark"
                      className="block font-sans text-xs font-medium text-slate-700"
                    >
                      Patokan Lokasi / Akses Kendaraan (Opsional)
                    </label>
                    <input
                      id="cust-landmark"
                      type="text"
                      value={landmark}
                      onChange={(e) => setLandmark(e.target.value)}
                      placeholder="Contoh: Dekat Balai Desa, pagar hijau, masuk gang 50m"
                      className="mt-1 min-h-10 w-full rounded-lg border border-[#A8CEF5] bg-white px-3 font-sans text-sm font-normal text-slate-900 focus:border-[#094382] focus:outline-none focus:ring-2 focus:ring-[#094382]/20"
                    />
                  </div>
                </div>

                {/* 4. Jadwal Kirim, Layanan, Warna & Pembayaran */}
                <div className="rounded-xl border border-[#CBE3FA] bg-[#F8FBFF] p-4 space-y-3.5">
                  <span className="flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-wider text-[#094382]">
                    <Clock className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
                    <span>4. Jadwal, Layanan &amp; Pembayaran Toko</span>
                  </span>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="cust-date"
                        className="block font-sans text-xs font-medium text-slate-700"
                      >
                        Tanggal Kirim / Ambil *
                      </label>
                      <input
                        id="cust-date"
                        type="date"
                        value={deliveryDate}
                        min={getTodayIsoDate()}
                        onChange={(e) => setDeliveryDate(e.target.value)}
                        className="mt-1 min-h-10 w-full rounded-lg border border-[#A8CEF5] bg-white px-3 font-sans text-sm font-normal text-slate-900 focus:border-[#094382] focus:outline-none focus:ring-2 focus:ring-[#094382]/20"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="cust-time"
                        className="block font-sans text-xs font-medium text-slate-700"
                      >
                        Slot Jam Pengiriman
                      </label>
                      <select
                        id="cust-time"
                        value={deliveryTimeSlot}
                        onChange={(e) => setDeliveryTimeSlot(e.target.value)}
                        className="mt-1 min-h-10 w-full rounded-lg border border-[#A8CEF5] bg-white px-3 font-sans text-sm font-normal text-slate-900 focus:border-[#094382] focus:outline-none focus:ring-2 focus:ring-[#094382]/20"
                      >
                        {DELIVERY_TIME_SLOTS.map((slot) => (
                          <option key={slot} value={slot}>
                            {slot}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="cust-shipping"
                        className="block font-sans text-xs font-medium text-slate-700"
                      >
                        Layanan Pengiriman / Pemasangan
                      </label>
                      <select
                        id="cust-shipping"
                        value={shippingService}
                        onChange={(e) => setShippingService(e.target.value)}
                        className="mt-1 min-h-10 w-full rounded-lg border border-[#A8CEF5] bg-white px-3 font-sans text-sm font-normal text-slate-900 focus:border-[#094382] focus:outline-none focus:ring-2 focus:ring-[#094382]/20"
                      >
                        {SHIPPING_SERVICES.map((svc) => (
                          <option key={svc} value={svc}>
                            {svc}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="cust-color"
                        className="block font-sans text-xs font-medium text-slate-700"
                      >
                        Pilihan Warna Terpal
                      </label>
                      <select
                        id="cust-color"
                        value={colorPreference}
                        onChange={(e) => setColorPreference(e.target.value)}
                        className="mt-1 min-h-10 w-full rounded-lg border border-[#A8CEF5] bg-white px-3 font-sans text-sm font-normal text-slate-900 focus:border-[#094382] focus:outline-none focus:ring-2 focus:ring-[#094382]/20"
                      >
                        {COLOR_PREFERENCES.map((clr) => (
                          <option key={clr} value={clr}>
                            {clr}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <span className="block font-sans text-xs font-medium text-slate-700">
                      Metode Pembayaran
                    </span>
                    <div className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                      {PAYMENT_METHODS.map((method) => (
                        <button
                          key={method}
                          type="button"
                          onClick={() => setPaymentMethod(method)}
                          className={`min-h-10 rounded-xl border px-3 py-2 font-display text-xs font-semibold transition-colors cursor-pointer ${
                            paymentMethod === method
                              ? 'border-[#094382] bg-[#DCEEFF] text-[#062A56]'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-[#96C3F0]'
                          }`}
                        >
                          {method}
                        </button>
                      ))}
                    </div>

                    {isDpPayment && (
                      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#96C3F0] bg-[#EBF6FF] px-3 py-2 text-xs text-[#062A56]">
                        <span>
                          DP 50% Awal:{' '}
                          <strong className="tabular-nums text-[#094382]">
                            {formatRupiah(dpAmount)}
                          </strong>
                        </span>
                        <span>
                          Sisa COD saat Barang Tiba:{' '}
                          <strong className="tabular-nums text-[#094382]">
                            {formatRupiah(remainingBalance)}
                          </strong>
                        </span>
                      </div>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="cust-notes"
                      className="block font-sans text-xs font-medium text-slate-700"
                    >
                      Catatan Pesanan / Permintaan Khusus (Opsional)
                    </label>
                    <input
                      id="cust-notes"
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Contoh: Lubang central drain di tengah, tambah mata ayam setiap 50cm"
                      className="mt-1 min-h-10 w-full rounded-lg border border-[#A8CEF5] bg-white px-3 font-sans text-sm font-normal text-slate-900 focus:border-[#094382] focus:outline-none focus:ring-2 focus:ring-[#094382]/20"
                    />
                  </div>
                </div>
              </form>
            </div>
          )}
        </div>

        {/* Footer Checkout Sticky Ringkasan */}
        {!confirmation && items.length > 0 && (
          <div className="border-t border-[#B8D6F5] bg-[#F2F7FD] px-6 py-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs text-slate-600 tabular-nums">
              <span>
                Pesan: {formatShortDate(orderDate)} · Kirim: {formatShortDate(deliveryDate)}
              </span>
              <span className="font-medium text-[#0284C7]">
                {shippingService === 'Ambil Langsung di Workshop Polokarto'
                  ? 'Ambil di Workshop (Rp 0)'
                  : isFreeSoloCod && shippingService.includes('Solo Raya')
                    ? 'Gratis Ongkir COD Solo Raya'
                    : isFreeSoloCod
                      ? 'Subsidi Ongkir Otomatis Rp 35rb'
                      : hasAutoSubsidy
                        ? 'Subsidi Ongkir Otomatis Rp 20rb'
                        : 'Subsidi Ongkir Tersedia ≥ Rp 500rb'}
              </span>
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-medium text-[#094382]">
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
                Garansi Press Anti Bocor
              </span>
              <span className="inline-flex items-center gap-1">
                <QrCode className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
                Bayar QRIS / Transfer Bank
              </span>
              <span className="inline-flex items-center gap-1">
                <Truck className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
                Subsidi Ongkir Otomatis
              </span>
            </div>
            <div className="mt-1 flex items-baseline justify-between">
              <div>
                <span className="font-sans text-sm font-medium text-slate-700">
                  Total Tagihan ({totalUnits} unit)
                </span>
                {isDpPayment && (
                  <span className="ml-2 font-sans text-xs text-[#094382] tabular-nums">
                    · DP {formatRupiah(dpAmount)}
                  </span>
                )}
              </div>
              <span className="font-display text-xl font-bold tabular-nums text-[#062A56]">
                {formatRupiah(subtotal)}
              </span>
            </div>
            <button
              type="submit"
              form="checkout-form"
              className="btn-water mt-3 min-h-11 w-full rounded-full bg-gradient-to-r from-[#094382] via-[#0B5BB5] to-[#0284C7] px-5 py-3 font-display text-sm font-semibold text-white shadow-sm cursor-pointer"
            >
              Terbitkan Struk Pembelian &amp; Kirim ke WhatsApp
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
