import { FileText } from 'lucide-react';
import type { Dict, Lang } from '../i18n';
import {
  calcLineTotal,
  formatCurrency,
  formatIban,
  type InvoiceData,
  type InvoiceTotals,
} from '../utils/invoiceMath';

interface InvoicePreviewProps {
  invoice: InvoiceData;
  totals: InvoiceTotals;
  qrDataUrl: string | null;
  lang: Lang;
  t: Dict;
}

export function InvoicePreview({ invoice, totals, qrDataUrl, lang, t }: InvoicePreviewProps) {
  const badgeText = invoice.docType === 'proforma' ? t.previewBadgeProforma : t.previewBadgeQuote;

  return (
    <aside className="flex h-full min-h-0 flex-col items-center justify-between rounded-xl border border-white/10 bg-[#111216]/90 p-2.5">
      {/* Crisp White A4 Paper Sheet */}
      <div
        data-testid="a4-preview"
        className="relative flex aspect-[210/297] h-full max-h-[662px] w-auto max-w-full flex-col overflow-hidden rounded-lg bg-white text-slate-900 shadow-[0_18px_50px_rgba(0,0,0,0.65)] ring-1 ring-white/15"
      >
        <div className="h-1.5 w-full bg-emerald-500" />

        <div className="flex flex-1 flex-col justify-between p-4 text-[10px]">
          <div>
            {/* Sheet Header */}
            <div className="flex items-start justify-between gap-2 border-b border-slate-200 pb-2.5">
              <div className="flex items-center gap-2">
                {invoice.logoDataUrl ? (
                  <img
                    src={invoice.logoDataUrl}
                    alt="Logo"
                    className="h-9 w-auto max-w-[78px] rounded object-contain"
                  />
                ) : (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-900 font-mono text-sm font-bold text-emerald-400">
                    D
                  </div>
                )}
                <div className="min-w-0">
                  <div className="truncate text-[11px] font-bold text-slate-900">
                    {invoice.senderName || t.appName}
                  </div>
                  <div className="truncate text-[9px] text-slate-500">
                    {invoice.senderTaxId || t.appSubtitle}
                  </div>
                </div>
              </div>

              <div className="shrink-0 text-right">
                <span className="inline-block rounded border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 font-mono text-[8px] font-bold tracking-wider text-emerald-700">
                  {badgeText}
                </span>
                <div className="mt-0.5 font-mono text-[11px] font-bold text-slate-900">
                  #{invoice.invoiceNo || 'DF-2026-001'}
                </div>
                <div className="text-[8px] text-slate-500">
                  {t.previewDate}: {invoice.issueDate} · {t.previewDue}: {invoice.dueDate}
                </div>
              </div>
            </div>

            {/* Parties */}
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              <div className="rounded-md bg-slate-50 p-2">
                <div className="font-mono text-[8px] font-bold tracking-wider text-slate-400">
                  {t.previewFrom}
                </div>
                <div className="mt-0.5 truncate text-[10px] font-bold text-slate-900">
                  {invoice.senderName || '—'}
                </div>
                <div className="truncate text-[8.5px] text-slate-600">{invoice.senderTaxId || '—'}</div>
                {invoice.senderIban && (
                  <div className="mt-0.5 truncate font-mono text-[8px] text-slate-700">
                    {formatIban(invoice.senderIban)}
                  </div>
                )}
              </div>

              <div className="rounded-md bg-slate-50 p-2">
                <div className="font-mono text-[8px] font-bold tracking-wider text-slate-400">
                  {t.previewTo}
                </div>
                <div className="mt-0.5 truncate text-[10px] font-bold text-slate-900">
                  {invoice.clientName || '—'}
                </div>
                <div className="line-clamp-2 text-[8.5px] text-slate-600">
                  {invoice.clientContact || '—'}
                </div>
              </div>
            </div>

            {/* Line Items Table */}
            <div className="mt-2.5 overflow-hidden rounded-md border border-slate-200">
              <div className="grid grid-cols-[1fr_28px_64px_68px] bg-slate-900 px-2 py-1 font-mono text-[8px] font-bold uppercase text-slate-100">
                <span>{t.itemDesc}</span>
                <span className="text-right">{t.itemQty}</span>
                <span className="text-right">{t.itemPrice}</span>
                <span className="text-right">{t.itemTotal}</span>
              </div>
              <div className="divide-y divide-slate-100">
                {invoice.items.slice(0, 6).map((item, idx) => (
                  <div
                    key={item.id}
                    className={`grid grid-cols-[1fr_28px_64px_68px] items-center px-2 py-1.5 text-[9px] ${
                      idx % 2 === 1 ? 'bg-slate-50/80' : 'bg-white'
                    }`}
                  >
                    <span className="truncate pr-1 font-medium text-slate-800">
                      {item.description || '—'}
                    </span>
                    <span className="text-right font-mono text-slate-600">{item.quantity}</span>
                    <span className="text-right font-mono text-slate-600">
                      {formatCurrency(item.unitPrice, invoice.currency, lang)}
                    </span>
                    <span className="text-right font-mono font-bold text-slate-900">
                      {formatCurrency(calcLineTotal(item), invoice.currency, lang)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Totals Block */}
            <div className="mt-2.5 flex justify-end">
              <div className="w-[215px] space-y-1">
                <div className="flex justify-between text-[9px] text-slate-600">
                  <span>{t.subtotal}</span>
                  <span className="font-mono font-semibold text-slate-800">
                    {formatCurrency(totals.subtotal, invoice.currency, lang)}
                  </span>
                </div>
                <div className="flex justify-between text-[9px] text-slate-600">
                  <span>
                    {t.kdv} (%{invoice.kdvRate})
                  </span>
                  <span className="font-mono font-semibold text-emerald-700">
                    +{formatCurrency(totals.kdv, invoice.currency, lang)}
                  </span>
                </div>
                {invoice.stopajEnabled && (
                  <div className="flex justify-between text-[9px] text-amber-700">
                    <span>{t.stopaj}</span>
                    <span className="font-mono font-semibold">
                      -{formatCurrency(totals.stopaj, invoice.currency, lang)}
                    </span>
                  </div>
                )}
                <div className="mt-1 flex items-center justify-between rounded-md bg-slate-900 px-2.5 py-1.5 text-white">
                  <span className="font-mono text-[8.5px] font-semibold uppercase text-slate-300">
                    {t.grandTotal}
                  </span>
                  <span
                    data-testid="preview-grand-total"
                    className="font-mono text-[12px] font-bold text-emerald-400"
                  >
                    {formatCurrency(totals.grandTotal, invoice.currency, lang)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom IBAN QR Payment Card + Footer */}
          <div className="mt-2">
            {invoice.showIbanQr && qrDataUrl ? (
              <div
                data-testid="preview-iban-qr"
                className="flex items-center gap-2.5 rounded-md border border-slate-200 bg-slate-50 p-2"
              >
                <img
                  src={qrDataUrl}
                  alt="IBAN QR"
                  className="h-[68px] w-[68px] shrink-0 rounded border border-slate-200 bg-white p-0.5"
                />
                <div className="min-w-0 flex-1">
                  <div className="font-mono text-[8.5px] font-bold text-emerald-700">
                    {t.previewQrTitle}
                  </div>
                  <div className="mt-0.5 truncate font-mono text-[9px] font-bold text-slate-900">
                    {formatIban(invoice.senderIban)}
                  </div>
                  <div className="mt-0.5 text-[8px] leading-tight text-slate-500">
                    {t.previewQrSub}
                  </div>
                  {invoice.notes.trim() && (
                    <div className="mt-1 truncate text-[8px] text-slate-600">{invoice.notes}</div>
                  )}
                </div>
              </div>
            ) : (
              invoice.notes.trim() && (
                <div className="rounded-md bg-slate-50 p-2 text-[8.5px] text-slate-600">
                  {invoice.notes}
                </div>
              )
            )}

            <div className="mt-2 border-t border-slate-200 pt-1.5 font-mono text-[7.5px] text-slate-400">
              {t.previewFooter}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-1.5 flex items-center gap-2 font-mono text-[10px] text-[#9AA4B2]">
        <FileText className="h-3 w-3 text-emerald-400" />
        <span>A4 · 210×297 mm · High-DPI PDF</span>
      </div>
    </aside>
  );
}
