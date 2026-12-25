import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { CheckCircle2, Trash2, X } from 'lucide-react';
import { InvoiceEditor } from './components/InvoiceEditor';
import { InvoicePreview } from './components/InvoicePreview';
import { TopBar } from './components/TopBar';
import { detectInitialLang, I18N, type Lang } from './i18n';
import {
  buildIbanQrPayload,
  calculateInvoiceTotals,
  createEmptyInvoice,
  createSampleInvoice,
  formatCurrency,
  type InvoiceData,
  type LineItem,
} from './utils/invoiceMath';
import { exportInvoicePdf } from './utils/pdfExport';
import {
  deleteInvoiceRecord,
  loadSavedInvoices,
  saveInvoiceRecord,
  type SavedInvoiceRecord,
} from './utils/storage';

export default function App() {
  const [lang, setLang] = useState<Lang>(() => detectInitialLang());
  const [invoice, setInvoice] = useState<InvoiceData>(() => createSampleInvoice(detectInitialLang()));
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [savedList, setSavedList] = useState<SavedInvoiceRecord[]>(() => loadSavedInvoices());
  const [historyOpen, setHistoryOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const t = I18N[lang];

  const totals = useMemo(
    () => calculateInvoiceTotals(invoice.items, invoice.kdvRate, invoice.stopajEnabled),
    [invoice.items, invoice.kdvRate, invoice.stopajEnabled],
  );

  const qrPayload = useMemo(
    () =>
      buildIbanQrPayload({
        senderName: invoice.senderName,
        iban: invoice.senderIban,
        amount: totals.grandTotal,
        currency: invoice.currency,
        invoiceNo: invoice.invoiceNo,
      }),
    [invoice.senderName, invoice.senderIban, totals.grandTotal, invoice.currency, invoice.invoiceNo],
  );

  useEffect(() => {
    let cancelled = false;
    if (!invoice.showIbanQr || !invoice.senderIban.trim()) {
      setQrDataUrl(null);
      return;
    }
    QRCode.toDataURL(qrPayload, {
      width: 240,
      margin: 1,
      color: { dark: '#0F172A', light: '#FFFFFF' },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl(null);
      });
    return () => {
      cancelled = true;
    };
  }, [qrPayload, invoice.showIbanQr, invoice.senderIban]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const handleLangChange = (next: Lang) => {
    setLang(next);
    try {
      localStorage.setItem('dervis-fatura-lang', next);
    } catch {
      // ignore storage errors
    }
    const url = new URL(window.location.href);
    url.searchParams.set('lang', next);
    window.history.replaceState({}, '', url.toString());
  };

  const handleInvoicePatch = (patch: Partial<InvoiceData>) => {
    setInvoice((prev) => ({ ...prev, ...patch }));
  };

  const handleItemChange = (id: string, patch: Partial<LineItem>) => {
    setInvoice((prev) => ({
      ...prev,
      items: prev.items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    }));
  };

  const handleAddItem = () => {
    setInvoice((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          description: lang === 'en' ? 'Additional Service' : 'Ek Tasarım & Geliştirme',
          quantity: 1,
          unitPrice: prev.currency === 'TRY' ? 4500 : 250,
        },
      ],
    }));
  };

  const handleRemoveItem = (id: string) => {
    setInvoice((prev) => ({
      ...prev,
      items: prev.items.length > 1 ? prev.items.filter((i) => i.id !== id) : prev.items,
    }));
  };

  const handleLoadSample = () => {
    setInvoice(createSampleInvoice(lang));
    setToast(t.toastSampleLoaded);
  };

  const handleSave = () => {
    setSavedList(saveInvoiceRecord(invoice));
    setToast(t.toastSaved);
  };

  const handleReset = () => {
    setInvoice(createEmptyInvoice(lang));
  };

  const handleDownloadPdf = async () => {
    setIsExporting(true);
    try {
      await exportInvoicePdf(invoice, qrDataUrl, lang, t);
      setToast(t.toastDownloaded);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="studio-grid-bg flex h-screen flex-col overflow-hidden">
      <TopBar
        lang={lang}
        t={t}
        onLangChange={handleLangChange}
        onLoadSample={handleLoadSample}
        onDownloadPdf={handleDownloadPdf}
        onToggleHistory={() => setHistoryOpen((v) => !v)}
        savedCount={savedList.length}
        isExporting={isExporting}
      />

      <main className="mx-auto grid min-h-0 w-full max-w-[1280px] flex-1 grid-cols-1 gap-2.5 p-2.5 md:grid-cols-[1fr_446px]">
        <InvoiceEditor
          invoice={invoice}
          totals={totals}
          lang={lang}
          t={t}
          onChange={handleInvoicePatch}
          onItemChange={handleItemChange}
          onAddItem={handleAddItem}
          onRemoveItem={handleRemoveItem}
          onSave={handleSave}
          onReset={handleReset}
        />

        <InvoicePreview
          invoice={invoice}
          totals={totals}
          qrDataUrl={qrDataUrl}
          lang={lang}
          t={t}
        />
      </main>

      {/* Saved LocalStorage Drawer */}
      {historyOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-end bg-black/60 backdrop-blur-xs">
          <div className="flex h-full w-full max-w-sm flex-col border-l border-white/10 bg-[#111216] p-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <span className="font-mono text-xs font-bold text-white">
                {t.historyBtn} ({savedList.length})
              </span>
              <button
                type="button"
                onClick={() => setHistoryOpen(false)}
                className="rounded-md p-1 text-[#9AA4B2] hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-3 flex-1 space-y-2 overflow-y-auto">
              {savedList.length === 0 ? (
                <p className="py-8 text-center text-xs text-[#647084]">{t.noHistory}</p>
              ) : (
                savedList.map((rec) => {
                  const recTot = calculateInvoiceTotals(
                    rec.data.items,
                    rec.data.kdvRate,
                    rec.data.stopajEnabled,
                  );
                  return (
                    <div
                      key={`${rec.data.invoiceNo}-${rec.savedAt}`}
                      className="flex items-center justify-between rounded-lg border border-white/10 bg-[#09090b] p-2.5"
                    >
                      <div className="min-w-0">
                        <div className="truncate font-mono text-xs font-bold text-emerald-300">
                          #{rec.data.invoiceNo}
                        </div>
                        <div className="truncate text-xs text-white">
                          {rec.data.clientName || '—'}
                        </div>
                        <div className="font-mono text-[10px] text-[#9AA4B2]">
                          {formatCurrency(recTot.grandTotal, rec.data.currency, lang)}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setInvoice(rec.data);
                            setHistoryOpen(false);
                          }}
                          className="rounded-md bg-emerald-500/20 px-2 py-1 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500/30"
                        >
                          {t.loadBtn}
                        </button>
                        <button
                          type="button"
                          onClick={() => setSavedList(deleteInvoiceRecord(rec.data.invoiceNo))}
                          className="rounded-md p-1 text-[#647084] hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          data-testid="toast"
          role="status"
          className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full border border-emerald-500/45 bg-[#09090b]/95 px-4 py-2 font-mono text-xs font-semibold text-emerald-300 shadow-[0_12px_36px_rgba(0,0,0,0.75)] backdrop-blur-md"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
