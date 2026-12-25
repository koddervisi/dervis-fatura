export type CurrencyCode = 'TRY' | 'USD' | 'EUR';
export type KdvRate = 0 | 10 | 20;
export type DocType = 'proforma' | 'quote';

export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface InvoiceData {
  id: string;
  docType: DocType;
  invoiceNo: string;
  issueDate: string;
  dueDate: string;
  currency: CurrencyCode;
  senderName: string;
  senderTaxId: string;
  senderIban: string;
  clientName: string;
  clientContact: string;
  items: LineItem[];
  kdvRate: KdvRate;
  stopajEnabled: boolean;
  showIbanQr: boolean;
  notes: string;
  logoDataUrl: string | null;
}

export interface InvoiceTotals {
  subtotal: number;
  kdv: number;
  stopaj: number;
  grandTotal: number;
}

export const CURRENCY_META: Record<CurrencyCode, { symbol: string; label: string }> = {
  TRY: { symbol: '₺', label: '₺ TRY' },
  USD: { symbol: '$', label: '$ USD' },
  EUR: { symbol: '€', label: '€ EUR' },
};

export const STOPAJ_RATE = 20;

export function roundMoney(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function calcLineTotal(item: Pick<LineItem, 'quantity' | 'unitPrice'>): number {
  const qty = Math.max(0, Number.isFinite(item.quantity) ? item.quantity : 0);
  const price = Math.max(0, Number.isFinite(item.unitPrice) ? item.unitPrice : 0);
  return roundMoney(qty * price);
}

/**
 * Computes invoice subtotal, KDV (+0/10/20%), optional Stopaj (-20% withholding),
 * and net payable grandTotal = subtotal + kdv - stopaj.
 */
export function calculateInvoiceTotals(
  items: ReadonlyArray<Pick<LineItem, 'quantity' | 'unitPrice'>>,
  kdvRate: KdvRate,
  stopajEnabled: boolean,
): InvoiceTotals {
  const subtotal = roundMoney(items.reduce((acc, item) => acc + calcLineTotal(item), 0));
  const safeRate = kdvRate === 0 || kdvRate === 10 || kdvRate === 20 ? kdvRate : 0;
  const kdv = roundMoney(subtotal * (safeRate / 100));
  const stopaj = stopajEnabled ? roundMoney(subtotal * (STOPAJ_RATE / 100)) : 0;
  const grandTotal = roundMoney(subtotal + kdv - stopaj);
  return { subtotal, kdv, stopaj, grandTotal };
}

export function formatCurrency(amount: number, currency: CurrencyCode, lang: 'tr' | 'en' = 'tr'): string {
  const locale = lang === 'tr' ? 'tr-TR' : 'en-US';
  const formatted = new Intl.NumberFormat(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(roundMoney(amount));
  const sym = CURRENCY_META[currency].symbol;
  return currency === 'TRY' ? `${formatted} ${sym}` : `${sym}${formatted}`;
}

export function formatIban(raw: string): string {
  const clean = raw.replace(/\s+/g, '').toUpperCase();
  return clean.replace(/(.{4})/g, '$1 ').trim();
}

export function buildIbanQrPayload(params: {
  senderName: string;
  iban: string;
  amount: number;
  currency: CurrencyCode;
  invoiceNo: string;
}): string {
  const cleanIban = params.iban.replace(/\s+/g, '').toUpperCase();
  const amountStr = roundMoney(params.amount).toFixed(2);
  const name = params.senderName.trim() || 'Dervis Fatura';
  const ref = params.invoiceNo.trim() || 'INV';
  return `IBAN:${cleanIban}\nALICI:${name}\nTUTAR:${amountStr} ${params.currency}\nACIKLAMA:${ref}`;
}

export function sanitizeFilename(raw: string): string {
  return (
    raw
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/gi, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '') || 'dervis-fatura'
  );
}

export function createSampleInvoice(lang: 'tr' | 'en' = 'tr'): InvoiceData {
  if (lang === 'en') {
    return {
      id: 'sample-en',
      docType: 'proforma',
      invoiceNo: 'DF-2026-042',
      issueDate: '2026-12-25',
      dueDate: '2027-01-08',
      currency: 'USD',
      senderName: 'Kerem Aydin — Studio Dervis',
      senderTaxId: 'VAT TR3940281920',
      senderIban: 'TR33 0006 1005 1978 6457 8413 26',
      clientName: 'Nordic Pixel Digital Ltd.',
      clientContact: 'billing@nordicpixel.io · Istanbul',
      items: [
        { id: 'i1', description: 'Next.js Landing Page & UI Design', quantity: 1, unitPrice: 1450 },
        { id: 'i2', description: 'Responsive Mobile & SEO Optimization', quantity: 1, unitPrice: 450 },
        { id: 'i3', description: 'Design System & Figma Handoff (Hours)', quantity: 6, unitPrice: 85 },
      ],
      kdvRate: 20,
      stopajEnabled: false,
      showIbanQr: true,
      notes: 'Payment due within 14 days via FAST / Wire transfer. Thank you for your business.',
      logoDataUrl: null,
    };
  }
  return {
    id: 'sample-tr',
    docType: 'proforma',
    invoiceNo: 'DF-2026-042',
    issueDate: '2026-12-25',
    dueDate: '2027-01-08',
    currency: 'TRY',
    senderName: 'Kerem Aydın · Yazılım & Tasarım',
    senderTaxId: 'VKN: 3940281920 · Kadıköy VD',
    senderIban: 'TR33 0006 1005 1978 6457 8413 26',
    clientName: 'Pera Dijital Teknoloji A.Ş.',
    clientContact: 'finans@peradijital.com.tr · İstanbul',
    items: [
      { id: 'i1', description: 'Kurumsal Web Sitesi UI/UX & React Geliştirme', quantity: 1, unitPrice: 28000 },
      { id: 'i2', description: 'Ödeme Entegrasyonu & SEO Performans Paketi', quantity: 1, unitPrice: 9500 },
      { id: 'i3', description: 'Teknik Danışmanlık & Yayına Alma (Saat)', quantity: 5, unitPrice: 1500 },
    ],
    kdvRate: 20,
    stopajEnabled: false,
    showIbanQr: true,
    notes: 'Ödeme vade tarihine kadar yukarıdaki IBAN hesabına FAST/Havale ile yapılabilir.',
    logoDataUrl: null,
  };
}

export function createEmptyInvoice(lang: 'tr' | 'en' = 'tr'): InvoiceData {
  const today = new Date().toISOString().slice(0, 10);
  const due = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);
  return {
    id: `inv-${Date.now()}`,
    docType: 'proforma',
    invoiceNo: 'DF-2026-001',
    issueDate: today,
    dueDate: due,
    currency: lang === 'en' ? 'USD' : 'TRY',
    senderName: '',
    senderTaxId: '',
    senderIban: 'TR33 0006 1005 1978 6457 8413 26',
    clientName: '',
    clientContact: '',
    items: [
      {
        id: 'row-1',
        description: lang === 'en' ? 'Web Design & Development' : 'Web Tasarım & Yazılım Hizmeti',
        quantity: 1,
        unitPrice: lang === 'en' ? 500 : 12000,
      },
    ],
    kdvRate: 20,
    stopajEnabled: false,
    showIbanQr: true,
    notes: lang === 'en' ? 'Payment due within 14 days.' : 'Ödeme 14 gün içerisinde yapılmalıdır.',
    logoDataUrl: null,
  };
}
