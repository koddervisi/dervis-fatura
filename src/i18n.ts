export type Lang = 'tr' | 'en';

export interface Dict {
  appName: string;
  appSubtitle: string;
  privacyBadge: string;
  sampleBtn: string;
  downloadPdf: string;
  generatingPdf: string;
  saveBtn: string;
  historyBtn: string;
  noHistory: string;
  resetBtn: string;
  docTypeProforma: string;
  docTypeQuote: string;
  invoiceNo: string;
  issueDate: string;
  dueDate: string;
  currency: string;
  logoUpload: string;
  logoRemove: string;
  senderTitle: string;
  senderName: string;
  senderTaxId: string;
  senderIban: string;
  clientTitle: string;
  clientName: string;
  clientContact: string;
  itemsTitle: string;
  addItem: string;
  itemDesc: string;
  itemQty: string;
  itemPrice: string;
  itemTotal: string;
  taxPaymentTitle: string;
  kdvLabel: string;
  stopajLabel: string;
  ibanQrLabel: string;
  notesLabel: string;
  subtotal: string;
  kdv: string;
  stopaj: string;
  grandTotal: string;
  previewBadgeProforma: string;
  previewBadgeQuote: string;
  previewFrom: string;
  previewTo: string;
  previewDate: string;
  previewDue: string;
  previewQrTitle: string;
  previewQrSub: string;
  previewFooter: string;
  toastDownloaded: string;
  toastSaved: string;
  toastSampleLoaded: string;
  loadBtn: string;
}

export const I18N: Record<Lang, Dict> = {
  tr: {
    appName: 'Derviş Fatura',
    appSubtitle: 'Proforma Fatura & Teklif',
    privacyBadge: '0 Byte Sunucu · %100 Tarayıcı İçi',
    sampleBtn: 'Örnek Teklif Doldur',
    downloadPdf: 'PDF İndir',
    generatingPdf: 'Hazırlanıyor...',
    saveBtn: 'Kaydet',
    historyBtn: 'Kayıtlar',
    noHistory: 'Henüz kayıtlı teklif yok.',
    resetBtn: 'Sıfırla',
    docTypeProforma: 'Proforma Fatura',
    docTypeQuote: 'Fiyat Teklifi',
    invoiceNo: 'Belge No',
    issueDate: 'Tarih',
    dueDate: 'Vade',
    currency: 'Para Birimi',
    logoUpload: 'Logo',
    logoRemove: 'Kaldır',
    senderTitle: 'DÜZENLEYEN (FREELANCER / FİRMA)',
    senderName: 'Ad Soyad / Ünvan',
    senderTaxId: 'VKN / TCKN',
    senderIban: 'IBAN (QR Kod İçin)',
    clientTitle: 'MÜŞTERİ BİLGİLERİ',
    clientName: 'Müşteri / Firma Adı',
    clientContact: 'E-posta / Adres',
    itemsTitle: 'HİZMET & ÜRÜN KALEMLERİ',
    addItem: 'Kalem Ekle',
    itemDesc: 'Açıklama',
    itemQty: 'Adet',
    itemPrice: 'Birim Fiyat',
    itemTotal: 'Tutar',
    taxPaymentTitle: 'VERGİ & ÖDEME AYARLARI',
    kdvLabel: 'KDV Oranı',
    stopajLabel: 'Stopaj %20',
    ibanQrLabel: 'IBAN QR Kodu',
    notesLabel: 'Ödeme Notu',
    subtotal: 'Ara Toplam',
    kdv: 'KDV',
    stopaj: 'Stopaj (-%20)',
    grandTotal: 'Genel Toplam',
    previewBadgeProforma: 'PROFORMA FATURA',
    previewBadgeQuote: 'FİYAT TEKLİFİ',
    previewFrom: 'DÜZENLEYEN',
    previewTo: 'SAYIN / MÜŞTERİ',
    previewDate: 'Tarih',
    previewDue: 'Vade',
    previewQrTitle: 'FAST / Havale IBAN QR',
    previewQrSub: 'Banka uygulamanızla okutup anında ödeme yapabilirsiniz.',
    previewFooter: '0 Byte Sunucu · Tarayıcıda yerel olarak üretildi · Derviş Fatura',
    toastDownloaded: 'A4 PDF indirildi · 0 Byte sunucuya gönderildi',
    toastSaved: 'Tarayıcı hafızasına kaydedildi (localStorage)',
    toastSampleLoaded: 'Örnek freelance teklifi yüklendi',
    loadBtn: 'Yükle',
  },
  en: {
    appName: 'Derviş Invoice',
    appSubtitle: 'Proforma Invoice & Quote',
    privacyBadge: '0 Bytes to Server · 100% Browser',
    sampleBtn: 'Load Sample',
    downloadPdf: 'Download PDF',
    generatingPdf: 'Generating...',
    saveBtn: 'Save',
    historyBtn: 'Saved',
    noHistory: 'No saved invoices yet.',
    resetBtn: 'Reset',
    docTypeProforma: 'Proforma Invoice',
    docTypeQuote: 'Price Quote',
    invoiceNo: 'Invoice #',
    issueDate: 'Date',
    dueDate: 'Due',
    currency: 'Currency',
    logoUpload: 'Logo',
    logoRemove: 'Remove',
    senderTitle: 'FROM (FREELANCER / STUDIO)',
    senderName: 'Name / Company',
    senderTaxId: 'Tax ID / VAT',
    senderIban: 'IBAN (For QR Code)',
    clientTitle: 'BILL TO (CLIENT)',
    clientName: 'Client / Company Name',
    clientContact: 'Email / Address',
    itemsTitle: 'LINE ITEMS',
    addItem: 'Add Item',
    itemDesc: 'Description',
    itemQty: 'Qty',
    itemPrice: 'Unit Price',
    itemTotal: 'Amount',
    taxPaymentTitle: 'TAX & PAYMENT',
    kdvLabel: 'VAT / KDV',
    stopajLabel: 'Withholding 20%',
    ibanQrLabel: 'IBAN QR Code',
    notesLabel: 'Payment Note',
    subtotal: 'Subtotal',
    kdv: 'VAT / KDV',
    stopaj: 'Withholding (-20%)',
    grandTotal: 'Grand Total',
    previewBadgeProforma: 'PROFORMA INVOICE',
    previewBadgeQuote: 'PRICE QUOTE',
    previewFrom: 'FROM',
    previewTo: 'BILL TO',
    previewDate: 'Date',
    previewDue: 'Due',
    previewQrTitle: 'Instant Bank Transfer QR',
    previewQrSub: 'Scan with your mobile banking app to copy IBAN & reference.',
    previewFooter: '0 Bytes to Server · Generated locally in browser · Derviş Invoice',
    toastDownloaded: 'A4 PDF downloaded · 0 Bytes sent to any server',
    toastSaved: 'Saved locally in browser (localStorage)',
    toastSampleLoaded: 'Sample freelance quote loaded',
    loadBtn: 'Load',
  },
};

export function detectInitialLang(): Lang {
  if (typeof window === 'undefined') return 'tr';
  const param = new URLSearchParams(window.location.search).get('lang')?.toLowerCase();
  if (param === 'en' || param === 'tr') return param;
  try {
    const stored = localStorage.getItem('dervis-fatura-lang');
    if (stored === 'en' || stored === 'tr') return stored;
  } catch {
    // ignore storage access errors
  }
  return 'tr';
}
