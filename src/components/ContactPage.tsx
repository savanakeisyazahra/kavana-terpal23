import {
  AlertCircle,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Headset,
  MapPin,
  MessageCircle,
  PackageX,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  Truck,
  Upload,
  UserCheck,
  Wrench,
  X,
  ZoomIn,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { ChangeEvent, DragEvent, FormEvent, useEffect, useRef, useState } from 'react';
import {
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
  TIKTOK_HANDLE,
  TIKTOK_URL,
  WHATSAPP_DISPLAY,
  WHATSAPP_NUMBER,
  WHATSAPP_URL,
  WORKSHOP_ADDRESS,
} from '../data/catalog';

type ContactTab = 'komplain' | 'konsultasi';
type ComplaintCategoryId = 'produk' | 'kelengkapan' | 'pelayanan' | 'pengiriman' | 'lainnya';

interface UploadedProofPhoto {
  id: string;
  name: string;
  sizeLabel: string;
  dataUrl: string;
}

interface SubmittedComplaintTicket {
  ticketCode: string;
  submittedAt: string;
  complaintDate: string;
  purchaseDate: string;
  categoryLabel: string;
  reason: string;
  resolution: string;
  productName: string;
  rating: number;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  receiptCode: string;
  detail: string;
  photos: UploadedProofPhoto[];
  whatsappText: string;
}

const COMPLAINT_CATEGORIES: {
  id: ComplaintCategoryId;
  label: string;
  shortDesc: string;
  icon: typeof PackageX;
}[] = [
  {
    id: 'produk',
    label: 'Kendala Produk',
    shortDesc: 'Rembes, ukuran salah, bahan cacat',
    icon: PackageX,
  },
  {
    id: 'kelengkapan',
    label: 'Barang Kurang',
    shortDesc: 'Rangka, talang, drain, tali kurang',
    icon: Wrench,
  },
  {
    id: 'pelayanan',
    label: 'Pelayanan & Teknisi',
    shortDesc: 'Respon admin, pasang, sikap layanan',
    icon: UserCheck,
  },
  {
    id: 'pengiriman',
    label: 'Pengiriman & Kargo',
    shortDesc: 'Terlambat, paket rusak di jalan',
    icon: Truck,
  },
  {
    id: 'lainnya',
    label: 'Keluhan Lainnya',
    shortDesc: 'Kendala lain atau masukan toko',
    icon: Sparkles,
  },
];

const REASONS_BY_CATEGORY: Record<ComplaintCategoryId, string[]> = {
  produk: [
    'Sambungan press pemanas rembes / bocor',
    'Ukuran kolam / terpal tidak sesuai pesanan',
    'Jenis bahan atau warna tidak sesuai',
    'Terpal berlubang / sobek saat diterima',
  ],
  kelengkapan: [
    'Rangka wiremesh / karpet talang kurang',
    'Set central drain PVC belum disertakan',
    'Ring mata ayam atau tali tepi kurang',
    'Item tambahan dalam nota belum terkirim',
  ],
  pelayanan: [
    'Pemasangan di lokasi kurang rapi / belum tuntas',
    'Jadwal kedatangan tim / respon admin terlambat',
    'Informasi layanan kurang jelas atau kurang ramah',
    'Kesalahan pencatatan pesanan oleh admin',
  ],
  pengiriman: [
    'Paket terlambat melewati estimasi kirim',
    'Kemasan / terpal rusak akibat pengiriman',
    'Salah kirim alamat atau salah varian unit',
    'Kendala konfirmasi resi kargo luar kota',
  ],
  lainnya: [
    'Konsultasi kendala teknis pemakaian awal kolam',
    'Permintaan pengecekan ulang kondisi terpal',
    'Kritik, saran & masukan peningkatan layanan',
  ],
};

const PRODUCT_OPTIONS = [
  'Kolam Bulat Semikaret Full Set Wiremesh',
  'Kolam Bulat Orchid Full Set Wiremesh',
  'Kolam Bulat Tanpa Rangka + Karpet Talang',
  'Kolam Bulat Saja (Terpal Kolam Bulat)',
  'Kolam Terpal Kotak (A12 / A15 / A20 / Semikaret / Orchid)',
  'Terpal Lembaran Press Custom & Penutup',
  'Rangka Wiremesh / Karpet Talang / Central Drain',
  'Pelayanan Admin / Jasa Pemasangan / Pengiriman',
] as const;

const RESOLUTION_OPTIONS = [
  'Service / Perbaikan Garansi Workshop',
  'Kirim Ulang Bagian Kurang / Tukar Unit Baru',
  'Pengembalian Dana Sebagian / Penuh (Refund)',
  'Kunjungan / Penanganan Teknisi ke Lokasi',
  'Evaluasi Pelayanan & Tindak Lanjut CS',
] as const;

const MAX_PHOTOS = 4;
const TICKETS_STORAGE_KEY = 'kavana_cs_tickets_v1';

function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatReadableDate(iso: string): string {
  if (!iso) return '-';
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  const dt = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  return dt.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function compressImageToDataUrl(file: File): Promise<UploadedProofPhoto> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = () => {
      const rawUrl = String(reader.result ?? '');
      const img = new Image();
      img.onload = () => {
        const maxSide = 880;
        let targetW = img.width;
        let targetH = img.height;
        if (targetW > maxSide || targetH > maxSide) {
          if (targetW >= targetH) {
            targetH = Math.round((targetH * maxSide) / targetW);
            targetW = maxSide;
          } else {
            targetW = Math.round((targetW * maxSide) / targetH);
            targetH = maxSide;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            name: file.name,
            sizeLabel: formatFileSize(file.size),
            dataUrl: rawUrl,
          });
          return;
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        const compressedUrl = canvas.toDataURL('image/jpeg', 0.78);
        resolve({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          name: file.name,
          sizeLabel: formatFileSize(file.size),
          dataUrl: compressedUrl,
        });
      };
      img.onerror = () => {
        resolve({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          name: file.name,
          sizeLabel: formatFileSize(file.size),
          dataUrl: rawUrl,
        });
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}

export function ContactPage() {
  const [activeTab, setActiveTab] = useState<ContactTab>('komplain');
  const shouldReduceMotion = useReducedMotion();

  // State Pusat Komplain Pelanggan ala Shopee
  const [complaintCategory, setComplaintCategory] = useState<ComplaintCategoryId>('produk');
  const [complaintReason, setComplaintReason] = useState<string>(REASONS_BY_CATEGORY.produk[0]);
  const [resolutionType, setResolutionType] = useState<string>(RESOLUTION_OPTIONS[0]);
  const [complaintDate, setComplaintDate] = useState<string>(getTodayIsoDate);
  const [purchaseDate, setPurchaseDate] = useState<string>('');
  const [complainantName, setComplainantName] = useState('');
  const [complainantPhone, setComplainantPhone] = useState('');
  const [complainantAddress, setComplainantAddress] = useState('');
  const [receiptCode, setReceiptCode] = useState('');
  const [complaintProduct, setComplaintProduct] = useState<string>(PRODUCT_OPTIONS[0]);
  const [serviceRating, setServiceRating] = useState<number>(0);
  const [complaintDetail, setComplaintDetail] = useState('');
  const [proofPhotos, setProofPhotos] = useState<UploadedProofPhoto[]>([]);
  const [photoError, setPhotoError] = useState('');
  const [isDraggingPhoto, setIsDraggingPhoto] = useState(false);
  const [lightboxPhoto, setLightboxPhoto] = useState<UploadedProofPhoto | null>(null);
  const [complaintError, setComplaintError] = useState('');
  const [submittedTicket, setSubmittedTicket] = useState<SubmittedComplaintTicket | null>(null);
  const [copiedTicketText, setCopiedTicketText] = useState(false);
  const [ticketHistory, setTicketHistory] = useState<SubmittedComplaintTicket[]>(() => {
    try {
      const saved = window.localStorage.getItem(TICKETS_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as SubmittedComplaintTicket[]) : [];
    } catch {
      return [];
    }
  });

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // State Formulir Konsultasi Pemesanan Cepat
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [pondNeed, setPondNeed] = useState('Kolam Bulat Orchid D3 Full Set');
  const [message, setMessage] = useState('');
  const [preparedOrderLink, setPreparedOrderLink] = useState<string | null>(null);
  const [orderError, setOrderError] = useState('');

  useEffect(() => {
    try {
      window.localStorage.setItem(TICKETS_STORAGE_KEY, JSON.stringify(ticketHistory.slice(0, 5)));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [ticketHistory]);

  useEffect(() => {
    if (!lightboxPhoto) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxPhoto(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxPhoto]);

  const handleCategoryChange = (catId: ComplaintCategoryId) => {
    setComplaintCategory(catId);
    setComplaintReason(REASONS_BY_CATEGORY[catId][0]);
    if (catId === 'pelayanan' || catId === 'pengiriman') {
      setComplaintProduct('Pelayanan Admin / Jasa Pemasangan / Pengiriman');
    } else if (complaintProduct === 'Pelayanan Admin / Jasa Pemasangan / Pengiriman') {
      setComplaintProduct(PRODUCT_OPTIONS[0]);
    }
    setSubmittedTicket(null);
  };

  const processFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setPhotoError('');

    const remainingSlots = MAX_PHOTOS - proofPhotos.length;
    if (remainingSlots <= 0) {
      setPhotoError(`Maksimal ${MAX_PHOTOS} foto bukti dapat dilampirkan per komplain.`);
      return;
    }

    const incoming = Array.from(fileList).slice(0, remainingSlots);
    const validFiles: File[] = [];
    for (const file of incoming) {
      if (!file.type.startsWith('image/')) {
        setPhotoError('Hanya file gambar (JPG, PNG, WEBP) yang dapat diunggah.');
        continue;
      }
      if (file.size > 10 * 1024 * 1024) {
        setPhotoError('Ukuran maksimal per foto adalah 10 MB.');
        continue;
      }
      validFiles.push(file);
    }

    if (validFiles.length === 0) return;

    try {
      const processed = await Promise.all(validFiles.map(compressImageToDataUrl));
      setProofPhotos((prev) => [...prev, ...processed].slice(0, MAX_PHOTOS));
    } catch {
      setPhotoError('Sebagian foto gagal diproses. Silakan pilih ulang gambar.');
    }
  };

  const handleFileInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    processFiles(e.target.files);
    e.target.value = '';
  };

  const handleDropPhotos = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingPhoto(false);
    processFiles(e.dataTransfer.files);
  };

  const handleRemovePhoto = (id: string) => {
    setProofPhotos((prev) => prev.filter((p) => p.id !== id));
    setPhotoError('');
  };

  const handleComplaintSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (
      !complaintDate ||
      !complainantName.trim() ||
      !complainantPhone.trim() ||
      !complaintDetail.trim()
    ) {
      setComplaintError(
        'Mohon lengkapi tanggal komplain, nama lengkap, nomor WhatsApp, dan uraian keluhan.'
      );
      return;
    }
    setComplaintError('');

    const now = new Date();
    const dateCode = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
      now.getDate()
    ).padStart(2, '0')}`;
    const ticketCode = `KT-CS-${dateCode}-${Math.floor(1000 + Math.random() * 9000)}`;
    const categoryObj =
      COMPLAINT_CATEGORIES.find((c) => c.id === complaintCategory) ?? COMPLAINT_CATEGORIES[0];

    const photoSummaryLine =
      proofPhotos.length > 0
        ? `${proofPhotos.length} foto bukti dilampirkan (${proofPhotos
            .map((p) => p.name)
            .join(', ')}) — foto dikirim langsung di chat WA ini`
        : 'Belum ada foto diunggah di formulir (bisa menyusul di chat WA)';

    const whatsappText =
      `*PUSAT KOMPLAIN & RESOLUSI CS — KAVANA TERPAL*\n` +
      `================================\n` +
      `No. Tiket Komplain : #${ticketCode}\n` +
      `Tanggal Pengajuan  : ${formatReadableDate(complaintDate)}\n` +
      `Tanggal Beli/Terima: ${purchaseDate ? formatReadableDate(purchaseDate) : '-'}\n` +
      `--------------------------------\n` +
      `*KATEGORI & ALASAN KOMPLAIN*\n` +
      `Kategori Komplain  : ${categoryObj.label}\n` +
      `Alasan Spesifik    : ${complaintReason}\n` +
      `Produk / Layanan   : ${complaintProduct}\n` +
      `Solusi Diinginkan  : ${resolutionType}\n` +
      (serviceRating > 0 ? `Penilaian Awal     : ${serviceRating}/5 Bintang\n` : '') +
      `--------------------------------\n` +
      `*IDENTITAS PELANGGAN*\n` +
      `Nama Pelanggan     : ${complainantName.trim()}\n` +
      `No. WhatsApp       : ${complainantPhone.trim()}\n` +
      `Alamat / Kota      : ${complainantAddress.trim() || '-'}\n` +
      `No. Struk / Nota   : ${receiptCode.trim() || '-'}\n` +
      `--------------------------------\n` +
      `*URAIAN & BUKTI FOTO*\n` +
      `Keluhan Detail     : ${complaintDetail.trim()}\n` +
      `Bukti Foto Produk  : ${photoSummaryLine}\n` +
      `================================\n` +
      `Mohon bantuannya tim CS Kavana Terpal untuk pengecekan dan tindak lanjut tiket #${ticketCode}. Terima kasih.`;

    const newTicket: SubmittedComplaintTicket = {
      ticketCode,
      submittedAt: now.toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }) + ' WIB',
      complaintDate: formatReadableDate(complaintDate),
      purchaseDate: purchaseDate ? formatReadableDate(purchaseDate) : '-',
      categoryLabel: categoryObj.label,
      reason: complaintReason,
      resolution: resolutionType,
      productName: complaintProduct,
      rating: serviceRating,
      customerName: complainantName.trim(),
      customerPhone: complainantPhone.trim(),
      customerAddress: complainantAddress.trim() || '-',
      receiptCode: receiptCode.trim() || '-',
      detail: complaintDetail.trim(),
      photos: proofPhotos,
      whatsappText,
    };

    setSubmittedTicket(newTicket);
    setTicketHistory((prev) => [newTicket, ...prev].slice(0, 5));
    setCopiedTicketText(false);
  };

  const handleCopyTicket = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedTicketText(true);
      window.setTimeout(() => setCopiedTicketText(false), 1800);
    } catch {
      // Clipboard blocked fallback ignored
    }
  };

  const handleResetComplaintForm = () => {
    setSubmittedTicket(null);
    setComplaintDetail('');
    setProofPhotos([]);
    setPhotoError('');
    setServiceRating(0);
    setComplaintError('');
  };

  const handleOrderSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !city.trim()) {
      setOrderError('Mohon isi nama dan kota/kecamatan tujuan terlebih dahulu.');
      return;
    }
    setOrderError('');
    const text =
      `Halo Kavana Terpal, saya ingin konsultasi/memesan:\n` +
      `- Nama: ${name.trim()}\n` +
      `- Lokasi: ${city.trim()}\n` +
      `- Kebutuhan: ${pondNeed}\n` +
      (message.trim() ? `- Catatan: ${message.trim()}` : '');

    setPreparedOrderLink(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`);
  };

  const activeReasons = REASONS_BY_CATEGORY[complaintCategory];

  return (
    <section className="bg-water-surface py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <motion.p
            initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="inline-block font-editorial text-lg leading-snug tracking-[0.01em] text-[#0284C7] sm:text-xl text-water-interactive cursor-default"
          >
            Kontak Workshop &amp; Pusat Komplain Pelanggan
          </motion.p>
          <motion.h1
            initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            className="water-title-flow mt-1.5 text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl cursor-default"
          >
            Hubungi Kavana Terpal &amp; Pusat Komplain CS
          </motion.h1>
          <motion.p
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="copy-water-hover mt-2 font-sans text-base font-normal leading-relaxed text-slate-700"
          >
            Ajukan komplain produk, kelengkapan, pelayanan, maupun pengiriman lengkap dengan unggah
            foto bukti pelanggan atau konsultasi pemesanan langsung ke tim resmi kami.
          </motion.p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Kolom Kiri: Kontak CS Pengaduan & Detail Workshop */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-5 lg:col-span-5"
          >
            {/* Kartu Khusus Kontak CS Pengaduan & Garansi Service */}
            <div className="rounded-2xl border border-[#38BDF8] bg-gradient-to-br from-[#062A56] via-[#094382] to-[#0284C7] p-6 text-white shadow-lg shadow-[#094382]/20">
              <div className="flex items-start gap-3">
                <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 text-[#7DD3FC]">
                  <Headset className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <div className="font-display text-xs font-semibold uppercase tracking-wider text-[#7DD3FC]">
                    Pusat Resolusi &amp; Purna Jual
                  </div>
                  <h2 className="mt-0.5 font-display text-lg font-bold tracking-tight text-white">
                    Kontak CS Pengaduan &amp; Service
                  </h2>
                </div>
              </div>

              <p className="mt-3 font-sans text-xs leading-relaxed text-sky-100/95 sm:text-sm">
                Punya kendala produk terpal, kelengkapan kurang, pengalaman pelayanan, atau paket
                pengiriman? Unggah foto bukti dan pilih solusi yang Anda inginkan langsung di sini.
              </p>

              <div className="mt-4 space-y-2 rounded-xl bg-white/10 p-3.5 text-xs text-sky-100">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sky-200">Hotline CS WhatsApp</span>
                  <span className="font-display font-bold tabular-nums text-white">
                    {WHATSAPP_DISPLAY}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sky-200">Jam Respon CS</span>
                  <span className="font-medium text-white">Senin – Sabtu, 08.00 – 17.00 WIB</span>
                </div>
                <div className="flex items-center gap-1.5 pt-1 text-[#7DD3FC]">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Garansi service sambungan press, tukar unit &amp; tindak lanjut cepat</span>
                </div>
              </div>

              <a
                href={`${WHATSAPP_URL}?text=${encodeURIComponent(
                  'Halo CS Pengaduan Kavana Terpal, saya ingin menyampaikan komplain / pengajuan resolusi produk atau pelayanan.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-water mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-2.5 font-display text-xs font-semibold text-[#062A56] hover:bg-[#E0F2FE]"
              >
                <MessageCircle className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
                <span>Chat Langsung CS Pengaduan (WA)</span>
              </a>
            </div>

            {/* Kartu Info Bengkel & Sosial Media */}
            <div className="rounded-2xl border border-[#B8D6F5] bg-white p-6 shadow-sm space-y-5">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#094382]" aria-hidden="true" />
                <div>
                  <h2 className="water-heading-sharp text-sm font-bold uppercase tracking-wide">
                    Alamat Bengkel &amp; Service Center
                  </h2>
                  <p className="copy-water-hover mt-1 font-sans text-sm font-normal leading-relaxed text-slate-700">
                    {WORKSHOP_ADDRESS}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 border-t border-slate-100 pt-4">
                <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#094382]" aria-hidden="true" />
                <div>
                  <h2 className="water-heading-sharp text-sm font-bold uppercase tracking-wide">
                    WhatsApp Resmi · Kavana Terpal
                  </h2>
                  <a
                    href={`${WHATSAPP_URL}?text=${encodeURIComponent(
                      'Halo Kavana Terpal, saya ingin konsultasi mengenai kolam terpal.'
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="nav-water-link mt-1 inline-block font-display text-base font-semibold tabular-nums text-[#094382]"
                  >
                    {WHATSAPP_DISPLAY}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3 border-t border-slate-100 pt-4">
                <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#094382]" aria-hidden="true" />
                <div>
                  <h2 className="water-heading-sharp text-sm font-bold uppercase tracking-wide">
                    Jam Operasional
                  </h2>
                  <p className="copy-water-hover mt-1 font-sans text-sm font-normal leading-relaxed text-slate-700">
                    Senin – Sabtu: 08.00 – 17.00 WIB (Minggu janji temu khusus)
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 border-t border-slate-100 pt-4">
                <Truck className="mt-0.5 h-5 w-5 shrink-0 text-[#094382]" aria-hidden="true" />
                <div>
                  <h2 className="water-heading-sharp text-sm font-bold uppercase tracking-wide">
                    Area Layanan COD &amp; Pasang
                  </h2>
                  <p className="copy-water-hover mt-1 font-sans text-sm font-normal leading-relaxed text-slate-700">
                    Sukoharjo, Kota Solo, Karanganyar, Boyolali, Klaten, dan Sragen. Luar daerah
                    dikirim via kargo terpal lipat hemat ongkir.
                  </p>
                </div>
              </div>

              <div className="border-t border-slate-100 pt-4">
                <h2 className="water-heading-sharp text-sm font-bold uppercase tracking-wide">
                  Media Sosial Resmi
                </h2>
                <div className="mt-2.5 flex flex-col gap-2.5">
                  <a
                    href={INSTAGRAM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="nav-water-link inline-flex w-fit items-center gap-2.5 font-sans text-sm font-normal text-[#062A56]"
                  >
                    <svg
                      className="h-4 w-4 shrink-0 text-[#094382]"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                    </svg>
                    <span>
                      Instagram: <span className="font-display font-semibold">{INSTAGRAM_HANDLE}</span>
                    </span>
                  </a>

                  <a
                    href={TIKTOK_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="nav-water-link inline-flex w-fit items-center gap-2.5 font-sans text-sm font-normal text-[#062A56]"
                  >
                    <svg
                      className="h-4 w-4 shrink-0 text-[#094382]"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
                    </svg>
                    <span>
                      TikTok: <span className="font-display font-semibold">{TIKTOK_HANDLE}</span>
                    </span>
                  </a>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Kolom Kanan: Tab Pusat Komplain Pelanggan (Shopee-style) / Konsultasi Pemesanan */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-2xl border border-[#B8D6F5] bg-white p-6 sm:p-8 shadow-sm lg:col-span-7"
          >
            {/* Segmented Switcher */}
            <div
              role="tablist"
              aria-label="Jenis Formulir Kontak"
              className="grid grid-cols-1 gap-2 rounded-xl bg-[#EEF6FF] p-1.5 sm:grid-cols-2"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'komplain'}
                onClick={() => setActiveTab('komplain')}
                className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-4 py-2 font-display text-xs font-bold transition-all cursor-pointer sm:text-sm ${
                  activeTab === 'komplain'
                    ? 'bg-gradient-to-r from-[#094382] to-[#0284C7] text-white shadow-xs'
                    : 'text-[#062A56] hover:bg-white/70'
                }`}
              >
                <Wrench className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Pusat Komplain &amp; Pengajuan Solusi</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'konsultasi'}
                onClick={() => setActiveTab('konsultasi')}
                className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-4 py-2 font-display text-xs font-bold transition-all cursor-pointer sm:text-sm ${
                  activeTab === 'konsultasi'
                    ? 'bg-gradient-to-r from-[#094382] to-[#0284C7] text-white shadow-xs'
                    : 'text-[#062A56] hover:bg-white/70'
                }`}
              >
                <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Konsultasi &amp; Pemesanan Cepat</span>
              </button>
            </div>

            {activeTab === 'komplain' ? (
              <div className="mt-6">
                {submittedTicket ? (
                  /* Tampilan Tiket Pengajuan Komplain Pelanggan (Ala Shopee Resolution Center) */
                  <div className="space-y-5">
                    <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-4">
                      <div className="flex items-start gap-2.5 text-emerald-900">
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                        <div>
                          <div className="font-display text-sm font-bold">
                            Pengajuan Komplain #{submittedTicket.ticketCode} Berhasil Dibuat
                          </div>
                          <p className="mt-1 font-sans text-xs leading-relaxed text-emerald-900">
                            Kirim laporan ini ke WhatsApp CS Kavana Terpal.{' '}
                            {submittedTicket.photos.length > 0
                              ? 'Jangan lupa lampirkan kembali foto bukti produk yang sudah Anda pilih langsung di ruang chat WhatsApp.'
                              : 'Anda juga dapat menyertakan foto atau video tambahan saat chat dengan CS.'}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Alur Status Tiket (3 Langkah) */}
                    <div className="grid grid-cols-3 gap-2 rounded-xl border border-[#CBE3FA] bg-[#F8FBFF] p-3.5 text-center">
                      <div className="space-y-1">
                        <div className="mx-auto flex h-7 w-7 items-center justify-center rounded-full bg-[#094382] font-display text-xs font-bold text-white">
                          1
                        </div>
                        <div className="font-display text-[11px] font-bold text-[#062A56]">
                          Komplain Dibuat
                        </div>
                      </div>
                      <div className="space-y-1">
                        <div className="mx-auto flex h-7 w-7 items-center justify-center rounded-full border-2 border-[#0284C7] bg-white font-display text-xs font-bold text-[#0284C7]">
                          2
                        </div>
                        <div className="font-display text-[11px] font-semibold text-[#0284C7]">
                          Cek Foto &amp; CS
                        </div>
                      </div>
                      <div className="space-y-1 opacity-70">
                        <div className="mx-auto flex h-7 w-7 items-center justify-center rounded-full border border-slate-300 bg-white font-display text-xs font-bold text-slate-500">
                          3
                        </div>
                        <div className="font-display text-[11px] font-medium text-slate-600">
                          Proses Solusi
                        </div>
                      </div>
                    </div>

                    {/* Ringkasan Tiket & Foto Bukti Pelanggan */}
                    <div className="rounded-2xl border border-[#96C3F0] bg-[#F8FBFF] p-5 space-y-4">
                      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-dashed border-[#96C3F0] pb-3">
                        <div>
                          <div className="font-mono text-xs font-bold tabular-nums text-[#094382]">
                            #{submittedTicket.ticketCode}
                          </div>
                          <h3 className="mt-0.5 font-display text-base font-bold text-[#062A56]">
                            {submittedTicket.categoryLabel} · {submittedTicket.reason}
                          </h3>
                        </div>
                        <span className="font-sans text-xs font-medium text-slate-600 tabular-nums">
                          {submittedTicket.complaintDate} · {submittedTicket.submittedAt}
                        </span>
                      </div>

                      <dl className="grid grid-cols-1 gap-x-4 gap-y-2 text-xs sm:grid-cols-2">
                        <div>
                          <dt className="text-slate-500">Pelanggan</dt>
                          <dd className="font-semibold text-[#062A56]">
                            {submittedTicket.customerName} ({submittedTicket.customerPhone})
                          </dd>
                        </div>
                        <div>
                          <dt className="text-slate-500">No. Nota / Alamat</dt>
                          <dd className="font-medium text-[#062A56]">
                            {submittedTicket.receiptCode} · {submittedTicket.customerAddress}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-slate-500">Produk / Layanan Terkait</dt>
                          <dd className="font-semibold text-[#062A56]">
                            {submittedTicket.productName}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-slate-500">Solusi yang Diajukan</dt>
                          <dd className="font-semibold text-[#094382]">
                            {submittedTicket.resolution}
                          </dd>
                        </div>
                      </dl>

                      <div className="rounded-xl border border-sky-100 bg-white p-3.5 text-xs text-slate-700">
                        <div className="font-semibold text-[#062A56]">Uraian Keluhan:</div>
                        <p className="mt-1 leading-relaxed">{submittedTicket.detail}</p>
                        {submittedTicket.rating > 0 && (
                          <div className="mt-2 flex items-center gap-1 text-amber-600">
                            <span className="font-medium text-slate-600">Penilaian Awal:</span>
                            <span className="font-semibold tabular-nums">
                              {submittedTicket.rating}/5 Bintang
                            </span>
                          </div>
                        )}
                      </div>

                      {submittedTicket.photos.length > 0 && (
                        <div>
                          <div className="font-display text-xs font-bold uppercase tracking-wider text-[#0284C7]">
                            Bukti Foto Produk dari Pelanggan ({submittedTicket.photos.length} Foto)
                          </div>
                          <div className="mt-2 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                            {submittedTicket.photos.map((photo, idx) => (
                              <button
                                key={photo.id}
                                type="button"
                                onClick={() => setLightboxPhoto(photo)}
                                className="group relative aspect-square overflow-hidden rounded-xl border border-[#96C3F0] bg-white text-left cursor-pointer"
                              >
                                <img
                                  src={photo.dataUrl}
                                  alt={`Bukti foto komplain ${idx + 1}: ${photo.name}`}
                                  className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                                />
                                <span className="absolute right-1.5 top-1.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#062A56]/75 text-white">
                                  <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="space-y-2.5">
                      <a
                        href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                          submittedTicket.whatsappText
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-water inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#094382] via-[#0B5BB5] to-[#0284C7] px-6 py-3 font-display text-sm font-semibold text-white shadow-md cursor-pointer"
                      >
                        <MessageCircle className="h-4 w-4" aria-hidden="true" />
                        <span>Kirim Laporan Komplain ke WhatsApp CS</span>
                      </a>

                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <button
                          type="button"
                          onClick={() => handleCopyTicket(submittedTicket.whatsappText)}
                          className="btn-water inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-[#96C3F0] bg-white px-4 py-2 font-display text-xs font-semibold text-[#062A56] hover:bg-[#EBF6FF] cursor-pointer"
                        >
                          {copiedTicketText ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                              <span>Teks Komplain Tersalin</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
                              <span>Salin Teks Komplain</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={handleResetComplaintForm}
                          className="btn-water min-h-10 rounded-full border border-[#96C3F0] bg-white px-4 py-2 font-display text-xs font-semibold text-[#062A56] hover:bg-[#EBF6FF] cursor-pointer"
                        >
                          Buat Pengajuan Komplain Baru
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Formulir Pusat Komplain ala Shopee */
                  <div>
                    <h2 className="water-heading-sharp text-xl font-bold tracking-tight">
                      Pusat Komplain Produk, Pelayanan &amp; Pengiriman
                    </h2>
                    <p className="copy-water-hover mt-1 font-sans text-sm font-normal leading-relaxed text-slate-600">
                      Pilih kategori kendala, alasan spesifik, unggah foto produk/paket yang
                      bermasalah, dan tentukan solusi yang Anda inginkan.
                    </p>

                    <form onSubmit={handleComplaintSubmit} className="mt-6 space-y-5">
                      {complaintError && (
                        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 font-sans text-xs font-normal text-red-700">
                          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>{complaintError}</span>
                        </div>
                      )}

                      {/* 1. Kategori Komplain ala Shopee */}
                      <div>
                        <span className="block font-display text-xs font-bold uppercase tracking-wider text-[#062A56]">
                          1. Pilih Kategori Komplain *
                        </span>
                        <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                          {COMPLAINT_CATEGORIES.map((cat) => {
                            const Icon = cat.icon;
                            const active = complaintCategory === cat.id;
                            return (
                              <button
                                key={cat.id}
                                type="button"
                                onClick={() => handleCategoryChange(cat.id)}
                                className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition-all cursor-pointer ${
                                  active
                                    ? 'border-[#094382] bg-[#DCEEFF] text-[#062A56] ring-1 ring-[#094382]/30'
                                    : 'border-[#CBE3FA] bg-[#F8FBFF] text-slate-700 hover:border-[#0284C7] hover:bg-white'
                                }`}
                              >
                                <div
                                  className={`mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                                    active
                                      ? 'bg-[#094382] text-white'
                                      : 'bg-white text-[#0284C7] border border-[#CBE3FA]'
                                  }`}
                                >
                                  <Icon className="h-4 w-4" aria-hidden="true" />
                                </div>
                                <div>
                                  <div className="font-display text-xs font-bold">{cat.label}</div>
                                  <div className="mt-0.5 font-sans text-[11px] leading-snug text-slate-600">
                                    {cat.shortDesc}
                                  </div>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* 2. Alasan Spesifik & Solusi yang Diinginkan */}
                      <div className="rounded-xl border border-[#CBE3FA] bg-[#F8FBFF] p-4 space-y-4">
                        <div>
                          <span className="block font-display text-xs font-bold uppercase tracking-wider text-[#094382]">
                            2. Pilih Alasan Kendala Spesifik *
                          </span>
                          <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                            {activeReasons.map((reason) => {
                              const active = complaintReason === reason;
                              return (
                                <button
                                  key={reason}
                                  type="button"
                                  onClick={() => setComplaintReason(reason)}
                                  className={`min-h-10 rounded-xl border px-3 py-2 text-left font-sans text-xs font-medium transition-colors cursor-pointer ${
                                    active
                                      ? 'border-[#094382] bg-[#094382] text-white'
                                      : 'border-[#CBE3FA] bg-white text-[#062A56] hover:border-[#0284C7]'
                                  }`}
                                >
                                  {reason}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor="comp-product"
                              className="block font-sans text-xs font-medium text-slate-700"
                            >
                              Produk / Bagian Terkait *
                            </label>
                            <select
                              id="comp-product"
                              value={complaintProduct}
                              onChange={(e) => setComplaintProduct(e.target.value)}
                              className="mt-1 min-h-10 w-full rounded-lg border border-[#A8CEF5] bg-white px-3 font-sans text-sm font-normal text-[#062A56] focus:border-[#094382] focus:outline-none focus:ring-2 focus:ring-[#094382]/20"
                            >
                              {PRODUCT_OPTIONS.map((prod) => (
                                <option key={prod} value={prod}>
                                  {prod}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label
                              htmlFor="comp-resolution"
                              className="block font-sans text-xs font-medium text-slate-700"
                            >
                              Solusi yang Diajukan *
                            </label>
                            <select
                              id="comp-resolution"
                              value={resolutionType}
                              onChange={(e) => setResolutionType(e.target.value)}
                              className="mt-1 min-h-10 w-full rounded-lg border border-[#A8CEF5] bg-white px-3 font-sans text-sm font-normal text-[#062A56] focus:border-[#094382] focus:outline-none focus:ring-2 focus:ring-[#094382]/20"
                            >
                              {RESOLUTION_OPTIONS.map((res) => (
                                <option key={res} value={res}>
                                  {res}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      </div>

                      {/* 3. Unggah Foto Produk / Paket dari Pelanggan */}
                      <div className="rounded-xl border border-[#CBE3FA] bg-[#F8FBFF] p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-wider text-[#094382]">
                            <Camera className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
                            <span>3. Tambah Foto Produk yang Dikomplain (Oleh Pelanggan)</span>
                          </span>
                          <span className="font-mono text-[11px] font-semibold tabular-nums text-[#0284C7]">
                            {proofPhotos.length} / {MAX_PHOTOS} Foto
                          </span>
                        </div>

                        <div
                          onDragOver={(e) => {
                            e.preventDefault();
                            setIsDraggingPhoto(true);
                          }}
                          onDragLeave={() => setIsDraggingPhoto(false)}
                          onDrop={handleDropPhotos}
                          className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-5 text-center transition-colors ${
                            isDraggingPhoto
                              ? 'border-[#0284C7] bg-[#E0F2FE]'
                              : 'border-[#96C3F0] bg-white hover:border-[#0284C7]'
                          }`}
                        >
                          <Upload className="h-6 w-6 text-[#0284C7]" aria-hidden="true" />
                          <p className="mt-2 font-display text-xs font-semibold text-[#062A56]">
                            Tarik &amp; letakkan foto di sini atau pilih dari galeri HP / komputer
                          </p>
                          <p className="mt-0.5 font-sans text-[11px] text-slate-500">
                            Unggah foto bagian rembes, ukuran, resi paket, atau kondisi terpal (Maks.{' '}
                            {MAX_PHOTOS} foto, JPG/PNG/WEBP).
                          </p>

                          <input
                            ref={fileInputRef}
                            id="comp-photo-upload"
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={handleFileInputChange}
                            className="sr-only"
                          />
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={proofPhotos.length >= MAX_PHOTOS}
                            className="btn-water mt-3 inline-flex min-h-10 items-center gap-2 rounded-full border border-[#094382] bg-[#F2F8FF] px-4 py-1.5 font-display text-xs font-semibold text-[#094382] hover:bg-[#DCEEFF] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                          >
                            <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>
                              {proofPhotos.length >= MAX_PHOTOS
                                ? 'Batas 4 Foto Tercapai'
                                : 'Pilih / Tambah Foto Produk'}
                            </span>
                          </button>
                        </div>

                        {photoError && (
                          <p className="font-sans text-xs font-medium text-red-700">{photoError}</p>
                        )}

                        {proofPhotos.length > 0 && (
                          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                            {proofPhotos.map((photo, idx) => (
                              <div
                                key={photo.id}
                                className="overflow-hidden rounded-xl border border-[#96C3F0] bg-white shadow-xs"
                              >
                                <div className="relative aspect-square bg-slate-100">
                                  <button
                                    type="button"
                                    onClick={() => setLightboxPhoto(photo)}
                                    aria-label={`Perbesar foto ${photo.name}`}
                                    className="block h-full w-full cursor-pointer"
                                  >
                                    <img
                                      src={photo.dataUrl}
                                      alt={`Foto produk komplain ${idx + 1}`}
                                      className="h-full w-full object-cover"
                                    />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleRemovePhoto(photo.id)}
                                    aria-label={`Hapus foto ${photo.name}`}
                                    className="absolute right-1.5 top-1.5 inline-flex h-7 w-7 items-center justify-center rounded-full bg-red-600/90 text-white hover:bg-red-700 cursor-pointer"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                                <div className="p-2">
                                  <div className="truncate font-sans text-[11px] font-medium text-[#062A56]">
                                    {photo.name}
                                  </div>
                                  <div className="font-mono text-[10px] tabular-nums text-slate-500">
                                    {photo.sizeLabel}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* 4. Tanggal, Identitas Pelanggan, Penilaian & Uraian */}
                      <div className="rounded-xl border border-[#CBE3FA] bg-[#F8FBFF] p-4 space-y-3.5">
                        <span className="flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-wider text-[#094382]">
                          <Calendar className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
                          <span>4. Tanggal, Identitas &amp; Uraian Keluhan</span>
                        </span>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor="comp-date"
                              className="block font-sans text-xs font-medium text-slate-700"
                            >
                              Tanggal Pengaduan *
                            </label>
                            <input
                              id="comp-date"
                              type="date"
                              value={complaintDate}
                              onChange={(e) => setComplaintDate(e.target.value)}
                              className="mt-1 min-h-10 w-full rounded-lg border border-[#A8CEF5] bg-white px-3 font-sans text-sm font-normal text-[#062A56] focus:border-[#094382] focus:outline-none focus:ring-2 focus:ring-[#094382]/20"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="comp-buy-date"
                              className="block font-sans text-xs font-medium text-slate-700"
                            >
                              Tanggal Beli / Terima Barang (Opsional)
                            </label>
                            <input
                              id="comp-buy-date"
                              type="date"
                              value={purchaseDate}
                              onChange={(e) => setPurchaseDate(e.target.value)}
                              className="mt-1 min-h-10 w-full rounded-lg border border-[#A8CEF5] bg-white px-3 font-sans text-sm font-normal text-[#062A56] focus:border-[#094382] focus:outline-none focus:ring-2 focus:ring-[#094382]/20"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="comp-name"
                              className="block font-sans text-xs font-medium text-slate-700"
                            >
                              Nama Lengkap Pelanggan *
                            </label>
                            <input
                              id="comp-name"
                              type="text"
                              value={complainantName}
                              onChange={(e) => setComplainantName(e.target.value)}
                              placeholder="Contoh: Pak Hendra"
                              className="mt-1 min-h-10 w-full rounded-lg border border-[#A8CEF5] bg-white px-3 font-sans text-sm font-normal text-[#062A56] focus:border-[#094382] focus:outline-none focus:ring-2 focus:ring-[#094382]/20"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="comp-phone"
                              className="block font-sans text-xs font-medium text-slate-700"
                            >
                              Nomor WhatsApp Aktif *
                            </label>
                            <input
                              id="comp-phone"
                              type="tel"
                              value={complainantPhone}
                              onChange={(e) => setComplainantPhone(e.target.value)}
                              placeholder="0831xxxxxxxx"
                              className="mt-1 min-h-10 w-full rounded-lg border border-[#A8CEF5] bg-white px-3 font-sans text-sm font-normal tabular-nums text-[#062A56] focus:border-[#094382] focus:outline-none focus:ring-2 focus:ring-[#094382]/20"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="comp-address"
                              className="block font-sans text-xs font-medium text-slate-700"
                            >
                              Alamat / Kota Domisili
                            </label>
                            <input
                              id="comp-address"
                              type="text"
                              value={complainantAddress}
                              onChange={(e) => setComplainantAddress(e.target.value)}
                              placeholder="Contoh: Mojolaban, Sukoharjo"
                              className="mt-1 min-h-10 w-full rounded-lg border border-[#A8CEF5] bg-white px-3 font-sans text-sm font-normal text-[#062A56] focus:border-[#094382] focus:outline-none focus:ring-2 focus:ring-[#094382]/20"
                            />
                          </div>

                          <div>
                            <label
                              htmlFor="comp-receipt"
                              className="block font-sans text-xs font-medium text-slate-700"
                            >
                              No. Struk / Nota Pembelian (Opsional)
                            </label>
                            <input
                              id="comp-receipt"
                              type="text"
                              value={receiptCode}
                              onChange={(e) => setReceiptCode(e.target.value)}
                              placeholder="Contoh: #KT-20261209-1042"
                              className="mt-1 min-h-10 w-full rounded-lg border border-[#A8CEF5] bg-white px-3 font-sans text-sm font-normal text-[#062A56] focus:border-[#094382] focus:outline-none focus:ring-2 focus:ring-[#094382]/20"
                            />
                          </div>
                        </div>

                        {/* Penilaian Kepuasan Awal (Opsional) */}
                        <div>
                          <span className="block font-sans text-xs font-medium text-slate-700">
                            Penilaian Produk / Pelayanan yang Diterima (Opsional)
                          </span>
                          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                onClick={() =>
                                  setServiceRating((prev) => (prev === star ? 0 : star))
                                }
                                aria-label={`Beri nilai ${star} bintang`}
                                className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                                  star <= serviceRating
                                    ? 'border-amber-400 bg-amber-50 text-amber-500'
                                    : 'border-[#CBE3FA] bg-white text-slate-300 hover:text-amber-400'
                                }`}
                              >
                                <Star
                                  className="h-4 w-4"
                                  fill={star <= serviceRating ? 'currentColor' : 'none'}
                                />
                              </button>
                            ))}
                            {serviceRating > 0 && (
                              <span className="ml-2 font-sans text-xs font-medium text-slate-600 tabular-nums">
                                {serviceRating}/5 Bintang
                              </span>
                            )}
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="comp-detail"
                            className="block font-sans text-xs font-medium text-slate-700"
                          >
                            Uraian Lengkap Komplain *
                          </label>
                          <textarea
                            id="comp-detail"
                            rows={3}
                            value={complaintDetail}
                            onChange={(e) => setComplaintDetail(e.target.value)}
                            placeholder="Ceritakan kronologi kendala produk, kekurangan barang, pelayanan admin/teknisi, atau kendala pengiriman agar CS segera menindaklanjuti..."
                            className="mt-1 w-full rounded-lg border border-[#A8CEF5] bg-white p-3 font-sans text-sm font-normal text-[#062A56] focus:border-[#094382] focus:outline-none focus:ring-2 focus:ring-[#094382]/20"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="btn-water inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#094382] via-[#0B5BB5] to-[#0284C7] px-6 py-3 font-display text-sm font-semibold text-white shadow-sm cursor-pointer"
                      >
                        <MessageCircle className="h-4 w-4" aria-hidden="true" />
                        <span>Ajukan Komplain &amp; Buat Tiket CS</span>
                      </button>
                    </form>
                  </div>
                )}

                {/* Riwayat Komplain Diajukan Pelanggan */}
                {ticketHistory.length > 0 && (
                  <div className="mt-8 border-t border-[#CBE3FA] pt-6">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-sm font-bold uppercase tracking-wide text-[#062A56]">
                        Riwayat Pengajuan Komplain Anda
                      </h3>
                      <button
                        type="button"
                        onClick={() => setTicketHistory([])}
                        className="font-sans text-xs font-medium text-slate-500 hover:text-red-600 cursor-pointer"
                      >
                        Bersihkan Riwayat
                      </button>
                    </div>

                    <div className="mt-3 space-y-2.5">
                      {ticketHistory.map((item) => (
                        <div
                          key={item.ticketCode}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#CBE3FA] bg-[#F8FBFF] p-3.5 text-xs"
                        >
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono font-bold tabular-nums text-[#094382]">
                                #{item.ticketCode}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="font-semibold text-[#062A56]">
                                {item.categoryLabel}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="text-slate-600">{item.complaintDate}</span>
                            </div>
                            <div className="mt-0.5 text-slate-600">
                              {item.reason} ({item.photos.length} foto bukti)
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => setSubmittedTicket(item)}
                            className="rounded-full border border-[#96C3F0] bg-white px-3.5 py-1.5 font-display text-xs font-semibold text-[#094382] hover:bg-[#E0F2FE] cursor-pointer"
                          >
                            Lihat Detail &amp; WA
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-6">
                <h2 className="water-heading-sharp text-xl font-bold tracking-tight">
                  Formulir Konsultasi &amp; Pemesanan Cepat
                </h2>
                <p className="copy-water-hover mt-1 font-sans text-sm font-normal leading-relaxed text-slate-600">
                  Isi ringkasan kebutuhan Anda lalu klik tombol kirim untuk meneruskan ke WhatsApp
                  bengkel.
                </p>

                <form onSubmit={handleOrderSubmit} className="mt-6 space-y-4">
                  {orderError && (
                    <p className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 font-sans text-xs font-normal text-red-700">
                      {orderError}
                    </p>
                  )}

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block font-sans text-xs font-medium text-slate-700"
                      >
                        Nama Lengkap
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          setPreparedOrderLink(null);
                        }}
                        placeholder="Contoh: Pak Hartono"
                        className="mt-1 min-h-11 w-full rounded-lg border border-[#A8CEF5] px-3.5 font-sans text-sm font-normal text-[#062A56] focus:border-[#094382] focus:outline-none focus:ring-2 focus:ring-[#094382]/20"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="contact-city"
                        className="block font-sans text-xs font-medium text-slate-700"
                      >
                        Kota / Kecamatan
                      </label>
                      <input
                        id="contact-city"
                        type="text"
                        value={city}
                        onChange={(e) => {
                          setCity(e.target.value);
                          setPreparedOrderLink(null);
                        }}
                        placeholder="Contoh: Laweyan, Surakarta"
                        className="mt-1 min-h-11 w-full rounded-lg border border-[#A8CEF5] px-3.5 font-sans text-sm font-normal text-[#062A56] focus:border-[#094382] focus:outline-none focus:ring-2 focus:ring-[#094382]/20"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-need"
                      className="block font-sans text-xs font-medium text-slate-700"
                    >
                      Kebutuhan Produk
                    </label>
                    <select
                      id="contact-need"
                      value={pondNeed}
                      onChange={(e) => {
                        setPondNeed(e.target.value);
                        setPreparedOrderLink(null);
                      }}
                      className="mt-1 min-h-11 w-full rounded-lg border border-[#A8CEF5] bg-white px-3.5 font-sans text-sm font-normal text-[#062A56] focus:border-[#094382] focus:outline-none focus:ring-2 focus:ring-[#094382]/20"
                    >
                      <option value="Kolam Bulat Orchid D3 Full Set">
                        Kolam Bulat Orchid D3 Full Set
                      </option>
                      <option value="Kolam Bulat Semikaret Full Set">
                        Kolam Bulat Semikaret Full Set
                      </option>
                      <option value="Kolam Bulat Tanpa Rangka + Karpet Talang">
                        Kolam Bulat Tanpa Rangka + Karpet Talang
                      </option>
                      <option value="Kolam Terpal Kotak A12 / A15 / A20">
                        Kolam Terpal Kotak A12 / A15 / A20
                      </option>
                      <option value="Terpal Lembaran Custom">Terpal Lembaran Custom</option>
                      <option value="Pengadaan Kelompok Tani / Proyek">
                        Pengadaan Kelompok Tani / Proyek
                      </option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-msg"
                      className="block font-sans text-xs font-medium text-slate-700"
                    >
                      Ukuran / Jumlah / Catatan Tambahan
                    </label>
                    <textarea
                      id="contact-msg"
                      rows={3}
                      value={message}
                      onChange={(e) => {
                        setMessage(e.target.value);
                        setPreparedOrderLink(null);
                      }}
                      placeholder="Contoh: Mau pesan 4 unit diameter 3m lengkap rangka wiremesh..."
                      className="mt-1 w-full rounded-lg border border-[#A8CEF5] p-3.5 font-sans text-sm font-normal text-[#062A56] focus:border-[#094382] focus:outline-none focus:ring-2 focus:ring-[#094382]/20"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="submit"
                      className="btn-water min-h-11 rounded-full bg-gradient-to-r from-[#094382] via-[#0B5BB5] to-[#0284C7] px-6 py-3 font-display text-sm font-semibold text-white shadow-sm cursor-pointer"
                    >
                      Siapkan Pesan WhatsApp
                    </button>

                    {preparedOrderLink && (
                      <a
                        href={preparedOrderLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-water inline-flex min-h-11 items-center gap-2 rounded-full bg-emerald-700 px-6 py-3 font-display text-sm font-semibold text-white hover:bg-emerald-800"
                      >
                        <MessageCircle className="h-4 w-4" aria-hidden="true" />
                        <span>Buka WhatsApp Sekarang</span>
                      </a>
                    )}
                  </div>
                </form>
              </div>
            )}
          </motion.div>
        </div>
      </div>

      {/* Lightbox Pratinjau Foto Bukti Pelanggan */}
      {lightboxPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#041D3D]/80 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={`Pratinjau foto ${lightboxPhoto.name}`}
          onClick={() => setLightboxPhoto(null)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-2xl overflow-hidden rounded-2xl border border-[#7CC4FA] bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <div className="truncate font-display text-sm font-semibold text-[#062A56]">
                {lightboxPhoto.name}
              </div>
              <button
                type="button"
                onClick={() => setLightboxPhoto(null)}
                aria-label="Tutup pratinjau foto"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-[#062A56] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="bg-slate-950 p-2">
              <img
                src={lightboxPhoto.dataUrl}
                alt={lightboxPhoto.name}
                className="mx-auto max-h-[72vh] w-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
