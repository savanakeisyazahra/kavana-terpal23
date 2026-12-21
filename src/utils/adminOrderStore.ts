import * as XLSX from 'xlsx';
import { formatRupiah } from '../data/catalog';

export const ADMIN_ORDERS_STORAGE_KEY = 'kavana_admin_orders_v1';
export const ADMIN_DRIVE_FOLDER_URL =
  'https://drive.google.com/drive/folders/1baUGeaAdA668giuvUCLE8rN-ryQeYBM7';

export type OrderModelType = 'Persegi' | 'Bulat' | 'Tanpa Rangka';

export type OrderMaterialType = 'A8' | 'A12' | 'A15' | 'A20' | 'Semi Karet' | 'Orchid';

export type PaymentStatusType = 'Belum Bayar' | 'DP 50%' | 'Lunas';

export type ShippingStatusType = 'Menunggu' | 'Produksi' | 'Dikirim' | 'Selesai';

export type VerificationStatusType = 'Belum Diverifikasi' | 'Kurang Bayar' | 'Lunas Terverifikasi';

export const SOP_MATERIALS: OrderMaterialType[] = [
  'A8',
  'A12',
  'A15',
  'A20',
  'Semi Karet',
  'Orchid',
];

export const SOP_MODELS: OrderModelType[] = ['Persegi', 'Bulat', 'Tanpa Rangka'];

export const PAYMENT_STATUS_OPTIONS: PaymentStatusType[] = ['Belum Bayar', 'DP 50%', 'Lunas'];

export const SHIPPING_STATUS_OPTIONS: ShippingStatusType[] = [
  'Menunggu',
  'Produksi',
  'Dikirim',
  'Selesai',
];

export const VERIFICATION_STATUS_OPTIONS: VerificationStatusType[] = [
  'Belum Diverifikasi',
  'Kurang Bayar',
  'Lunas Terverifikasi',
];

export interface AdminOrderRecord {
  id: string;
  orderDate: string; // YYYY-MM-DD
  orderCode: string; // e.g. KT-20261221-1234
  customerName: string;
  customerPhone: string;
  addressCity: string;
  model: OrderModelType;
  material: OrderMaterialType;
  sizeLabel: string;
  qty: number;
  totalPrice: number;
  paymentStatus: PaymentStatusType;
  shippingStatus: ShippingStatusType;
  transferDate: string; // YYYY-MM-DD or ''
  paidAmount: number;
  verificationStatus: VerificationStatusType;
  productName: string;
  paymentMethod: string;
  source: 'Web Checkout' | 'WhatsApp' | 'Manual';
  notes: string;
  createdAt: string;
}

export interface ReceiptItemForLog {
  name: string;
  variantLabel: string;
  quantity: number;
  unitPrice: number;
  customNote?: string;
}

export interface ReceiptSnapshotForLog {
  receiptNumber: string;
  orderDateIso: string;
  customerName: string;
  phone: string;
  address: string;
  districtCity: string;
  paymentMethod: string;
  dpAmount: number;
  shippingService: string;
  notes: string;
  items: ReceiptItemForLog[];
}

export interface MaterialRecapRow {
  material: OrderMaterialType;
  qtySold: number;
  totalRevenue: number;
  orderCount: number;
  sharePercent: number;
}

export interface ModelRecapRow {
  model: OrderModelType;
  unitCount: number;
  totalRevenue: number;
  orderCount: number;
  contributionPercent: number;
}

export interface PaymentAuditRow {
  id: string;
  transferDate: string;
  orderCode: string;
  customerName: string;
  billedAmount: number;
  paidAmount: number;
  difference: number;
  verificationStatus: VerificationStatusType;
  paymentStatus: PaymentStatusType;
}

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatShortIdDate(iso: string): string {
  if (!iso) return '-';
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  const dt = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  if (Number.isNaN(dt.getTime())) return iso;
  return dt.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function inferModelFromText(raw: string): OrderModelType {
  const text = raw.toLowerCase();
  if (
    text.includes('tanpa rangka') ||
    text.includes('terpal saja') ||
    text.includes('karpet talang') ||
    text.includes('lembaran') ||
    text.includes('penutup') ||
    text.includes('tenda') ||
    text.includes('jemur')
  ) {
    return 'Tanpa Rangka';
  }
  if (
    text.includes('kotak') ||
    text.includes('persegi') ||
    /\d+\s*[x×]\s*\d+\s*[x×]\s*[\d.,]+/.test(text)
  ) {
    return 'Persegi';
  }
  return 'Bulat';
}

export function inferMaterialFromText(raw: string): OrderMaterialType {
  const text = raw.toLowerCase();
  if (text.includes('orchid') || text.includes('orkid')) return 'Orchid';
  if (text.includes('semi karet') || text.includes('semikaret') || text.includes('karet')) {
    return 'Semi Karet';
  }
  if (/\ba\s*20\b/.test(text)) return 'A20';
  if (/\ba\s*15\b/.test(text)) return 'A15';
  if (/\ba\s*12\b/.test(text)) return 'A12';
  if (/\ba\s*8\b/.test(text)) return 'A8';
  return 'Semi Karet';
}

export function inferSizeFromText(raw: string): string {
  const dMatch = raw.match(/(D\s*\d+(?:[.,]\d+)?(?:\s*t\s*\d+(?:[.,]\d+)?)?)/i);
  if (dMatch) return dMatch[1].replace(/\s+/g, ' ').trim();

  const diamMatch = raw.match(/(Ø\s*[\d.,]+\s*m?\s*[x×]\s*T?\s*[\d.,]+\s*m?)/i);
  if (diamMatch) return diamMatch[1].trim();

  const boxMatch = raw.match(/(\d+(?:[.,]\d+)?\s*[x×]\s*\d+(?:[.,]\d+)?(?:\s*[x×]\s*\d+(?:[.,]\d+)?)?\s*m?)/i);
  if (boxMatch) return boxMatch[1].trim();

  return 'Custom / Standar';
}

export function computeVerificationStatus(
  billedAmount: number,
  paidAmount: number
): VerificationStatusType {
  if (paidAmount <= 0) return 'Belum Diverifikasi';
  if (paidAmount >= billedAmount && billedAmount > 0) return 'Lunas Terverifikasi';
  return 'Kurang Bayar';
}

export function loadAdminOrders(): AdminOrderRecord[] {
  try {
    const raw = window.localStorage.getItem(ADMIN_ORDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as AdminOrderRecord[];
  } catch {
    return [];
  }
}

export function saveAdminOrders(orders: AdminOrderRecord[]): void {
  try {
    window.localStorage.setItem(ADMIN_ORDERS_STORAGE_KEY, JSON.stringify(orders.slice(0, 500)));
  } catch {
    // Ignore storage quota errors
  }
}

export function appendAdminOrders(newOrders: AdminOrderRecord[]): AdminOrderRecord[] {
  const existing = loadAdminOrders();
  const merged = [...newOrders, ...existing].slice(0, 500);
  saveAdminOrders(merged);
  return merged;
}

export function createAdminOrdersFromReceipt(snapshot: ReceiptSnapshotForLog): AdminOrderRecord[] {
  const isLunasMethod =
    snapshot.paymentMethod.toLowerCase().includes('lunas') ||
    snapshot.paymentMethod.toLowerCase().includes('transfer');
  const isDpMethod = snapshot.paymentMethod.toLowerCase().includes('dp');

  const paymentStatus: PaymentStatusType = isLunasMethod
    ? 'Belum Bayar'
    : isDpMethod
      ? 'DP 50%'
      : 'Belum Bayar';

  const addressParts = [snapshot.districtCity.trim() || snapshot.address.trim()].filter(Boolean);
  const addressCity = addressParts.join(', ') || '-';
  const nowIso = new Date().toISOString();

  return snapshot.items.map((item, idx) => {
    const combinedText = `${item.name} ${item.variantLabel} ${item.customNote ?? ''}`;
    const totalPrice = item.unitPrice * item.quantity;
    const paidAmount = 0;

    return {
      id: `${snapshot.receiptNumber}-${idx + 1}-${Date.now().toString(36)}`,
      orderDate: snapshot.orderDateIso || getTodayIso(),
      orderCode: snapshot.receiptNumber,
      customerName: snapshot.customerName || 'Pelanggan',
      customerPhone: snapshot.phone || '-',
      addressCity,
      model: inferModelFromText(combinedText),
      material: inferMaterialFromText(combinedText),
      sizeLabel: inferSizeFromText(item.variantLabel || item.name),
      qty: Math.max(1, item.quantity),
      totalPrice,
      paymentStatus,
      shippingStatus: 'Menunggu',
      transferDate: '',
      paidAmount,
      verificationStatus: computeVerificationStatus(totalPrice, paidAmount),
      productName: item.name,
      paymentMethod: snapshot.paymentMethod,
      source: 'Web Checkout',
      notes: [item.customNote, snapshot.notes].filter(Boolean).join(' · '),
      createdAt: nowIso,
    };
  });
}

function parseRupiahNumber(str: string): number {
  const digits = str.replace(/[^\d]/g, '');
  const value = Number(digits);
  return Number.isFinite(value) ? value : 0;
}

function parseFlexibleDateToIso(text: string): string {
  const isoMatch = text.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) return `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`;

  const dmyMatch = text.match(/(\d{1,2})[/-](\d{1,2})[/-](\d{4})/);
  if (dmyMatch) {
    const d = dmyMatch[1].padStart(2, '0');
    const m = dmyMatch[2].padStart(2, '0');
    return `${dmyMatch[3]}-${m}-${d}`;
  }

  const monthMap: Record<string, string> = {
    januari: '01',
    februari: '02',
    maret: '03',
    april: '04',
    mei: '05',
    juni: '06',
    juli: '07',
    agustus: '08',
    september: '09',
    oktober: '10',
    november: '11',
    desember: '12',
  };
  const indoMatch = text
    .toLowerCase()
    .match(/(\d{1,2})\s+(januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember)\s+(\d{4})/);
  if (indoMatch) {
    return `${indoMatch[3]}-${monthMap[indoMatch[2]]}-${indoMatch[1].padStart(2, '0')}`;
  }

  return getTodayIso();
}

export function parseWhatsAppOrderText(rawText: string): AdminOrderRecord[] {
  const clean = rawText.replace(/\*/g, '').trim();
  if (!clean) return [];

  const getField = (patterns: RegExp[]): string => {
    for (const re of patterns) {
      const m = clean.match(re);
      if (m && m[1]) return m[1].trim();
    }
    return '';
  };

  const receiptCodeRaw = getField([
    /No\.?\s*Nota\s*:\s*#?([A-Za-z0-9-]+)/i,
    /Kode\s*(?:Order|Pesanan)\s*:\s*#?([A-Za-z0-9-]+)/i,
  ]);
  const orderDateRaw = getField([
    /Tgl\.?\s*Pemesanan\s*:\s*(.+)/i,
    /Tanggal\s*:\s*(.+)/i,
  ]);
  const orderDate = orderDateRaw ? parseFlexibleDateToIso(orderDateRaw) : getTodayIso();
  const orderCode =
    receiptCodeRaw || `WA-${orderDate.replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;

  const customerName =
    getField([
      /Nama\s*Pembeli\s*:\s*(.+)/i,
      /Nama\s*Pelanggan\s*:\s*(.+)/i,
      /Nama\s*:\s*(.+)/i,
    ]) || 'Pelanggan WhatsApp';

  const customerPhone =
    getField([
      /No\.?\s*WhatsApp\s*:\s*([+\d\s-]+)/i,
      /No\.?\s*(?:WA|HP|Telp)\s*:\s*([+\d\s-]+)/i,
      /(08\d{7,12})/,
    ]) || '-';

  const addressCity =
    getField([
      /Alamat\s*Kirim\s*:\s*(.+)/i,
      /Alamat\s*(?:\/Kota)?\s*:\s*(.+)/i,
      /Kota\s*:\s*(.+)/i,
    ]) || '-';

  const paymentMethod =
    getField([/Pembayaran\s*:\s*(.+)/i, /Metode\s*Bayar\s*:\s*(.+)/i]) || 'Konfirmasi WA';

  const notes = getField([/Catatan\s*(?:Toko)?\s*:\s*(.+)/i]);
  const nowIso = new Date().toISOString();

  // Check structured CartDrawer receipt items first:
  // "1. Product Name\n   Variasi : ...\n   Harga   : 2 unit × Rp 500.000 = Rp 1.000.000"
  const structuredSectionMatch = clean.match(
    /RINCIAN BARANG DIBELI[^\n]*\n([\s\S]*?)(?:\n-{4,}|\n={4,}|PENGIRIMAN & PEMBAYARAN|$)/i
  );

  if (structuredSectionMatch && structuredSectionMatch[1]) {
    const blocks = structuredSectionMatch[1]
      .split(/\n(?=\d+\.\s+)/)
      .map((b) => b.trim())
      .filter(Boolean);

    const parsedItems: AdminOrderRecord[] = [];
    blocks.forEach((block, idx) => {
      const lines = block.split('\n').map((l) => l.trim());
      const titleLine = lines[0]?.replace(/^\d+\.\s*/, '').trim() || 'Produk Kolam Terpal';
      const variasiMatch = block.match(/Variasi\s*:\s*(.+)/i);
      const spekMatch = block.match(/Spek\s*:\s*(.+)/i);
      const hargaMatch = block.match(/Harga\s*:\s*(\d+)\s*unit[^=]*=\s*Rp?\s*([\d.,]+)/i);

      const qty = hargaMatch ? Math.max(1, Number(hargaMatch[1])) : 1;
      const totalPrice = hargaMatch ? parseRupiahNumber(hargaMatch[2]) : 0;
      const combined = `${titleLine} ${variasiMatch?.[1] ?? ''} ${spekMatch?.[1] ?? ''}`;

      parsedItems.push({
        id: `${orderCode}-wa-${idx + 1}-${Date.now().toString(36)}`,
        orderDate,
        orderCode,
        customerName,
        customerPhone: customerPhone.trim(),
        addressCity,
        model: inferModelFromText(combined),
        material: inferMaterialFromText(combined),
        sizeLabel: inferSizeFromText(variasiMatch?.[1] || titleLine),
        qty,
        totalPrice,
        paymentStatus: 'Belum Bayar',
        shippingStatus: 'Menunggu',
        transferDate: '',
        paidAmount: 0,
        verificationStatus: 'Belum Diverifikasi',
        productName: titleLine,
        paymentMethod,
        source: 'WhatsApp',
        notes: [spekMatch?.[1], notes].filter(Boolean).join(' · '),
        createdAt: nowIso,
      });
    });

    if (parsedItems.length > 0) return parsedItems;
  }

  // Fallback for general free-form WhatsApp chat message
  const qtyMatch =
    clean.match(/Qty\s*:\s*(\d+)/i) ||
    clean.match(/Jumlah\s*:\s*(\d+)/i) ||
    clean.match(/(\d+)\s*(?:unit|pcs|buah|set)\b/i);
  const qty = qtyMatch ? Math.max(1, Number(qtyMatch[1])) : 1;

  const totalRaw =
    getField([
      /TOTAL\s*TAGIHAN\s*:\s*(.+)/i,
      /Total\s*(?:Harga)?\s*:\s*(.+)/i,
      /Estimasi\s*Harga\s*:\s*(.+)/i,
      /Subtotal\s*:\s*(.+)/i,
    ]) || '';
  const totalPrice = totalRaw
    ? parseRupiahNumber(totalRaw)
    : (() => {
        const rpMatch = clean.match(/Rp\.?\s*([\d.]{4,})/i);
        return rpMatch ? parseRupiahNumber(rpMatch[1]) : 0;
      })();

  const productName =
    getField([/Produk\s*:\s*(.+)/i, /Pesanan\s*:\s*(.+)/i]) ||
    'Pesanan Kolam Terpal (via WA)';

  return [
    {
      id: `${orderCode}-wa-1-${Date.now().toString(36)}`,
      orderDate,
      orderCode,
      customerName,
      customerPhone: customerPhone.trim(),
      addressCity,
      model: inferModelFromText(clean),
      material: inferMaterialFromText(clean),
      sizeLabel: inferSizeFromText(clean),
      qty,
      totalPrice,
      paymentStatus: 'Belum Bayar',
      shippingStatus: 'Menunggu',
      transferDate: '',
      paidAmount: 0,
      verificationStatus: 'Belum Diverifikasi',
      productName,
      paymentMethod,
      source: 'WhatsApp',
      notes: notes || clean.slice(0, 140),
      createdAt: nowIso,
    },
  ];
}

export function computeMaterialRecap(orders: AdminOrderRecord[]): MaterialRecapRow[] {
  const totalRevenueAll = orders.reduce((sum, o) => sum + o.totalPrice, 0);
  return SOP_MATERIALS.map((material) => {
    const matching = orders.filter((o) => o.material === material);
    const qtySold = matching.reduce((sum, o) => sum + o.qty, 0);
    const totalRevenue = matching.reduce((sum, o) => sum + o.totalPrice, 0);
    return {
      material,
      qtySold,
      totalRevenue,
      orderCount: matching.length,
      sharePercent: totalRevenueAll > 0 ? (totalRevenue / totalRevenueAll) * 100 : 0,
    };
  });
}

export function computeModelRecap(orders: AdminOrderRecord[]): ModelRecapRow[] {
  const totalUnitsAll = orders.reduce((sum, o) => sum + o.qty, 0);
  return SOP_MODELS.map((model) => {
    const matching = orders.filter((o) => o.model === model);
    const unitCount = matching.reduce((sum, o) => sum + o.qty, 0);
    const totalRevenue = matching.reduce((sum, o) => sum + o.totalPrice, 0);
    return {
      model,
      unitCount,
      totalRevenue,
      orderCount: matching.length,
      contributionPercent: totalUnitsAll > 0 ? (unitCount / totalUnitsAll) * 100 : 0,
    };
  });
}

export function computePaymentAudit(orders: AdminOrderRecord[]): PaymentAuditRow[] {
  return orders.map((o) => ({
    id: o.id,
    transferDate: o.transferDate,
    orderCode: o.orderCode,
    customerName: o.customerName,
    billedAmount: o.totalPrice,
    paidAmount: o.paidAmount,
    difference: o.totalPrice - o.paidAmount,
    verificationStatus: o.verificationStatus,
    paymentStatus: o.paymentStatus,
  }));
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function exportAdminWorkbookXlsx(orders: AdminOrderRecord[]): void {
  const workbook = XLSX.utils.book_new();
  const stamp = getTodayIso();

  // Sheet 1: Log Pesanan (Orders) — exact SOP columns
  const logHeaders = [
    'Tanggal',
    'Kode Order',
    'Nama Pelanggan',
    'No. WhatsApp',
    'Alamat/Kota',
    'Model Kolam',
    'Jenis Bahan',
    'Ukuran',
    'Qty',
    'Total Harga',
    'Status Bayar',
    'Status Kirim',
    'Sumber',
    'Catatan',
  ];

  const logRows = orders.map((o) => [
    o.orderDate,
    o.orderCode,
    o.customerName,
    o.customerPhone,
    o.addressCity,
    o.model,
    o.material,
    o.sizeLabel,
    o.qty,
    o.totalPrice,
    o.paymentStatus,
    o.shippingStatus,
    o.source,
    o.notes,
  ]);

  const totalQty = orders.reduce((s, o) => s + o.qty, 0);
  const totalRevenue = orders.reduce((s, o) => s + o.totalPrice, 0);

  const logAoa: (string | number)[][] = [
    logHeaders,
    ...logRows,
    ['TOTAL', `${orders.length} baris`, '', '', '', '', '', '', totalQty, totalRevenue, '', '', '', ''],
  ];

  const wsLog = XLSX.utils.aoa_to_sheet(logAoa);
  wsLog['!cols'] = [
    { wch: 12 },
    { wch: 20 },
    { wch: 22 },
    { wch: 16 },
    { wch: 26 },
    { wch: 15 },
    { wch: 14 },
    { wch: 18 },
    { wch: 7 },
    { wch: 16 },
    { wch: 14 },
    { wch: 13 },
    { wch: 14 },
    { wch: 28 },
  ];
  // Apply Excel number format for Total Harga column
  for (let r = 1; r <= logRows.length + 1; r++) {
    const cellRef = XLSX.utils.encode_cell({ r, c: 9 });
    if (wsLog[cellRef] && typeof wsLog[cellRef].v === 'number') {
      wsLog[cellRef].z = '#,##0';
    }
  }
  XLSX.utils.book_append_sheet(workbook, wsLog, 'Log Pesanan');

  // Sheet 2: Rekap per Bahan — exact SOP columns
  const matRecap = computeMaterialRecap(orders);
  const matAoa: (string | number)[][] = [
    ['Jenis Bahan', 'Jumlah Terjual', 'Total Omzet', 'Persentase Omzet'],
    ...matRecap.map((r) => [
      r.material,
      r.qtySold,
      r.totalRevenue,
      `${r.sharePercent.toFixed(1)}%`,
    ]),
    ['TOTAL', totalQty, totalRevenue, totalRevenue > 0 ? '100.0%' : '0.0%'],
  ];
  const wsMat = XLSX.utils.aoa_to_sheet(matAoa);
  wsMat['!cols'] = [{ wch: 18 }, { wch: 16 }, { wch: 18 }, { wch: 18 }];
  for (let r = 1; r <= matRecap.length + 1; r++) {
    const cellRef = XLSX.utils.encode_cell({ r, c: 2 });
    if (wsMat[cellRef] && typeof wsMat[cellRef].v === 'number') {
      wsMat[cellRef].z = '#,##0';
    }
  }
  XLSX.utils.book_append_sheet(workbook, wsMat, 'Rekap per Bahan');

  // Sheet 3: Rekap per Model — exact SOP columns
  const modelRecap = computeModelRecap(orders);
  const modelAoa: (string | number)[][] = [
    ['Model Kolam', 'Jumlah Unit', 'Persentase Kontribusi', 'Total Omzet'],
    ...modelRecap.map((r) => [
      r.model,
      r.unitCount,
      `${r.contributionPercent.toFixed(1)}%`,
      r.totalRevenue,
    ]),
    ['TOTAL', totalQty, totalQty > 0 ? '100.0%' : '0.0%', totalRevenue],
  ];
  const wsModel = XLSX.utils.aoa_to_sheet(modelAoa);
  wsModel['!cols'] = [{ wch: 18 }, { wch: 14 }, { wch: 22 }, { wch: 18 }];
  for (let r = 1; r <= modelRecap.length + 1; r++) {
    const cellRef = XLSX.utils.encode_cell({ r, c: 3 });
    if (wsModel[cellRef] && typeof wsModel[cellRef].v === 'number') {
      wsModel[cellRef].z = '#,##0';
    }
  }
  XLSX.utils.book_append_sheet(workbook, wsModel, 'Rekap per Model');

  // Sheet 4: Audit Pembayaran — exact SOP columns
  const auditRows = computePaymentAudit(orders);
  const totalPaid = auditRows.reduce((s, r) => s + r.paidAmount, 0);
  const auditAoa: (string | number)[][] = [
    [
      'Tanggal Transfer',
      'Kode Order',
      'Nama Pelanggan',
      'Nominal Tagihan',
      'Nominal Masuk',
      'Selisih',
      'Status Verifikasi',
    ],
    ...auditRows.map((r) => [
      r.transferDate || '-',
      r.orderCode,
      r.customerName,
      r.billedAmount,
      r.paidAmount,
      r.difference,
      r.verificationStatus,
    ]),
    ['TOTAL', `${auditRows.length} transaksi`, '', totalRevenue, totalPaid, totalRevenue - totalPaid, ''],
  ];
  const wsAudit = XLSX.utils.aoa_to_sheet(auditAoa);
  wsAudit['!cols'] = [
    { wch: 17 },
    { wch: 20 },
    { wch: 22 },
    { wch: 17 },
    { wch: 17 },
    { wch: 16 },
    { wch: 22 },
  ];
  for (let r = 1; r <= auditRows.length + 1; r++) {
    for (const c of [3, 4, 5]) {
      const cellRef = XLSX.utils.encode_cell({ r, c });
      if (wsAudit[cellRef] && typeof wsAudit[cellRef].v === 'number') {
        wsAudit[cellRef].z = '#,##0';
      }
    }
  }
  XLSX.utils.book_append_sheet(workbook, wsAudit, 'Audit Pembayaran');

  XLSX.writeFile(workbook, `Rekap_Admin_Kavana_Terpal_${stamp}.xlsx`);
}

export function exportAdminJsonBackup(orders: AdminOrderRecord[]): void {
  const payload = {
    app: 'Kavana Terpal',
    version: 1,
    exportedAt: new Date().toISOString(),
    orders,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  triggerDownload(blob, `Cadangan_Pesanan_Kavana_${getTodayIso()}.json`);
}

export function parseAdminJsonBackup(text: string): AdminOrderRecord[] {
  const parsed = JSON.parse(text);
  const list = Array.isArray(parsed) ? parsed : Array.isArray(parsed?.orders) ? parsed.orders : [];
  if (!Array.isArray(list)) return [];
  return list.filter(
    (item): item is AdminOrderRecord =>
      item && typeof item === 'object' && typeof item.orderCode === 'string' && typeof item.qty === 'number'
  );
}

export function formatAdminSummaryText(orders: AdminOrderRecord[]): string {
  const totalUnits = orders.reduce((s, o) => s + o.qty, 0);
  const totalRevenue = orders.reduce((s, o) => s + o.totalPrice, 0);
  const totalPaid = orders.reduce((s, o) => s + o.paidAmount, 0);
  const matRecap = computeMaterialRecap(orders);
  const modelRecap = computeModelRecap(orders);

  const matLines = matRecap
    .map((r) => `- ${r.material}: ${r.qtySold} unit (${formatRupiah(r.totalRevenue)})`)
    .join('\n');

  const modelLines = modelRecap
    .map((r) => `- ${r.model}: ${r.unitCount} unit (${r.contributionPercent.toFixed(1)}%)`)
    .join('\n');

  return (
    `*REKAP ADMIN KAVANA TERPAL (${formatShortIdDate(getTodayIso())})*\n` +
    `Total Baris Pesanan : ${orders.length}\n` +
    `Total Unit Terjual  : ${totalUnits} unit\n` +
    `Total Omzet         : ${formatRupiah(totalRevenue)}\n` +
    `Total Dana Masuk    : ${formatRupiah(totalPaid)}\n` +
    `Sisa Belum Masuk    : ${formatRupiah(Math.max(0, totalRevenue - totalPaid))}\n\n` +
    `*REKAP PER BAHAN*\n${matLines}\n\n` +
    `*REKAP PER MODEL*\n${modelLines}`
  );
}
