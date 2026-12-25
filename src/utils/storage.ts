import type { InvoiceData } from './invoiceMath';

const HISTORY_KEY = 'dervis-fatura-history-v1';
const MAX_HISTORY = 15;

export interface SavedInvoiceRecord {
  savedAt: string;
  data: InvoiceData;
}

export function loadSavedInvoices(): SavedInvoiceRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (rec): rec is SavedInvoiceRecord =>
        Boolean(rec && typeof rec.savedAt === 'string' && rec.data && Array.isArray(rec.data.items)),
    );
  } catch {
    return [];
  }
}

export function saveInvoiceRecord(data: InvoiceData): SavedInvoiceRecord[] {
  const current = loadSavedInvoices();
  const nextRecord: SavedInvoiceRecord = {
    savedAt: new Date().toISOString(),
    data: { ...data, id: data.id || `inv-${Date.now()}` },
  };
  const deduped = current.filter((item) => item.data.invoiceNo !== data.invoiceNo);
  const next = [nextRecord, ...deduped].slice(0, MAX_HISTORY);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  } catch {
    // ignore quota errors
  }
  return next;
}

export function deleteInvoiceRecord(invoiceNo: string): SavedInvoiceRecord[] {
  const next = loadSavedInvoices().filter((item) => item.data.invoiceNo !== invoiceNo);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  return next;
}
