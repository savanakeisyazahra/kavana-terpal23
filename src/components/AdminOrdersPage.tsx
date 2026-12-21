import {
  AlertTriangle,
  BarChart3,
  Check,
  CheckCircle2,
  ClipboardPaste,
  Copy,
  Download,
  ExternalLink,
  FileSpreadsheet,
  FolderOpen,
  Layers,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  Wallet,
  X,
} from 'lucide-react';
import { ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import { formatRupiah } from '../data/catalog';
import { PageId } from '../types/navigation';
import {
  ADMIN_DRIVE_FOLDER_URL,
  AdminOrderRecord,
  OrderMaterialType,
  OrderModelType,
  PAYMENT_STATUS_OPTIONS,
  PaymentStatusType,
  SHIPPING_STATUS_OPTIONS,
  SOP_MATERIALS,
  SOP_MODELS,
  ShippingStatusType,
  VerificationStatusType,
  computeMaterialRecap,
  computeModelRecap,
  computePaymentAudit,
  computeVerificationStatus,
  exportAdminJsonBackup,
  exportAdminWorkbookXlsx,
  formatAdminSummaryText,
  formatShortIdDate,
  getTodayIso,
  loadAdminOrders,
  parseAdminJsonBackup,
  parseWhatsAppOrderText,
  saveAdminOrders,
} from '../utils/adminOrderStore';

type AdminTabId = 'log' | 'bahan' | 'model' | 'audit';
type InputMode = 'wa' | 'manual' | null;

interface AdminOrdersPageProps {
  onNavigate: (page: PageId) => void;
}

const PAYMENT_BADGE_CLASS: Record<PaymentStatusType, string> = {
  'Belum Bayar': 'border-rose-200 bg-rose-50 text-rose-800',
  'DP 50%': 'border-amber-200 bg-amber-50 text-amber-800',
  Lunas: 'border-emerald-200 bg-emerald-50 text-emerald-800',
};

const SHIPPING_BADGE_CLASS: Record<ShippingStatusType, string> = {
  Menunggu: 'border-slate-200 bg-slate-50 text-slate-700',
  Produksi: 'border-sky-200 bg-sky-50 text-[#094382]',
  Dikirim: 'border-indigo-200 bg-indigo-50 text-indigo-800',
  Selesai: 'border-emerald-200 bg-emerald-50 text-emerald-800',
};

const VERIFY_BADGE_CLASS: Record<VerificationStatusType, string> = {
  'Belum Diverifikasi': 'border-slate-200 bg-slate-100 text-slate-700',
  'Kurang Bayar': 'border-amber-200 bg-amber-50 text-amber-800',
  'Lunas Terverifikasi': 'border-emerald-200 bg-emerald-50 text-emerald-800',
};

export function AdminOrdersPage({ onNavigate }: AdminOrdersPageProps) {
  const [orders, setOrders] = useState<AdminOrderRecord[]>(() => loadAdminOrders());
  const [activeTab, setActiveTab] = useState<AdminTabId>('log');
  const [inputMode, setInputMode] = useState<InputMode>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterPayment, setFilterPayment] = useState<'Semua' | PaymentStatusType>('Semua');
  const [filterShipping, setFilterShipping] = useState<'Semua' | ShippingStatusType>('Semua');
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<
    { kind: 'one'; id: string; code: string } | { kind: 'all' } | null
  >(null);

  // WhatsApp paste parser state
  const [waRawText, setWaRawText] = useState('');
  const waPreview = useMemo(() => parseWhatsAppOrderText(waRawText), [waRawText]);

  // Manual order form state
  const [mDate, setMDate] = useState<string>(getTodayIso);
  const [mCode, setMCode] = useState('');
  const [mName, setMName] = useState('');
  const [mPhone, setMPhone] = useState('');
  const [mAddress, setMAddress] = useState('');
  const [mModel, setMModel] = useState<OrderModelType>('Bulat');
  const [mMaterial, setMMaterial] = useState<OrderMaterialType>('Semi Karet');
  const [mSize, setMSize] = useState('');
  const [mQty, setMQty] = useState('1');
  const [mTotal, setMTotal] = useState('');
  const [mPaymentStatus, setMPaymentStatus] = useState<PaymentStatusType>('Belum Bayar');
  const [mShippingStatus, setMShippingStatus] = useState<ShippingStatusType>('Menunggu');
  const [mNotes, setMNotes] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Refresh if another tab/checkout updated localStorage
  useEffect(() => {
    const sync = () => setOrders(loadAdminOrders());
    window.addEventListener('storage', sync);
    window.addEventListener('kavana-orders-updated', sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('kavana-orders-updated', sync);
    };
  }, []);

  const flashNotice = (type: 'ok' | 'err', text: string) => {
    setNotice({ type, text });
    window.setTimeout(() => {
      setNotice((prev) => (prev?.text === text ? null : prev));
    }, 3500);
  };

  const commitOrders = (next: AdminOrderRecord[]) => {
    setOrders(next);
    saveAdminOrders(next);
  };

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((o) => {
      if (filterPayment !== 'Semua' && o.paymentStatus !== filterPayment) return false;
      if (filterShipping !== 'Semua' && o.shippingStatus !== filterShipping) return false;
      if (!q) return true;
      return (
        o.orderCode.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerPhone.toLowerCase().includes(q) ||
        o.addressCity.toLowerCase().includes(q) ||
        o.material.toLowerCase().includes(q) ||
        o.model.toLowerCase().includes(q) ||
        o.sizeLabel.toLowerCase().includes(q)
      );
    });
  }, [orders, searchQuery, filterPayment, filterShipping]);

  const materialRecap = useMemo(() => computeMaterialRecap(orders), [orders]);
  const modelRecap = useMemo(() => computeModelRecap(orders), [orders]);
  const paymentAudit = useMemo(() => computePaymentAudit(orders), [orders]);

  const totalUnits = useMemo(() => orders.reduce((s, o) => s + o.qty, 0), [orders]);
  const totalRevenue = useMemo(() => orders.reduce((s, o) => s + o.totalPrice, 0), [orders]);
  const totalPaid = useMemo(() => orders.reduce((s, o) => s + o.paidAmount, 0), [orders]);
  const pendingVerificationCount = useMemo(
    () => orders.filter((o) => o.verificationStatus !== 'Lunas Terverifikasi').length,
    [orders]
  );

  const handleSaveWaParsed = () => {
    if (waPreview.length === 0) {
      flashNotice('err', 'Tempel pesan order atau struk WhatsApp terlebih dahulu.');
      return;
    }
    const next = [...waPreview, ...orders].slice(0, 500);
    commitOrders(next);
    setWaRawText('');
    setInputMode(null);
    setActiveTab('log');
    flashNotice('ok', `${waPreview.length} baris pesanan berhasil ditambahkan dari pesan WhatsApp.`);
  };

  const handleAddManualOrder = (e: FormEvent) => {
    e.preventDefault();
    if (!mName.trim() || !mSize.trim() || !mTotal.trim()) {
      flashNotice('err', 'Mohon lengkapi nama pelanggan, ukuran, dan total harga.');
      return;
    }
    const qtyNum = Math.max(1, Number(mQty) || 1);
    const totalNum = Math.max(0, Number(mTotal.replace(/[^\d]/g, '')) || 0);
    const code =
      mCode.trim() ||
      `KT-${mDate.replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;
    const isLunas = mPaymentStatus === 'Lunas';
    const paidAmount = isLunas ? totalNum : mPaymentStatus === 'DP 50%' ? Math.round(totalNum * 0.5) : 0;

    const record: AdminOrderRecord = {
      id: `${code}-${Date.now().toString(36)}`,
      orderDate: mDate || getTodayIso(),
      orderCode: code,
      customerName: mName.trim(),
      customerPhone: mPhone.trim() || '-',
      addressCity: mAddress.trim() || '-',
      model: mModel,
      material: mMaterial,
      sizeLabel: mSize.trim(),
      qty: qtyNum,
      totalPrice: totalNum,
      paymentStatus: mPaymentStatus,
      shippingStatus: mShippingStatus,
      transferDate: paidAmount > 0 ? mDate || getTodayIso() : '',
      paidAmount,
      verificationStatus: computeVerificationStatus(totalNum, paidAmount),
      productName: `Kolam ${mModel} (${mMaterial})`,
      paymentMethod: mPaymentStatus === 'Lunas' ? 'Transfer / Lunas' : mPaymentStatus,
      source: 'Manual',
      notes: mNotes.trim(),
      createdAt: new Date().toISOString(),
    };

    commitOrders([record, ...orders]);
    setMCode('');
    setMName('');
    setMPhone('');
    setMAddress('');
    setMSize('');
    setMQty('1');
    setMTotal('');
    setMNotes('');
    setInputMode(null);
    setActiveTab('log');
    flashNotice('ok', `Pesanan ${code} berhasil dicatat dan langsung masuk ke rekap Excel.`);
  };

  const handleUpdateOrder = (id: string, patch: Partial<AdminOrderRecord>) => {
    const next = orders.map((item) => {
      if (item.id !== id) return item;
      const updated = { ...item, ...patch };
      if (patch.paidAmount !== undefined || patch.totalPrice !== undefined) {
        updated.verificationStatus = computeVerificationStatus(
          updated.totalPrice,
          updated.paidAmount
        );
        if (updated.paidAmount >= updated.totalPrice && updated.totalPrice > 0) {
          updated.paymentStatus = 'Lunas';
        } else if (updated.paidAmount > 0) {
          updated.paymentStatus = 'DP 50%';
        }
      }
      return updated;
    });
    commitOrders(next);
  };

  const handleMarkPaid = (id: string) => {
    const target = orders.find((o) => o.id === id);
    if (!target) return;
    handleUpdateOrder(id, {
      paidAmount: target.totalPrice,
      transferDate: target.transferDate || getTodayIso(),
      paymentStatus: 'Lunas',
      verificationStatus: 'Lunas Terverifikasi',
    });
    flashNotice('ok', `Pesanan ${target.orderCode} ditandai Lunas Terverifikasi.`);
  };

  const handleConfirmDelete = () => {
    if (!confirmDelete) return;
    if (confirmDelete.kind === 'all') {
      commitOrders([]);
      flashNotice('ok', 'Seluruh catatan pesanan di perangkat ini telah dikosongkan.');
    } else {
      const next = orders.filter((o) => o.id !== confirmDelete.id);
      commitOrders(next);
      flashNotice('ok', `Pesanan ${confirmDelete.code} dihapus dari rekap.`);
    }
    setConfirmDelete(null);
  };

  const handleExportExcel = () => {
    exportAdminWorkbookXlsx(orders);
    flashNotice(
      'ok',
      'File Excel 4 sheet (Log Pesanan, Rekap per Bahan, Rekap per Model, Audit Pembayaran) berhasil diunduh.'
    );
  };

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(formatAdminSummaryText(orders));
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 1800);
      flashNotice('ok', 'Ringkasan rekap berhasil disalin untuk dikirim ke WhatsApp.');
    } catch {
      flashNotice('err', 'Gagal menyalin ringkasan otomatis di browser ini.');
    }
  };

  const handleImportJson = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const imported = parseAdminJsonBackup(text);
      if (imported.length === 0) {
        flashNotice('err', 'File cadangan tidak berisi data pesanan yang valid.');
        return;
      }
      const existingIds = new Set(orders.map((o) => o.id));
      const fresh = imported.filter((o) => !existingIds.has(o.id));
      const merged = [...fresh, ...orders].slice(0, 500);
      commitOrders(merged);
      flashNotice(
        'ok',
        `${fresh.length} pesanan baru dipulihkan dari file cadangan (${imported.length} total dibaca).`
      );
    } catch {
      flashNotice('err', 'Format file cadangan (.json) tidak dapat dibaca.');
    }
  };

  return (
    <section className="bg-water-surface py-10 sm:py-14">
      <div className="safe-px mx-auto max-w-7xl">
        {/* Heading & Main Actions */}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-editorial text-lg tracking-[0.01em] text-[#0284C7]">
              Prosedur Operasional Admin · Kavana Terpal
            </p>
            <h1 className="water-title-flow mt-1 text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl">
              Rekap Pesanan &amp; Laporan Excel
            </h1>
            <p className="mt-2 font-sans text-sm leading-relaxed text-slate-700 sm:text-base">
              Setiap pesanan dari keranjang website otomatis tercatat di perangkat ini. Anda juga
              bisa menempel pesan pesanan dari WhatsApp lalu mengunduh file Excel resmi berisi 4
              lembar sesuai ketentuan admin.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleExportExcel}
              className="btn-water inline-flex min-h-11 items-center gap-2 rounded-full bg-gradient-to-r from-[#094382] via-[#0B5BB5] to-[#0284C7] px-5 py-2.5 font-display text-sm font-semibold text-white shadow-sm cursor-pointer"
            >
              <FileSpreadsheet className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Unduh Excel (.xlsx)</span>
            </button>

            <a
              href={ADMIN_DRIVE_FOLDER_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-water inline-flex min-h-11 items-center gap-2 rounded-full border border-[#96C3F0] bg-white px-4 py-2.5 font-display text-sm font-semibold text-[#062A56] hover:border-[#0284C7] hover:bg-[#EBF6FF]"
            >
              <FolderOpen className="h-4 w-4 text-[#0284C7] shrink-0" aria-hidden="true" />
              <span>Folder Drive</span>
              <ExternalLink className="h-3.5 w-3.5 text-slate-400 shrink-0" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={() => setInputMode(inputMode === 'wa' ? null : 'wa')}
              className="btn-water inline-flex min-h-11 items-center gap-2 rounded-full border border-[#094382] bg-[#EFF7FF] px-4 py-2.5 font-display text-sm font-semibold text-[#094382] hover:bg-[#DCEEFF] cursor-pointer"
            >
              <ClipboardPaste className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Tempel WA</span>
            </button>

            <button
              type="button"
              onClick={() => setInputMode(inputMode === 'manual' ? null : 'manual')}
              className="btn-water inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[#96C3F0] bg-white px-4 py-2.5 font-display text-sm font-semibold text-[#062A56] hover:border-[#0284C7] hover:bg-[#EBF6FF] cursor-pointer"
            >
              <Plus className="h-4 w-4 text-[#0284C7] shrink-0" aria-hidden="true" />
              <span>Input Manual</span>
            </button>
          </div>
        </div>

        {/* Inline Notice */}
        {notice && (
          <div
            role="status"
            className={`mt-5 flex items-center justify-between gap-3 rounded-xl border px-4 py-3 font-sans text-sm ${
              notice.type === 'ok'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                : 'border-rose-200 bg-rose-50 text-rose-900'
            }`}
          >
            <div className="flex items-center gap-2">
              {notice.type === 'ok' ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>{notice.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="text-current/70 hover:text-current cursor-pointer"
              aria-label="Tutup pemberitahuan"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Quick KPI Row */}
        <div className="mt-7 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#BAE6FD] bg-white p-4 sm:p-5 shadow-xs">
            <div className="font-sans text-xs font-medium text-slate-500">Baris Pesanan</div>
            <div className="mt-1.5 font-display text-2xl font-extrabold tabular-nums text-[#062A56] sm:text-3xl">
              {orders.length}
            </div>
            <div className="mt-0.5 font-sans text-[11px] text-slate-500 tabular-nums">
              {totalUnits} total unit kolam/terpal
            </div>
          </div>

          <div className="rounded-2xl border border-[#BAE6FD] bg-white p-4 sm:p-5 shadow-xs">
            <div className="font-sans text-xs font-medium text-slate-500">Total Omzet</div>
            <div className="mt-1.5 font-display text-xl font-extrabold tabular-nums text-[#094382] sm:text-2xl">
              {formatRupiah(totalRevenue)}
            </div>
            <div className="mt-0.5 font-sans text-[11px] text-slate-500">
              Akumulasi seluruh pesanan
            </div>
          </div>

          <div className="rounded-2xl border border-[#BAE6FD] bg-white p-4 sm:p-5 shadow-xs">
            <div className="font-sans text-xs font-medium text-slate-500">Dana Terverifikasi</div>
            <div className="mt-1.5 font-display text-xl font-extrabold tabular-nums text-emerald-700 sm:text-2xl">
              {formatRupiah(totalPaid)}
            </div>
            <div className="mt-0.5 font-sans text-[11px] text-slate-500 tabular-nums">
              Sisa: {formatRupiah(Math.max(0, totalRevenue - totalPaid))}
            </div>
          </div>

          <div className="rounded-2xl border border-[#BAE6FD] bg-white p-4 sm:p-5 shadow-xs">
            <div className="font-sans text-xs font-medium text-slate-500">Perlu Audit Bayar</div>
            <div className="mt-1.5 font-display text-2xl font-extrabold tabular-nums text-amber-700 sm:text-3xl">
              {pendingVerificationCount}
            </div>
            <div className="mt-0.5 font-sans text-[11px] text-slate-500">
              Belum lunas / belum dicek
            </div>
          </div>
        </div>

        {/* Toggleable Quick Entry Panels (Paste WA or Manual Form) */}
        {inputMode === 'wa' && (
          <div className="mt-6 rounded-2xl border-2 border-[#0284C7]/50 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-[#062A56]">
                  Tempel Pesan / Struk WhatsApp (Otomatis Masuk Tabel)
                </h2>
                <p className="mt-1 font-sans text-xs leading-relaxed text-slate-600 sm:text-sm">
                  Salin pesan struk dari WhatsApp pelanggan lalu tempel di bawah. Nama, No. WA,
                  alamat, model kolam, bahan, ukuran, jumlah, dan total harga akan langsung dibaca
                  otomatis.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInputMode(null)}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 cursor-pointer"
                aria-label="Tutup panel tempel WhatsApp"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <textarea
              rows={6}
              value={waRawText}
              onChange={(e) => setWaRawText(e.target.value)}
              placeholder={`Contoh tempelan struk WA dari pelanggan:\nNo. Nota : #KT-20261221-4821\nNama Pembeli : Budi Santoso\nNo. WhatsApp : 081234567890\nAlamat Kirim : Polokarto, Sukoharjo\n1. Kolam Bulat Full Set Wiremesh\n   Variasi : D2 t1.1 · Semi Karet\n   Harga : 2 unit × Rp 750.000 = Rp 1.500.000`}
              className="mt-4 w-full rounded-xl border border-[#96C3F0] bg-[#F8FBFF] p-3.5 font-mono text-xs leading-relaxed text-slate-900 focus:border-[#094382] focus:outline-none focus:ring-2 focus:ring-[#094382]/20"
            />

            {waPreview.length > 0 && (
              <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
                <div className="font-display text-xs font-bold uppercase tracking-wide text-emerald-900">
                  Pratinjau Hasil Baca Otomatis ({waPreview.length} baris)
                </div>
                <div className="mt-2 space-y-2 text-xs text-slate-800">
                  {waPreview.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-white px-3 py-2"
                    >
                      <div>
                        <span className="font-display font-bold text-[#062A56]">
                          {item.orderCode}
                        </span>{' '}
                        · {item.customerName} ({item.customerPhone}) ·{' '}
                        <span className="font-semibold text-[#094382]">
                          {item.model} / {item.material} / {item.sizeLabel}
                        </span>
                      </div>
                      <div className="font-display font-bold tabular-nums text-[#062A56]">
                        {item.qty} unit · {formatRupiah(item.totalPrice)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setWaRawText('')}
                className="min-h-10 rounded-full border border-slate-300 bg-white px-4 font-display text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Bersihkan Teks
              </button>
              <button
                type="button"
                onClick={handleSaveWaParsed}
                className="btn-water inline-flex min-h-10 items-center gap-2 rounded-full bg-gradient-to-r from-[#094382] to-[#0284C7] px-5 font-display text-xs font-semibold text-white cursor-pointer"
              >
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>Simpan ke Rekap ({waPreview.length})</span>
              </button>
            </div>
          </div>
        )}

        {inputMode === 'manual' && (
          <form
            onSubmit={handleAddManualOrder}
            className="mt-6 rounded-2xl border-2 border-[#0284C7]/50 bg-white p-5 shadow-sm sm:p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-[#062A56]">
                  Input Pesanan Manual (Sesuai Kolom SOP Admin)
                </h2>
                <p className="mt-0.5 font-sans text-xs text-slate-600">
                  Isi transaksi dari telepon atau pembeli langsung di workshop.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInputMode(null)}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 cursor-pointer"
                aria-label="Tutup form manual"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="block font-sans text-xs font-medium text-slate-700">
                  Tanggal *
                </label>
                <input
                  type="date"
                  value={mDate}
                  onChange={(e) => setMDate(e.target.value)}
                  className="mt-1 min-h-10 w-full rounded-lg border border-[#A8CEF5] bg-white px-3 text-sm text-slate-900"
                />
              </div>
              <div>
                <label className="block font-sans text-xs font-medium text-slate-700">
                  Kode Order (Opsional)
                </label>
                <input
                  type="text"
                  value={mCode}
                  onChange={(e) => setMCode(e.target.value)}
                  placeholder="Otomatis jika kosong"
                  className="mt-1 min-h-10 w-full rounded-lg border border-[#A8CEF5] bg-white px-3 text-sm text-slate-900"
                />
              </div>
              <div>
                <label className="block font-sans text-xs font-medium text-slate-700">
                  Nama Pelanggan *
                </label>
                <input
                  type="text"
                  value={mName}
                  onChange={(e) => setMName(e.target.value)}
                  placeholder="Contoh: Budi Santoso"
                  className="mt-1 min-h-10 w-full rounded-lg border border-[#A8CEF5] bg-white px-3 text-sm text-slate-900"
                />
              </div>
              <div>
                <label className="block font-sans text-xs font-medium text-slate-700">
                  No. WhatsApp
                </label>
                <input
                  type="tel"
                  value={mPhone}
                  onChange={(e) => setMPhone(e.target.value)}
                  placeholder="08xxxxxxxxxx"
                  className="mt-1 min-h-10 w-full rounded-lg border border-[#A8CEF5] bg-white px-3 text-sm tabular-nums text-slate-900"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block font-sans text-xs font-medium text-slate-700">
                  Alamat / Kota
                </label>
                <input
                  type="text"
                  value={mAddress}
                  onChange={(e) => setMAddress(e.target.value)}
                  placeholder="Contoh: Polokarto, Sukoharjo"
                  className="mt-1 min-h-10 w-full rounded-lg border border-[#A8CEF5] bg-white px-3 text-sm text-slate-900"
                />
              </div>
              <div>
                <label className="block font-sans text-xs font-medium text-slate-700">
                  Model Kolam
                </label>
                <select
                  value={mModel}
                  onChange={(e) => setMModel(e.target.value as OrderModelType)}
                  className="mt-1 min-h-10 w-full rounded-lg border border-[#A8CEF5] bg-white px-3 text-sm text-slate-900"
                >
                  {SOP_MODELS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-sans text-xs font-medium text-slate-700">
                  Jenis Bahan
                </label>
                <select
                  value={mMaterial}
                  onChange={(e) => setMMaterial(e.target.value as OrderMaterialType)}
                  className="mt-1 min-h-10 w-full rounded-lg border border-[#A8CEF5] bg-white px-3 text-sm text-slate-900"
                >
                  {SOP_MATERIALS.map((mat) => (
                    <option key={mat} value={mat}>
                      {mat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-sans text-xs font-medium text-slate-700">
                  Ukuran *
                </label>
                <input
                  type="text"
                  value={mSize}
                  onChange={(e) => setMSize(e.target.value)}
                  placeholder="D2 t1.1 / 3×2×1m"
                  className="mt-1 min-h-10 w-full rounded-lg border border-[#A8CEF5] bg-white px-3 text-sm text-slate-900"
                />
              </div>
              <div>
                <label className="block font-sans text-xs font-medium text-slate-700">Qty *</label>
                <input
                  type="number"
                  min={1}
                  value={mQty}
                  onChange={(e) => setMQty(e.target.value)}
                  className="mt-1 min-h-10 w-full rounded-lg border border-[#A8CEF5] bg-white px-3 text-sm tabular-nums text-slate-900"
                />
              </div>
              <div>
                <label className="block font-sans text-xs font-medium text-slate-700">
                  Total Harga (Rp) *
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={mTotal}
                  onChange={(e) => setMTotal(e.target.value)}
                  placeholder="Contoh: 750000"
                  className="mt-1 min-h-10 w-full rounded-lg border border-[#A8CEF5] bg-white px-3 text-sm tabular-nums text-slate-900"
                />
              </div>
              <div>
                <label className="block font-sans text-xs font-medium text-slate-700">
                  Status Bayar
                </label>
                <select
                  value={mPaymentStatus}
                  onChange={(e) => setMPaymentStatus(e.target.value as PaymentStatusType)}
                  className="mt-1 min-h-10 w-full rounded-lg border border-[#A8CEF5] bg-white px-3 text-sm text-slate-900"
                >
                  {PAYMENT_STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-sans text-xs font-medium text-slate-700">
                  Status Kirim
                </label>
                <select
                  value={mShippingStatus}
                  onChange={(e) => setMShippingStatus(e.target.value as ShippingStatusType)}
                  className="mt-1 min-h-10 w-full rounded-lg border border-[#A8CEF5] bg-white px-3 text-sm text-slate-900"
                >
                  {SHIPPING_STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2 lg:col-span-3">
                <label className="block font-sans text-xs font-medium text-slate-700">
                  Catatan (Opsional)
                </label>
                <input
                  type="text"
                  value={mNotes}
                  onChange={(e) => setMNotes(e.target.value)}
                  placeholder="Contoh: Request warna hijau tua + drainase tengah"
                  className="mt-1 min-h-10 w-full rounded-lg border border-[#A8CEF5] bg-white px-3 text-sm text-slate-900"
                />
              </div>
            </div>

            <div className="mt-4 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setInputMode(null)}
                className="min-h-10 rounded-full border border-slate-300 bg-white px-4 font-display text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="btn-water inline-flex min-h-10 items-center gap-1.5 rounded-full bg-gradient-to-r from-[#094382] to-[#0284C7] px-5 font-display text-xs font-semibold text-white cursor-pointer"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Simpan Pesanan</span>
              </button>
            </div>
          </form>
        )}

        {/* Secondary Utility Bar (Backup / Restore / WA Copy / Clear) */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#CBE3FA] bg-white/90 px-4 py-3 text-xs">
          <p className="font-sans text-slate-600">
            Data tersimpan di browser perangkat ini. Gunakan{' '}
            <strong className="text-[#062A56]">Unduh Excel (.xlsx)</strong> untuk diunggah ke
            folder Drive Anda atau <strong className="text-[#062A56]">Cadangan (.json)</strong>{' '}
            untuk memindahkan data antar laptop dan HP.
          </p>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopySummary}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#96C3F0] bg-[#F8FBFF] px-3 font-display font-semibold text-[#062A56] hover:bg-[#EBF6FF] cursor-pointer"
            >
              {copiedSummary ? (
                <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
              )}
              <span>{copiedSummary ? 'Tersalin' : 'Salin Ringkasan WA'}</span>
            </button>

            <button
              type="button"
              onClick={() => exportAdminJsonBackup(orders)}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#96C3F0] bg-[#F8FBFF] px-3 font-display font-semibold text-[#062A56] hover:bg-[#EBF6FF] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
              <span>Cadangan</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#96C3F0] bg-[#F8FBFF] px-3 font-display font-semibold text-[#062A56] hover:bg-[#EBF6FF] cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
              <span>Pulihkan</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleImportJson}
              className="hidden"
            />

            {orders.length > 0 && (
              <button
                type="button"
                onClick={() => setConfirmDelete({ kind: 'all' })}
                className="inline-flex min-h-9 items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-3 font-display font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Kosongkan</span>
              </button>
            )}
          </div>
        </div>

        {/* 4 SOP Tabs */}
        <div className="mt-6 flex gap-2 overflow-x-auto pb-1">
          {(
            [
              { id: 'log', label: 'Log Pesanan', icon: Layers, count: orders.length },
              { id: 'bahan', label: 'Rekap per Bahan', icon: BarChart3, count: SOP_MATERIALS.length },
              { id: 'model', label: 'Rekap per Model', icon: ShieldCheck, count: SOP_MODELS.length },
              { id: 'audit', label: 'Audit Pembayaran', icon: Wallet, count: pendingVerificationCount },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-4 py-2 font-display text-sm font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  active
                    ? 'border-[#094382] bg-[#062A56] text-white shadow-sm'
                    : 'border-[#B8D6F5] bg-white text-[#062A56] hover:border-[#0284C7] hover:bg-[#EFF7FF]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs tabular-nums ${
                    active ? 'bg-white/20 text-white' : 'bg-[#EFF7FF] text-[#094382]'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: LOG PESANAN (ORDERS) */}
        {activeTab === 'log' && (
          <div className="mt-5 space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative w-full sm:max-w-xs">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari kode, nama, WA, kota, bahan..."
                  className="min-h-10 w-full rounded-full border border-[#A8CEF5] bg-white pl-9 pr-4 text-sm text-slate-900 focus:border-[#094382] focus:outline-none focus:ring-2 focus:ring-[#094382]/20"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={filterPayment}
                  onChange={(e) => setFilterPayment(e.target.value as 'Semua' | PaymentStatusType)}
                  aria-label="Filter status bayar"
                  className="min-h-10 rounded-full border border-[#A8CEF5] bg-white px-3.5 text-xs font-medium text-[#062A56]"
                >
                  <option value="Semua">Semua Status Bayar</option>
                  {PAYMENT_STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                <select
                  value={filterShipping}
                  onChange={(e) =>
                    setFilterShipping(e.target.value as 'Semua' | ShippingStatusType)
                  }
                  aria-label="Filter status kirim"
                  className="min-h-10 rounded-full border border-[#A8CEF5] bg-white px-3.5 text-xs font-medium text-[#062A56]"
                >
                  <option value="Semua">Semua Status Kirim</option>
                  {SHIPPING_STATUS_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#96C3F0] bg-white p-10 text-center">
                <FileSpreadsheet className="mx-auto h-10 w-10 text-[#0284C7]" aria-hidden="true" />
                <h3 className="mt-3 font-display text-lg font-bold text-[#062A56]">
                  {orders.length === 0
                    ? 'Belum ada data pesanan tercatat'
                    : 'Tidak ada pesanan yang cocok dengan filter'}
                </h3>
                <p className="mx-auto mt-1.5 max-w-md font-sans text-sm text-slate-600">
                  {orders.length === 0
                    ? 'Pesanan dari keranjang website akan masuk otomatis di sini. Anda juga bisa menempel struk pesanan dari WhatsApp atau mengisi manual.'
                    : 'Coba ubah kata kunci pencarian atau filter status bayar dan kirim.'}
                </p>
                {orders.length === 0 && (
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setInputMode('wa')}
                      className="btn-water inline-flex min-h-10 items-center gap-1.5 rounded-full bg-[#094382] px-4 font-display text-xs font-semibold text-white cursor-pointer"
                    >
                      <ClipboardPaste className="h-4 w-4" aria-hidden="true" />
                      <span>Tempel Pesan WhatsApp</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setInputMode('manual')}
                      className="btn-water inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#96C3F0] bg-white px-4 font-display text-xs font-semibold text-[#062A56] hover:bg-[#EFF7FF] cursor-pointer"
                    >
                      <Plus className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
                      <span>Input Manual</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('produk')}
                      className="btn-water inline-flex min-h-10 items-center gap-1.5 rounded-full border border-[#96C3F0] bg-white px-4 font-display text-xs font-semibold text-[#062A56] hover:bg-[#EFF7FF] cursor-pointer"
                    >
                      <span>Buka Katalog Produk</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                {/* Desktop / Tablet Table */}
                <div className="hidden overflow-x-auto rounded-2xl border border-[#B8D6F5] bg-white shadow-xs md:block">
                  <table className="w-full min-w-[1040px] border-collapse text-left text-xs">
                    <thead className="bg-[#062A56] font-display text-[11px] font-semibold uppercase tracking-wide text-white">
                      <tr>
                        <th className="px-3.5 py-3.5">Tanggal</th>
                        <th className="px-3.5 py-3.5">Kode Order</th>
                        <th className="px-3.5 py-3.5">Pelanggan / WA</th>
                        <th className="px-3.5 py-3.5">Alamat/Kota</th>
                        <th className="px-3.5 py-3.5">Model</th>
                        <th className="px-3.5 py-3.5">Bahan</th>
                        <th className="px-3.5 py-3.5">Ukuran</th>
                        <th className="px-3.5 py-3.5 text-center">Qty</th>
                        <th className="px-3.5 py-3.5 text-right">Total Harga</th>
                        <th className="px-3.5 py-3.5">Status Bayar</th>
                        <th className="px-3.5 py-3.5">Status Kirim</th>
                        <th className="px-3.5 py-3.5 text-center">Hapus</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 font-sans">
                      {filteredOrders.map((o) => (
                        <tr key={o.id} className="hover:bg-[#F3F9FF]">
                          <td className="px-3.5 py-3 whitespace-nowrap tabular-nums text-slate-700">
                            {formatShortIdDate(o.orderDate)}
                          </td>
                          <td className="px-3.5 py-3 font-mono font-semibold text-[#062A56] whitespace-nowrap">
                            <div>{o.orderCode}</div>
                            <div className="font-sans text-[10px] font-normal text-slate-500">
                              {o.source}
                            </div>
                          </td>
                          <td className="px-3.5 py-3">
                            <div className="font-display font-semibold text-[#062A56]">
                              {o.customerName}
                            </div>
                            <div className="tabular-nums text-[11px] text-slate-600">
                              {o.customerPhone}
                            </div>
                          </td>
                          <td className="px-3.5 py-3 text-slate-700 max-w-[180px]">
                            {o.addressCity}
                          </td>
                          <td className="px-3.5 py-3 font-medium text-[#062A56] whitespace-nowrap">
                            {o.model}
                          </td>
                          <td className="px-3.5 py-3 font-semibold text-[#094382] whitespace-nowrap">
                            {o.material}
                          </td>
                          <td className="px-3.5 py-3 text-slate-700 whitespace-nowrap">
                            {o.sizeLabel}
                          </td>
                          <td className="px-3.5 py-3 text-center font-display font-semibold tabular-nums text-[#062A56]">
                            {o.qty}
                          </td>
                          <td className="px-3.5 py-3 text-right font-display font-bold tabular-nums text-[#094382] whitespace-nowrap">
                            {formatRupiah(o.totalPrice)}
                          </td>
                          <td className="px-3.5 py-3">
                            <select
                              value={o.paymentStatus}
                              onChange={(e) => {
                                const nextStatus = e.target.value as PaymentStatusType;
                                if (nextStatus === 'Lunas') {
                                  handleMarkPaid(o.id);
                                } else {
                                  handleUpdateOrder(o.id, { paymentStatus: nextStatus });
                                }
                              }}
                              className={`min-h-8 rounded-full border px-2.5 text-[11px] font-semibold cursor-pointer ${PAYMENT_BADGE_CLASS[o.paymentStatus]}`}
                            >
                              {PAYMENT_STATUS_OPTIONS.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-3.5 py-3">
                            <select
                              value={o.shippingStatus}
                              onChange={(e) =>
                                handleUpdateOrder(o.id, {
                                  shippingStatus: e.target.value as ShippingStatusType,
                                })
                              }
                              className={`min-h-8 rounded-full border px-2.5 text-[11px] font-semibold cursor-pointer ${SHIPPING_BADGE_CLASS[o.shippingStatus]}`}
                            >
                              {SHIPPING_STATUS_OPTIONS.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="px-3.5 py-3 text-center">
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmDelete({ kind: 'one', id: o.id, code: o.orderCode })
                              }
                              aria-label={`Hapus ${o.orderCode}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Stacked Cards */}
                <div className="space-y-3 md:hidden">
                  {filteredOrders.map((o) => (
                    <article
                      key={o.id}
                      className="rounded-2xl border border-[#BAE6FD] bg-white p-4 shadow-xs space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-mono text-xs font-bold text-[#062A56]">
                            {o.orderCode}
                          </div>
                          <div className="font-sans text-[11px] text-slate-500">
                            {formatShortIdDate(o.orderDate)} · {o.source}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setConfirmDelete({ kind: 'one', id: o.id, code: o.orderCode })
                          }
                          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                          aria-label={`Hapus ${o.orderCode}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="text-xs space-y-1">
                        <div className="font-display text-sm font-bold text-[#062A56]">
                          {o.customerName}{' '}
                          <span className="font-sans text-xs font-normal text-slate-600 tabular-nums">
                            ({o.customerPhone})
                          </span>
                        </div>
                        <div className="text-slate-600">{o.addressCity}</div>
                        <div className="font-semibold text-[#094382]">
                          {o.model} · Bahan {o.material} · {o.sizeLabel} ({o.qty} unit)
                        </div>
                        <div className="font-display text-base font-extrabold tabular-nums text-[#062A56]">
                          {formatRupiah(o.totalPrice)}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <select
                          value={o.paymentStatus}
                          onChange={(e) => {
                            const nextStatus = e.target.value as PaymentStatusType;
                            if (nextStatus === 'Lunas') {
                              handleMarkPaid(o.id);
                            } else {
                              handleUpdateOrder(o.id, { paymentStatus: nextStatus });
                            }
                          }}
                          className={`min-h-9 rounded-full border px-2.5 text-xs font-semibold ${PAYMENT_BADGE_CLASS[o.paymentStatus]}`}
                        >
                          {PAYMENT_STATUS_OPTIONS.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                        <select
                          value={o.shippingStatus}
                          onChange={(e) =>
                            handleUpdateOrder(o.id, {
                              shippingStatus: e.target.value as ShippingStatusType,
                            })
                          }
                          className={`min-h-9 rounded-full border px-2.5 text-xs font-semibold ${SHIPPING_BADGE_CLASS[o.shippingStatus]}`}
                        >
                          {SHIPPING_STATUS_OPTIONS.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>
                    </article>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* TAB 2: REKAP PER BAHAN */}
        {activeTab === 'bahan' && (
          <div className="mt-5 rounded-2xl border border-[#B8D6F5] bg-white p-5 shadow-xs sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold text-[#062A56]">
                  Rekap per Bahan (A8, A12, A15, A20, Semi Karet, Orchid)
                </h2>
                <p className="mt-0.5 font-sans text-xs text-slate-600">
                  Mengetahui bahan paling diminati untuk perencanaan stok terpal.
                </p>
              </div>
              <div className="font-display text-sm font-bold tabular-nums text-[#094382]">
                Total Omzet: {formatRupiah(totalRevenue)}
              </div>
            </div>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[540px] border-collapse text-left text-sm">
                <thead className="bg-[#062A56] font-display text-xs font-semibold uppercase tracking-wide text-white">
                  <tr>
                    <th className="px-4 py-3">Jenis Bahan</th>
                    <th className="px-4 py-3 text-center">Jumlah Terjual</th>
                    <th className="px-4 py-3 text-right">Total Omzet</th>
                    <th className="px-4 py-3 w-48">Porsi Penjualan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {materialRecap.map((row) => (
                    <tr key={row.material} className="hover:bg-[#F3F9FF]">
                      <td className="px-4 py-3.5 font-display font-bold text-[#062A56]">
                        {row.material}
                      </td>
                      <td className="px-4 py-3.5 text-center font-display font-semibold tabular-nums text-slate-800">
                        {row.qtySold} unit
                      </td>
                      <td className="px-4 py-3.5 text-right font-display font-bold tabular-nums text-[#094382]">
                        {formatRupiah(row.totalRevenue)}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-sky-100">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#094382] to-[#0284C7] transition-all"
                              style={{ width: `${Math.min(100, row.sharePercent)}%` }}
                            />
                          </div>
                          <span className="w-12 text-right font-sans text-xs font-semibold tabular-nums text-slate-700">
                            {row.sharePercent.toFixed(1)}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-[#EFF7FF] font-display font-bold text-[#062A56]">
                    <td className="px-4 py-3">TOTAL</td>
                    <td className="px-4 py-3 text-center tabular-nums">{totalUnits} unit</td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {formatRupiah(totalRevenue)}
                    </td>
                    <td className="px-4 py-3 text-right text-xs tabular-nums">
                      {totalRevenue > 0 ? '100.0%' : '0.0%'}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: REKAP PER MODEL */}
        {activeTab === 'model' && (
          <div className="mt-5 rounded-2xl border border-[#B8D6F5] bg-white p-5 shadow-xs sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold text-[#062A56]">
                  Rekap per Model Kolam (Persegi, Bulat, Tanpa Rangka)
                </h2>
                <p className="mt-0.5 font-sans text-xs text-slate-600">
                  Melihat tren kebutuhan bentuk kolam dari pelanggan.
                </p>
              </div>
              <div className="font-display text-sm font-bold tabular-nums text-[#094382]">
                Total Unit: {totalUnits} unit
              </div>
            </div>

            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[540px] border-collapse text-left text-sm">
                <thead className="bg-[#062A56] font-display text-xs font-semibold uppercase tracking-wide text-white">
                  <tr>
                    <th className="px-4 py-3">Model Kolam</th>
                    <th className="px-4 py-3 text-center">Jumlah Unit</th>
                    <th className="px-4 py-3 w-56">Persentase Kontribusi</th>
                    <th className="px-4 py-3 text-right">Total Omzet</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {modelRecap.map((row) => (
                    <tr key={row.model} className="hover:bg-[#F3F9FF]">
                      <td className="px-4 py-3.5 font-display font-bold text-[#062A56]">
                        {row.model}
                      </td>
                      <td className="px-4 py-3.5 text-center font-display font-semibold tabular-nums text-slate-800">
                        {row.unitCount} unit
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-sky-100">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#0284C7] to-[#062A56] transition-all"
                              style={{ width: `${Math.min(100, row.contributionPercent)}%` }}
                            />
                          </div>
                          <span className="w-12 text-right font-sans text-xs font-semibold tabular-nums text-slate-700">
                            {row.contributionPercent.toFixed(1)}%
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-right font-display font-bold tabular-nums text-[#094382]">
                        {formatRupiah(row.totalRevenue)}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-[#EFF7FF] font-display font-bold text-[#062A56]">
                    <td className="px-4 py-3">TOTAL</td>
                    <td className="px-4 py-3 text-center tabular-nums">{totalUnits} unit</td>
                    <td className="px-4 py-3 text-right text-xs tabular-nums">
                      {totalUnits > 0 ? '100.0%' : '0.0%'}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums">
                      {formatRupiah(totalRevenue)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: AUDIT PEMBAYARAN */}
        {activeTab === 'audit' && (
          <div className="mt-5 rounded-2xl border border-[#B8D6F5] bg-white p-5 shadow-xs sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-bold text-[#062A56]">
                  Audit Pembayaran &amp; Verifikasi Lunas
                </h2>
                <p className="mt-0.5 font-sans text-xs text-slate-600">
                  Isi tanggal transfer dan nominal masuk untuk memastikan setiap pesanan yang
                  diproses sudah lunas.
                </p>
              </div>
              <div className="font-display text-xs font-semibold tabular-nums text-slate-700">
                Masuk: <span className="text-emerald-700">{formatRupiah(totalPaid)}</span> / Tagihan:{' '}
                <span className="text-[#094382]">{formatRupiah(totalRevenue)}</span>
              </div>
            </div>

            {paymentAudit.length === 0 ? (
              <div className="mt-6 rounded-xl border border-dashed border-[#96C3F0] p-8 text-center text-sm text-slate-600">
                Belum ada transaksi untuk diaudit.
              </div>
            ) : (
              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[820px] border-collapse text-left text-xs">
                  <thead className="bg-[#062A56] font-display text-[11px] font-semibold uppercase tracking-wide text-white">
                    <tr>
                      <th className="px-3.5 py-3">Tanggal Transfer</th>
                      <th className="px-3.5 py-3">Kode Order</th>
                      <th className="px-3.5 py-3">Pelanggan</th>
                      <th className="px-3.5 py-3 text-right">Nominal Tagihan</th>
                      <th className="px-3.5 py-3 text-right">Nominal Masuk</th>
                      <th className="px-3.5 py-3 text-right">Selisih</th>
                      <th className="px-3.5 py-3">Status Verifikasi</th>
                      <th className="px-3.5 py-3 text-right">Aksi Cepat</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 font-sans">
                    {paymentAudit.map((row) => (
                      <tr key={row.id} className="hover:bg-[#F3F9FF]">
                        <td className="px-3.5 py-3">
                          <input
                            type="date"
                            value={row.transferDate}
                            onChange={(e) =>
                              handleUpdateOrder(row.id, { transferDate: e.target.value })
                            }
                            aria-label={`Tanggal transfer ${row.orderCode}`}
                            className="min-h-8 rounded-md border border-[#A8CEF5] bg-white px-2 text-xs text-slate-900"
                          />
                        </td>
                        <td className="px-3.5 py-3 font-mono font-semibold text-[#062A56] whitespace-nowrap">
                          {row.orderCode}
                        </td>
                        <td className="px-3.5 py-3 text-slate-700">{row.customerName}</td>
                        <td className="px-3.5 py-3 text-right font-display font-semibold tabular-nums text-[#062A56] whitespace-nowrap">
                          {formatRupiah(row.billedAmount)}
                        </td>
                        <td className="px-3.5 py-3 text-right">
                          <input
                            type="number"
                            min={0}
                            value={row.paidAmount}
                            onChange={(e) => {
                              const val = Math.max(0, Number(e.target.value) || 0);
                              handleUpdateOrder(row.id, {
                                paidAmount: val,
                                transferDate:
                                  val > 0 && !row.transferDate ? getTodayIso() : row.transferDate,
                              });
                            }}
                            aria-label={`Nominal masuk ${row.orderCode}`}
                            className="min-h-8 w-28 rounded-md border border-[#A8CEF5] bg-white px-2 text-right text-xs font-semibold tabular-nums text-slate-900"
                          />
                        </td>
                        <td
                          className={`px-3.5 py-3 text-right font-display font-semibold tabular-nums whitespace-nowrap ${
                            row.difference > 0 ? 'text-rose-700' : 'text-emerald-700'
                          }`}
                        >
                          {formatRupiah(row.difference)}
                        </td>
                        <td className="px-3.5 py-3">
                          <span
                            className={`inline-flex rounded-full border px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap ${VERIFY_BADGE_CLASS[row.verificationStatus]}`}
                          >
                            {row.verificationStatus}
                          </span>
                        </td>
                        <td className="px-3.5 py-3 text-right">
                          {row.verificationStatus !== 'Lunas Terverifikasi' ? (
                            <button
                              type="button"
                              onClick={() => handleMarkPaid(row.id)}
                              className="inline-flex min-h-8 items-center gap-1 rounded-full bg-emerald-600 px-3 font-display text-[11px] font-semibold text-white hover:bg-emerald-700 whitespace-nowrap cursor-pointer"
                            >
                              <Check className="h-3 w-3" aria-hidden="true" />
                              <span>Tandai Lunas</span>
                            </button>
                          ) : (
                            <span className="font-sans text-[11px] font-medium text-emerald-700">
                              Selesai
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Custom In-App Confirmation Modal (No window.confirm) */}
      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#052347]/65 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setConfirmDelete(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-[#BAE6FD] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display text-lg font-bold text-[#062A56]">
              {confirmDelete.kind === 'all'
                ? 'Kosongkan semua data pesanan?'
                : `Hapus pesanan ${confirmDelete.code}?`}
            </h3>
            <p className="mt-2 font-sans text-sm leading-relaxed text-slate-600">
              {confirmDelete.kind === 'all'
                ? `Tindakan ini akan menghapus ${orders.length} baris catatan pesanan di perangkat ini. Pastikan Anda sudah mengunduh file Excel (.xlsx) atau cadangan (.json) terlebih dahulu.`
                : 'Baris pesanan ini akan dihapus dari Log Pesanan, Rekap per Bahan, Rekap per Model, dan Audit Pembayaran.'}
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="min-h-10 rounded-full border border-slate-300 bg-white px-4 font-display text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="min-h-10 rounded-full bg-rose-600 px-4 font-display text-xs font-semibold text-white hover:bg-rose-700 cursor-pointer"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
