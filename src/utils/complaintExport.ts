import { jsPDF } from 'jspdf';
import * as XLSX from 'xlsx';
import { WHATSAPP_DISPLAY, WORKSHOP_ADDRESS, formatRupiah } from '../data/catalog';

const WORKSPACE_NAME = 'Kavana Terpal';

export type ComplaintTicketStatus = 'Menunggu' | 'Diproses' | 'Selesai';

export interface ExportableComplaintProduct {
  id: string;
  name: string;
  category: string;
  priceLabel: string;
  image: string;
  selectedSize?: string;
  selectedMaterial?: string;
  estimatedPrice?: number;
}

export interface ExportableComplaintTicket {
  ticketCode: string;
  submittedAt: string;
  complaintDate: string;
  purchaseDate: string;
  categoryLabel: string;
  reason: string;
  resolution: string;
  productName: string;
  selectedProducts?: ExportableComplaintProduct[];
  estimatedTotal?: number;
  rating: number;
  status?: ComplaintTicketStatus;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  receiptCode: string;
  detail: string;
  whatsappText: string;
}

function escapeHtml(value: string | number | undefined | null): string {
  const str = String(value ?? '');
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeCsvCell(value: string | number | undefined | null): string {
  const str = String(value ?? '').replace(/\r\n|\r|\n/g, ' | ');
  if (/[",;\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function getTodayStamp(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

async function resolveImageForDocument(src: string): Promise<string> {
  if (!src) return '';
  if (src.startsWith('data:')) return src;
  const absoluteUrl = src.startsWith('http')
    ? src
    : `${window.location.origin}${src.startsWith('/') ? '' : '/'}${src}`;
  try {
    const response = await fetch(absoluteUrl);
    if (!response.ok) return absoluteUrl;
    const blob = await response.blob();
    return await new Promise<string>((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        resolve(typeof reader.result === 'string' ? reader.result : absoluteUrl);
      };
      reader.onerror = () => resolve(absoluteUrl);
      reader.readAsDataURL(blob);
    });
  } catch {
    return absoluteUrl;
  }
}

async function loadImageAsJpegDataUrl(src: string, targetPx = 160): Promise<string | null> {
  if (!src) return null;
  const absoluteUrl = src.startsWith('http') || src.startsWith('data:')
    ? src
    : `${window.location.origin}${src.startsWith('/') ? '' : '/'}${src}`;
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.crossOrigin = 'anonymous';
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Image load failed'));
      el.src = absoluteUrl;
    });

    const canvas = document.createElement('canvas');
    canvas.width = targetPx;
    canvas.height = targetPx;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, targetPx, targetPx);

    // Crop tengah persegi (object-cover) agar proporsi foto tetap rapi di PDF
    const minSide = Math.min(img.naturalWidth, img.naturalHeight);
    const sx = (img.naturalWidth - minSide) / 2;
    const sy = (img.naturalHeight - minSide) / 2;
    ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, targetPx, targetPx);
    return canvas.toDataURL('image/jpeg', 0.85);
  } catch {
    return null;
  }
}

function formatProductSpecText(products?: ExportableComplaintProduct[]): string {
  if (!products || products.length === 0) return '-';
  return products
    .map((p) => {
      const parts = [p.name];
      if (p.selectedSize) parts.push(`Ukuran: ${p.selectedSize}`);
      if (p.selectedMaterial) parts.push(`Bahan: ${p.selectedMaterial}`);
      if (p.estimatedPrice) parts.push(`Est: ${formatRupiah(p.estimatedPrice)}`);
      return parts.join(' / ');
    })
    .join('; ');
}

function buildArchiveStats(tickets: ExportableComplaintTicket[]) {
  const total = tickets.length;
  const rated = tickets.filter((t) => t.rating > 0);
  const avgRating =
    rated.length > 0
      ? (rated.reduce((sum, t) => sum + t.rating, 0) / rated.length).toFixed(1)
      : '-';
  const doneCount = tickets.filter((t) => t.status === 'Selesai').length;
  const pendingCount = tickets.filter((t) => (t.status ?? 'Menunggu') === 'Menunggu').length;
  const processCount = tickets.filter((t) => t.status === 'Diproses').length;

  const categoryMap = new Map<string, number>();
  for (const t of tickets) {
    categoryMap.set(t.categoryLabel, (categoryMap.get(t.categoryLabel) ?? 0) + 1);
  }
  const byCategory = Array.from(categoryMap.entries()).map(([label, count]) => ({ label, count }));

  return {
    total,
    avgRating,
    ratedCount: rated.length,
    doneCount,
    pendingCount,
    processCount,
    byCategory,
  };
}

/**
 * Ekspor file Microsoft Excel asli (.xlsx) lengkap dengan 3 sheet:
 * Rekap Keluhan, Rincian Produk, dan Ringkasan Arsip.
 */
export function exportTicketsToExcelXlsx(
  tickets: ExportableComplaintTicket[],
  filenamePrefix = 'Rekap-Keluhan-Kavana-Terpal'
): void {
  const stats = buildArchiveStats(tickets);
  const wb = XLSX.utils.book_new();

  // Sheet 1: Rekap Keluhan
  const mainRows = tickets.map((t, idx) => ({
    'No': idx + 1,
    'No. Tiket': `#${t.ticketCode}`,
    'Status': t.status ?? 'Menunggu',
    'Tanggal Pengaduan': t.complaintDate,
    'Waktu Kirim': t.submittedAt,
    'Tanggal Beli/Terima': t.purchaseDate,
    'Nama Pelanggan': t.customerName,
    'No. WhatsApp': t.customerPhone,
    'Alamat / Kota': t.customerAddress,
    'No. Struk / Nota': t.receiptCode,
    'Bagian Keluhan': t.categoryLabel,
    'Alasan Spesifik': t.reason,
    'Produk Dipilih': t.productName,
    'Rincian Ukuran & Bahan': formatProductSpecText(t.selectedProducts),
    'Est. Nilai Produk (Rp)': t.estimatedTotal ?? 0,
    'Solusi Diajukan': t.resolution,
    'Rating (1-5)': t.rating > 0 ? t.rating : '-',
    'Komentar / Uraian Keluhan': t.detail,
  }));

  const wsMain = XLSX.utils.json_to_sheet(mainRows);
  wsMain['!cols'] = [
    { wch: 5 },
    { wch: 21 },
    { wch: 12 },
    { wch: 18 },
    { wch: 11 },
    { wch: 18 },
    { wch: 20 },
    { wch: 16 },
    { wch: 22 },
    { wch: 18 },
    { wch: 20 },
    { wch: 30 },
    { wch: 28 },
    { wch: 38 },
    { wch: 19 },
    { wch: 28 },
    { wch: 11 },
    { wch: 46 },
  ];
  if (mainRows.length > 0) {
    wsMain['!autofilter'] = { ref: `A1:R${mainRows.length + 1}` };
  }
  XLSX.utils.book_append_sheet(wb, wsMain, 'Rekap Keluhan');

  // Sheet 2: Rincian Produk per Tiket
  const detailRows: Record<string, string | number>[] = [];
  for (const t of tickets) {
    if (t.selectedProducts && t.selectedProducts.length > 0) {
      for (const p of t.selectedProducts) {
        detailRows.push({
          'No. Tiket': `#${t.ticketCode}`,
          'Tanggal': t.complaintDate,
          'Status': t.status ?? 'Menunggu',
          'Nama Pelanggan': t.customerName,
          'Kategori Produk': p.category,
          'Nama Produk': p.name,
          'Ukuran Dipilih': p.selectedSize ?? '-',
          'Jenis Bahan': p.selectedMaterial ?? '-',
          'Est. Harga (Rp)': p.estimatedPrice ?? 0,
          'Label Harga Katalog': p.priceLabel,
          'Bagian Keluhan': t.categoryLabel,
          'Alasan': t.reason,
        });
      }
    } else {
      detailRows.push({
        'No. Tiket': `#${t.ticketCode}`,
        'Tanggal': t.complaintDate,
        'Status': t.status ?? 'Menunggu',
        'Nama Pelanggan': t.customerName,
        'Kategori Produk': '-',
        'Nama Produk': t.productName,
        'Ukuran Dipilih': '-',
        'Jenis Bahan': '-',
        'Est. Harga (Rp)': t.estimatedTotal ?? 0,
        'Label Harga Katalog': '-',
        'Bagian Keluhan': t.categoryLabel,
        'Alasan': t.reason,
      });
    }
  }
  const wsDetail = XLSX.utils.json_to_sheet(detailRows);
  wsDetail['!cols'] = [
    { wch: 21 },
    { wch: 18 },
    { wch: 12 },
    { wch: 20 },
    { wch: 18 },
    { wch: 28 },
    { wch: 22 },
    { wch: 22 },
    { wch: 16 },
    { wch: 20 },
    { wch: 20 },
    { wch: 30 },
  ];
  if (detailRows.length > 0) {
    wsDetail['!autofilter'] = { ref: `A1:L${detailRows.length + 1}` };
  }
  XLSX.utils.book_append_sheet(wb, wsDetail, 'Rincian Produk');

  // Sheet 3: Ringkasan Arsip
  const summaryRows: (string | number)[][] = [
    [`LAPORAN REKAP KELUHAN & KOMENTAR PEMBELI — ${WORKSPACE_NAME.toUpperCase()}`],
    [`Alamat Workshop`, WORKSHOP_ADDRESS],
    [`Kontak CS WhatsApp`, WHATSAPP_DISPLAY],
    [
      `Tanggal Cetak`,
      new Date().toLocaleString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }) + ' WIB',
    ],
    [],
    ['RINGKASAN STATUS', 'JUMLAH'],
    ['Total Laporan Masuk', stats.total],
    ['Menunggu Tinjauan', stats.pendingCount],
    ['Sedang Diproses', stats.processCount],
    ['Selesai Ditangani', stats.doneCount],
    ['Rata-rata Rating', stats.ratedCount > 0 ? `${stats.avgRating} / 5 (${stats.ratedCount} ulasan)` : '-'],
    [],
    ['BERDASARKAN BAGIAN KELUHAN', 'JUMLAH'],
    ...stats.byCategory.map((c) => [c.label, c.count]),
  ];
  const wsSummary = XLSX.utils.aoa_to_sheet(summaryRows);
  wsSummary['!cols'] = [{ wch: 36 }, { wch: 44 }];
  XLSX.utils.book_append_sheet(wb, wsSummary, 'Ringkasan Arsip');

  XLSX.writeFile(wb, `${filenamePrefix}-${getTodayStamp()}.xlsx`);
}

/**
 * Ekspor file PDF asli (.pdf) A4 lengkap dengan kop Kavana Terpal,
 * ringkasan statistik, komentar pembeli, dan gambar produk tertanam.
 */
export async function exportTicketsToPdf(
  tickets: ExportableComplaintTicket[],
  filenamePrefix = 'Laporan-Keluhan-Kavana-Terpal'
): Promise<void> {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 14;
  const contentWidth = pageWidth - marginX * 2;
  const stats = buildArchiveStats(tickets);
  const generatedAt = new Date().toLocaleString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  // Preload & konversi seluruh gambar produk menjadi JPEG data URL agar bisa tertanam rapi di PDF
  const imageCache = new Map<string, string | null>();
  const uniqueSrcs = new Set<string>();
  for (const t of tickets) {
    for (const p of t.selectedProducts ?? []) {
      if (p.image) uniqueSrcs.add(p.image);
    }
  }
  await Promise.all(
    Array.from(uniqueSrcs).map(async (src) => {
      imageCache.set(src, await loadImageAsJpegDataUrl(src, 140));
    })
  );

  // Header biru resmi Kavana Terpal
  doc.setFillColor(6, 42, 86);
  doc.rect(0, 0, pageWidth, 34, 'F');
  doc.setFillColor(2, 132, 199);
  doc.rect(0, 32, pageWidth, 2.5, 'F');

  doc.setTextColor(125, 211, 252);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text(`${WORKSPACE_NAME.toUpperCase()}  |  ARSIP LAYANAN PELANGGAN`, marginX, 11);

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('Laporan Salinan Keluhan & Komentar Pembeli', marginX, 19);

  doc.setTextColor(224, 242, 254);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  const addrLines = doc.splitTextToSize(`${WORKSHOP_ADDRESS} · CS WA: ${WHATSAPP_DISPLAY}`, contentWidth);
  doc.text(addrLines[0] ?? '', marginX, 25);
  doc.text(`Dicetak otomatis pada: ${generatedAt} WIB`, marginX, 29.5);

  let y = 41;

  // Kartu Ringkasan KPI (4 kolom)
  const kpiGap = 3;
  const kpiWidth = (contentWidth - kpiGap * 3) / 4;
  const kpiHeight = 16;
  const kpis = [
    { label: 'TOTAL LAPORAN', value: String(stats.total), bg: [239, 247, 255] as [number, number, number], fg: [6, 42, 86] as [number, number, number] },
    { label: 'MENUNGGU / PROSES', value: `${stats.pendingCount} / ${stats.processCount}`, bg: [254, 243, 199] as [number, number, number], fg: [146, 64, 14] as [number, number, number] },
    { label: 'SELESAI', value: String(stats.doneCount), bg: [209, 250, 229] as [number, number, number], fg: [6, 95, 70] as [number, number, number] },
    { label: 'RATA-RATA RATING', value: stats.ratedCount > 0 ? `${stats.avgRating} / 5` : '-', bg: [248, 251, 255] as [number, number, number], fg: [9, 67, 130] as [number, number, number] },
  ];

  kpis.forEach((kpi, idx) => {
    const x = marginX + idx * (kpiWidth + kpiGap);
    doc.setFillColor(kpi.bg[0], kpi.bg[1], kpi.bg[2]);
    doc.setDrawColor(191, 219, 254);
    doc.roundedRect(x, y, kpiWidth, kpiHeight, 2, 2, 'FD');

    doc.setTextColor(71, 85, 105);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(6.5);
    doc.text(kpi.label, x + kpiWidth / 2, y + 5.5, { align: 'center' });

    doc.setTextColor(kpi.fg[0], kpi.fg[1], kpi.fg[2]);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11.5);
    doc.text(kpi.value, x + kpiWidth / 2, y + 12.2, { align: 'center' });
  });

  y += kpiHeight + 7;

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageHeight - 16) {
      doc.addPage();
      y = 14;
    }
  };

  // Render tiap tiket komplain lengkap dengan gambar produk tertanam
  for (let i = 0; i < tickets.length; i += 1) {
    const t = tickets[i];
    const statusText = t.status ?? 'Menunggu';
    const commentLines = doc.splitTextToSize(`"${t.detail}"`, contentWidth - 10) as string[];
    const products = t.selectedProducts ?? [];
    const productBlockHeight =
      products.length > 0 ? 7 + products.length * 16.5 : 7;
    const cardHeight = 32 + Math.max(10, commentLines.length * 4.2 + 7) + productBlockHeight + 5;

    ensureSpace(Math.min(cardHeight, pageHeight - 30));

    // Latar kartu tiket
    doc.setFillColor(248, 251, 255);
    doc.setDrawColor(150, 195, 240);
    doc.roundedRect(marginX, y, contentWidth, cardHeight, 2.5, 2.5, 'FD');

    // Header bar dalam kartu
    doc.setFillColor(220, 238, 255);
    doc.rect(marginX + 0.3, y + 0.3, contentWidth - 0.6, 10.5, 'F');

    doc.setTextColor(9, 67, 130);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text(`#${i + 1} · #${t.ticketCode}  |  ${t.categoryLabel}`, marginX + 4, y + 5);

    doc.setTextColor(71, 85, 105);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.text(`${t.complaintDate} (${t.submittedAt})`, marginX + 4, y + 9.2);

    // Pill Status di kanan atas kartu
    const statusBg: [number, number, number] =
      statusText === 'Selesai'
        ? [209, 250, 229]
        : statusText === 'Diproses'
          ? [224, 242, 254]
          : [254, 243, 199];
    const statusFg: [number, number, number] =
      statusText === 'Selesai'
        ? [6, 95, 70]
        : statusText === 'Diproses'
          ? [7, 89, 133]
          : [146, 64, 14];
    doc.setFillColor(statusBg[0], statusBg[1], statusBg[2]);
    doc.roundedRect(marginX + contentWidth - 26, y + 2.5, 22, 6, 3, 3, 'F');
    doc.setTextColor(statusFg[0], statusFg[1], statusFg[2]);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.text(statusText.toUpperCase(), marginX + contentWidth - 15, y + 6.5, { align: 'center' });

    let cy = y + 15.5;

    // Metadata 2 kolom
    doc.setTextColor(30, 41, 59);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.8);
    const leftMeta = [
      `Pelanggan: ${t.customerName} (${t.customerPhone})`,
      `Tgl Beli/Terima: ${t.purchaseDate}`,
      `Alasan: ${t.reason}`,
    ];
    const rightMeta = [
      `Nota/Alamat: ${t.receiptCode} · ${t.customerAddress}`,
      `Solusi: ${t.resolution}`,
      `Rating: ${t.rating > 0 ? `${t.rating}/5 Bintang` : '-'}${t.estimatedTotal ? `  |  Est. ${formatRupiah(t.estimatedTotal)}` : ''}`,
    ];
    const colW = (contentWidth - 12) / 2;
    doc.setFont('helvetica', 'normal');
    leftMeta.forEach((line, idx) => {
      const clipped = (doc.splitTextToSize(line, colW) as string[])[0] ?? '';
      doc.text(clipped, marginX + 4, cy + idx * 4.5);
    });
    rightMeta.forEach((line, idx) => {
      const clipped = (doc.splitTextToSize(line, colW) as string[])[0] ?? '';
      doc.text(clipped, marginX + 8 + colW, cy + idx * 4.5);
    });

    cy += 15.5;

    // Kotak komentar pembeli
    const commentBoxH = Math.max(10, commentLines.length * 4.2 + 6);
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(219, 234, 254);
    doc.roundedRect(marginX + 3.5, cy, contentWidth - 7, commentBoxH, 1.5, 1.5, 'FD');

    doc.setTextColor(6, 42, 86);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.3);
    doc.text('Komentar / Uraian Keluhan Pembeli:', marginX + 5.5, cy + 4);

    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.text(commentLines, marginX + 5.5, cy + 8.2);

    cy += commentBoxH + 3.5;

    // Bagian produk & foto tertanam
    if (products.length > 0) {
      doc.setTextColor(2, 132, 199);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.3);
      doc.text(`Produk & Gambar Tersimpan (${products.length}):`, marginX + 4, cy + 2.5);
      cy += 4.5;

      for (const p of products) {
        doc.setFillColor(255, 255, 255);
        doc.setDrawColor(203, 227, 250);
        doc.roundedRect(marginX + 3.5, cy, contentWidth - 7, 14.5, 1.5, 1.5, 'FD');

        const jpegData = imageCache.get(p.image);
        if (jpegData) {
          try {
            doc.addImage(jpegData, 'JPEG', marginX + 5, cy + 1.25, 12, 12);
          } catch {
            // Skip image cleanly if browser blocked canvas read
          }
        } else {
          doc.setFillColor(239, 247, 255);
          doc.rect(marginX + 5, cy + 1.25, 12, 12, 'F');
        }

        doc.setTextColor(6, 42, 86);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        const prodTitle = (doc.splitTextToSize(p.name, contentWidth - 52) as string[])[0] ?? p.name;
        doc.text(prodTitle, marginX + 19.5, cy + 6);

        const specText = [p.selectedSize, p.selectedMaterial ? `Bahan ${p.selectedMaterial}` : '']
          .filter(Boolean)
          .join(' · ');
        if (specText) {
          doc.setTextColor(71, 85, 105);
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(7);
          const clippedSpec = (doc.splitTextToSize(specText, contentWidth - 52) as string[])[0] ?? '';
          doc.text(clippedSpec, marginX + 19.5, cy + 10.5);
        }

        doc.setTextColor(9, 67, 130);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.text(
          p.estimatedPrice ? formatRupiah(p.estimatedPrice) : p.priceLabel,
          marginX + contentWidth - 6,
          cy + 8.3,
          { align: 'right' }
        );

        cy += 16.2;
      }
    } else {
      doc.setTextColor(71, 85, 105);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.text(`Produk: ${t.productName}`, marginX + 4, cy + 3);
    }

    y += cardHeight + 4.5;
  }

  // Footer nomor halaman di seluruh halaman PDF
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p += 1) {
    doc.setPage(p);
    doc.setDrawColor(203, 213, 225);
    doc.line(marginX, pageHeight - 10, pageWidth - marginX, pageHeight - 10);
    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.2);
    doc.text(
      `Salinan resmi arsip komentar & keluhan pembeli ${WORKSPACE_NAME}`,
      marginX,
      pageHeight - 6
    );
    doc.text(`Halaman ${p} dari ${totalPages}`, pageWidth - marginX, pageHeight - 6, {
      align: 'right',
    });
  }

  doc.save(`${filenamePrefix}-${getTodayStamp()}.pdf`);
}

export function exportTicketsToCsv(
  tickets: ExportableComplaintTicket[],
  filenamePrefix = 'Rekap-Komplain-Kavana-Terpal'
): void {
  const headers = [
    'No. Tiket',
    'Waktu Kirim',
    'Tanggal Pengaduan',
    'Tanggal Beli/Terima',
    'Status',
    'Nama Pelanggan',
    'No. WhatsApp',
    'Alamat / Kota',
    'No. Struk / Nota',
    'Bagian Keluhan',
    'Alasan Spesifik',
    'Produk Dipilih',
    'Rincian Ukuran & Bahan',
    'Est. Nilai Produk (Rp)',
    'Solusi Diajukan',
    'Rating (1-5)',
    'Uraian Komentar / Keluhan',
  ];

  const rows = tickets.map((t) => [
    `#${t.ticketCode}`,
    t.submittedAt,
    t.complaintDate,
    t.purchaseDate,
    t.status ?? 'Menunggu',
    t.customerName,
    t.customerPhone,
    t.customerAddress,
    t.receiptCode,
    t.categoryLabel,
    t.reason,
    t.productName,
    formatProductSpecText(t.selectedProducts),
    t.estimatedTotal ? String(t.estimatedTotal) : '',
    t.resolution,
    t.rating > 0 ? String(t.rating) : '-',
    t.detail,
  ]);

  const csvBody = [headers, ...rows]
    .map((line) => line.map((cell) => escapeCsvCell(cell)).join(','))
    .join('\r\n');

  const blob = new Blob([`\uFEFF${csvBody}`], { type: 'text/csv;charset=utf-8;' });
  triggerBlobDownload(blob, `${filenamePrefix}-${getTodayStamp()}.csv`);
}

export function exportTicketsToTxt(
  tickets: ExportableComplaintTicket[],
  filenamePrefix = 'Arsip-Komentar-Kavana-Terpal'
): void {
  const stats = buildArchiveStats(tickets);
  const generatedAt = new Date().toLocaleString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const header = [
    `========================================================`,
    `DOKUMEN ARSIP KOMPLAIN & KOMENTAR PEMBELI`,
    `${WORKSPACE_NAME.toUpperCase()}`,
    `Dicetak pada : ${generatedAt} WIB`,
    `Alamat       : ${WORKSHOP_ADDRESS}`,
    `Kontak CS WA : ${WHATSAPP_DISPLAY}`,
    `--------------------------------------------------------`,
    `RINGKASAN ARSIP:`,
    `- Total Laporan      : ${stats.total} tiket`,
    `- Menunggu / Diproses: ${stats.pendingCount} / ${stats.processCount} tiket`,
    `- Selesai Ditangani  : ${stats.doneCount} tiket`,
    `- Rata-rata Rating   : ${stats.avgRating}${stats.ratedCount > 0 ? ` / 5 (${stats.ratedCount} ulasan)` : ''}`,
    `========================================================`,
    ``,
  ].join('\n');

  const body = tickets
    .map((t, index) => {
      const productLines =
        t.selectedProducts && t.selectedProducts.length > 0
          ? t.selectedProducts
              .map((p) => {
                const specs = [
                  p.selectedSize ? `Ukuran: ${p.selectedSize}` : '',
                  p.selectedMaterial ? `Bahan: ${p.selectedMaterial}` : '',
                  p.estimatedPrice ? `Est. ${formatRupiah(p.estimatedPrice)}` : p.priceLabel,
                ]
                  .filter(Boolean)
                  .join(' | ');
                return `   - ${p.name}${specs ? ` (${specs})` : ''}`;
              })
              .join('\n')
          : `   - ${t.productName}`;

      return [
        `${index + 1}. TIKET #${t.ticketCode} [${(t.status ?? 'Menunggu').toUpperCase()}]`,
        `   Tanggal Pengaduan  : ${t.complaintDate} (${t.submittedAt})`,
        `   Tanggal Beli/Terima: ${t.purchaseDate}`,
        `   Nama Pelanggan     : ${t.customerName} (${t.customerPhone})`,
        `   Alamat / Kota      : ${t.customerAddress}`,
        `   No. Struk / Nota   : ${t.receiptCode}`,
        `   Bagian Keluhan     : ${t.categoryLabel}`,
        `   Alasan Spesifik    : ${t.reason}`,
        `   Solusi Diajukan    : ${t.resolution}`,
        `   Penilaian Awal     : ${t.rating > 0 ? `${t.rating}/5 Bintang` : '-'}`,
        `   Produk & Spesifikasi:`,
        productLines,
        t.estimatedTotal ? `   Est. Total Nilai   : ${formatRupiah(t.estimatedTotal)}` : '',
        `   Uraian Komentar / Keluhan:`,
        `   "${t.detail}"`,
        `--------------------------------------------------------`,
      ]
        .filter((line) => line !== '')
        .join('\n');
    })
    .join('\n\n');

  const blob = new Blob([`${header}${body}\n`], { type: 'text/plain;charset=utf-8;' });
  triggerBlobDownload(blob, `${filenamePrefix}-${getTodayStamp()}.txt`);
}

async function buildRichReportHtml(
  tickets: ExportableComplaintTicket[],
  title: string,
  embedImages: boolean
): Promise<string> {
  const stats = buildArchiveStats(tickets);
  const generatedAt = new Date().toLocaleString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const resolvedMap = new Map<string, string>();
  if (embedImages) {
    const uniqueSrcs = new Set<string>();
    for (const ticket of tickets) {
      for (const product of ticket.selectedProducts ?? []) {
        if (product.image) uniqueSrcs.add(product.image);
      }
    }
    await Promise.all(
      Array.from(uniqueSrcs).map(async (src) => {
        resolvedMap.set(src, await resolveImageForDocument(src));
      })
    );
  }

  const cardsHtml = tickets
    .map((t, index) => {
      const statusText = t.status ?? 'Menunggu';
      const statusColor =
        statusText === 'Selesai'
          ? '#065f46;background:#d1fae5;border:1px solid #6ee7b7;'
          : statusText === 'Diproses'
            ? '#075985;background:#e0f2fe;border:1px solid #7dd3fc;'
            : '#92400e;background:#fef3c7;border:1px solid #fcd34d;';

      const productsHtml =
        t.selectedProducts && t.selectedProducts.length > 0
          ? `<div style="margin-top:10px;">
              <div style="font-size:11px;font-weight:700;color:#0284C7;text-transform:uppercase;letter-spacing:0.04em;margin-bottom:6px;">Produk &amp; Gambar Tersimpan (${t.selectedProducts.length})</div>
              <table style="width:100%;border-collapse:collapse;">
                ${t.selectedProducts
                  .map((p) => {
                    const imgSrc = resolvedMap.get(p.image) ?? p.image;
                    const specLine = [
                      p.selectedSize,
                      p.selectedMaterial ? `Bahan ${p.selectedMaterial}` : '',
                    ]
                      .filter(Boolean)
                      .join(' · ');
                    return `<tr>
                      <td style="padding:6px;border:1px solid #dbeafe;background:#ffffff;width:62px;vertical-align:middle;">
                        ${
                          imgSrc
                            ? `<img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(p.name)}" width="52" height="52" style="width:52px;height:52px;object-fit:cover;border-radius:6px;display:block;border:1px solid #cbe3fa;" />`
                            : ''
                        }
                      </td>
                      <td style="padding:6px 10px;border:1px solid #dbeafe;background:#ffffff;vertical-align:middle;">
                        <div style="font-size:12px;font-weight:700;color:#062A56;">${escapeHtml(p.name)}</div>
                        ${
                          specLine
                            ? `<div style="font-size:11px;color:#475569;margin-top:2px;">${escapeHtml(specLine)}</div>`
                            : ''
                        }
                      </td>
                      <td style="padding:6px 10px;border:1px solid #dbeafe;background:#ffffff;text-align:right;vertical-align:middle;font-size:12px;font-weight:700;color:#094382;white-space:nowrap;">
                        ${escapeHtml(p.estimatedPrice ? formatRupiah(p.estimatedPrice) : p.priceLabel)}
                      </td>
                    </tr>`;
                  })
                  .join('')}
              </table>
            </div>`
          : `<div style="margin-top:8px;font-size:12px;color:#475569;"><strong>Produk:</strong> ${escapeHtml(t.productName)}</div>`;

      return `<div class="ticket-card" style="border:1px solid #96C3F0;border-radius:10px;padding:14px 16px;margin-bottom:14px;background:#F8FBFF;page-break-inside:avoid;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;border-bottom:1px dashed #96C3F0;padding-bottom:8px;margin-bottom:10px;">
          <div>
            <div style="font-family:monospace;font-size:12px;font-weight:700;color:#094382;">#${index + 1} · #${escapeHtml(t.ticketCode)}</div>
            <div style="font-size:14px;font-weight:700;color:#062A56;margin-top:2px;">${escapeHtml(t.categoryLabel)} — ${escapeHtml(t.reason)}</div>
          </div>
          <div style="text-align:right;">
            <span style="display:inline-block;padding:2px 9px;border-radius:999px;font-size:10px;font-weight:700;color:${statusColor}">${escapeHtml(statusText)}</span>
            <div style="font-size:11px;color:#64748b;margin-top:4px;">${escapeHtml(t.complaintDate)} · ${escapeHtml(t.submittedAt)}</div>
          </div>
        </div>

        <table style="width:100%;border-collapse:collapse;font-size:12px;color:#1e293b;">
          <tr>
            <td style="padding:3px 8px 3px 0;width:50%;"><strong>Pelanggan:</strong> ${escapeHtml(t.customerName)} (${escapeHtml(t.customerPhone)})</td>
            <td style="padding:3px 0;width:50%;"><strong>No. Nota / Alamat:</strong> ${escapeHtml(t.receiptCode)} · ${escapeHtml(t.customerAddress)}</td>
          </tr>
          <tr>
            <td style="padding:3px 8px 3px 0;"><strong>Tgl Beli / Terima:</strong> ${escapeHtml(t.purchaseDate)}</td>
            <td style="padding:3px 0;"><strong>Solusi Diajukan:</strong> ${escapeHtml(t.resolution)}</td>
          </tr>
          <tr>
            <td style="padding:3px 8px 3px 0;"><strong>Rating:</strong> ${t.rating > 0 ? `${t.rating}/5 Bintang` : '-'}</td>
            <td style="padding:3px 0;">${t.estimatedTotal ? `<strong>Est. Nilai Produk:</strong> ${escapeHtml(formatRupiah(t.estimatedTotal))}` : ''}</td>
          </tr>
        </table>

        <div style="margin-top:10px;background:#ffffff;border:1px solid #dbeafe;border-radius:8px;padding:10px 12px;font-size:12px;line-height:1.5;color:#0f172a;">
          <div style="font-weight:700;color:#062A56;margin-bottom:3px;">Komentar / Uraian Keluhan Pembeli:</div>
          <div>${escapeHtml(t.detail).replace(/\n/g, '<br />')}</div>
        </div>

        ${productsHtml}
      </div>`;
    })
    .join('');

  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
</head>
<body style="font-family:Arial,Helvetica,sans-serif;color:#0f172a;background:#ffffff;margin:0;padding:24px;line-height:1.45;">
  <div style="max-width:860px;margin:0 auto;">
    <div style="border-bottom:3px solid #094382;padding-bottom:12px;margin-bottom:16px;">
      <div style="font-size:11px;font-weight:700;letter-spacing:0.08em;color:#0284C7;text-transform:uppercase;">${escapeHtml(WORKSPACE_NAME)} · Arsip Layanan Pelanggan</div>
      <h1 style="margin:4px 0 4px;font-size:22px;color:#062A56;">${escapeHtml(title)}</h1>
      <div style="font-size:12px;color:#475569;">${escapeHtml(WORKSHOP_ADDRESS)} · CS WA: ${escapeHtml(WHATSAPP_DISPLAY)}</div>
      <div style="font-size:11px;color:#64748b;margin-top:3px;">Dibuat otomatis pada: ${escapeHtml(generatedAt)} WIB</div>
    </div>

    <table style="width:100%;border-collapse:collapse;margin-bottom:18px;">
      <tr>
        <td style="width:25%;padding:10px;border:1px solid #CBE3FA;background:#EFF7FF;text-align:center;">
          <div style="font-size:10px;color:#475569;text-transform:uppercase;font-weight:700;">Total Laporan</div>
          <div style="font-size:18px;font-weight:800;color:#062A56;margin-top:2px;">${stats.total}</div>
        </td>
        <td style="width:25%;padding:10px;border:1px solid #CBE3FA;background:#FEF3C7;text-align:center;">
          <div style="font-size:10px;color:#92400e;text-transform:uppercase;font-weight:700;">Menunggu / Proses</div>
          <div style="font-size:18px;font-weight:800;color:#92400e;margin-top:2px;">${stats.pendingCount} / ${stats.processCount}</div>
        </td>
        <td style="width:25%;padding:10px;border:1px solid #CBE3FA;background:#D1FAE5;text-align:center;">
          <div style="font-size:10px;color:#065f46;text-transform:uppercase;font-weight:700;">Selesai</div>
          <div style="font-size:18px;font-weight:800;color:#065f46;margin-top:2px;">${stats.doneCount}</div>
        </td>
        <td style="width:25%;padding:10px;border:1px solid #CBE3FA;background:#F8FBFF;text-align:center;">
          <div style="font-size:10px;color:#475569;text-transform:uppercase;font-weight:700;">Rata-rata Rating</div>
          <div style="font-size:18px;font-weight:800;color:#094382;margin-top:2px;">${escapeHtml(stats.avgRating)}</div>
        </td>
      </tr>
    </table>

    ${cardsHtml}

    <div style="margin-top:18px;padding-top:10px;border-top:1px solid #cbd5e1;font-size:11px;color:#64748b;text-align:center;">
      Salinan resmi arsip komentar &amp; komplain pelanggan ${escapeHtml(WORKSPACE_NAME)}. Disimpan untuk dokumentasi purna jual &amp; peningkatan layanan.
    </div>
  </div>
</body>
</html>`;
}

export async function exportTicketsToWordDoc(
  tickets: ExportableComplaintTicket[],
  filenamePrefix = 'Laporan-Komplain-Kavana-Terpal'
): Promise<void> {
  const html = await buildRichReportHtml(
    tickets,
    'Laporan Arsip Komplain & Komentar Pembeli',
    true
  );
  const blob = new Blob([`\uFEFF${html}`], { type: 'application/msword;charset=utf-8;' });
  triggerBlobDownload(blob, `${filenamePrefix}-${getTodayStamp()}.doc`);
}

export function exportTicketsToJsonBackup(
  tickets: ExportableComplaintTicket[],
  filenamePrefix = 'Cadangan-Arsip-Komplain-Kavana-Terpal'
): void {
  const payload = {
    source: WORKSPACE_NAME,
    exportedAt: new Date().toISOString(),
    totalTickets: tickets.length,
    tickets,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8;',
  });
  triggerBlobDownload(blob, `${filenamePrefix}-${getTodayStamp()}.json`);
}

export function parseTicketsFromJsonBackup(rawText: string): ExportableComplaintTicket[] {
  const parsed = JSON.parse(rawText) as
    | { tickets?: ExportableComplaintTicket[] }
    | ExportableComplaintTicket[];
  const list = Array.isArray(parsed) ? parsed : parsed.tickets;
  if (!Array.isArray(list)) {
    throw new Error('Format file cadangan tidak valid.');
  }
  return list.filter(
    (item): item is ExportableComplaintTicket =>
      Boolean(item && typeof item === 'object' && item.ticketCode && item.customerName && item.detail)
  );
}
