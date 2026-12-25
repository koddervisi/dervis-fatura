import { useRef } from 'react';
import { ImagePlus, Plus, QrCode, RotateCcw, Save, Trash2, X } from 'lucide-react';
import type { Dict, Lang } from '../i18n';
import {
  CURRENCY_META,
  calcLineTotal,
  formatCurrency,
  type CurrencyCode,
  type DocType,
  type InvoiceData,
  type InvoiceTotals,
  type KdvRate,
  type LineItem,
} from '../utils/invoiceMath';

interface InvoiceEditorProps {
  invoice: InvoiceData;
  totals: InvoiceTotals;
  lang: Lang;
  t: Dict;
  onChange: (patch: Partial<InvoiceData>) => void;
  onItemChange: (id: string, patch: Partial<LineItem>) => void;
  onAddItem: () => void;
  onRemoveItem: (id: string) => void;
  onSave: () => void;
  onReset: () => void;
}

const KDV_OPTIONS: KdvRate[] = [0, 10, 20];
const CURRENCIES: CurrencyCode[] = ['TRY', 'USD', 'EUR'];

export function InvoiceEditor({
  invoice,
  totals,
  lang,
  t,
  onChange,
  onItemChange,
  onAddItem,
  onRemoveItem,
  onSave,
  onReset,
}: InvoiceEditorProps) {
  const logoInputRef = useRef<HTMLInputElement | null>(null);

  const handleLogoFile = (file: File | undefined) => {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange({ logoDataUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <section className="flex h-full min-h-0 flex-col gap-2">
      {/* Row 1: Doc Type, No, Dates, Currency, Logo */}
      <div className="rounded-xl border border-white/10 bg-[#111216] p-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center rounded-lg border border-white/10 bg-[#09090b] p-0.5 text-[11px]">
            {(['proforma', 'quote'] as DocType[]).map((type) => (
              <button
                key={type}
                type="button"
                data-testid={`doctype-${type}`}
                onClick={() => onChange({ docType: type })}
                className={`rounded-md px-2 py-0.5 font-semibold transition ${
                  invoice.docType === type
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'text-[#9AA4B2] hover:text-white'
                }`}
              >
                {type === 'proforma' ? t.docTypeProforma : t.docTypeQuote}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1">
            {CURRENCIES.map((cur) => (
              <button
                key={cur}
                type="button"
                data-testid={`currency-${cur}`}
                onClick={() => onChange({ currency: cur })}
                className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold transition ${
                  invoice.currency === cur
                    ? 'border-amber-400/50 bg-amber-500/15 text-amber-300'
                    : 'border-white/10 bg-[#09090b] text-[#9AA4B2] hover:text-white'
                }`}
              >
                {CURRENCY_META[cur].symbol} {cur}
              </button>
            ))}

            <input
              ref={logoInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleLogoFile(e.target.files?.[0])}
            />
            {invoice.logoDataUrl ? (
              <button
                type="button"
                onClick={() => onChange({ logoDataUrl: null })}
                className="flex items-center gap-1 rounded-md border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-[11px] text-rose-300 hover:bg-rose-500/20"
              >
                <X className="h-3 w-3" />
                <span>{t.logoRemove}</span>
              </button>
            ) : (
              <button
                type="button"
                data-testid="btn-upload-logo"
                onClick={() => logoInputRef.current?.click()}
                className="flex items-center gap-1 rounded-md border border-white/10 bg-[#09090b] px-2 py-0.5 text-[11px] text-[#CBD5E1] hover:border-emerald-500/40 hover:text-emerald-300"
              >
                <ImagePlus className="h-3 w-3" />
                <span>{t.logoUpload}</span>
              </button>
            )}
          </div>
        </div>

        <div className="mt-2 grid grid-cols-3 gap-2">
          <label className="block">
            <span className="mb-0.5 block font-mono text-[10px] text-[#9AA4B2]">{t.invoiceNo}</span>
            <input
              type="text"
              data-testid="input-invoice-no"
              value={invoice.invoiceNo}
              onChange={(e) => onChange({ invoiceNo: e.target.value })}
              className="w-full rounded-lg border border-white/10 bg-[#09090b] px-2 py-1 font-mono text-xs text-white focus:border-emerald-500/60 focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="mb-0.5 block font-mono text-[10px] text-[#9AA4B2]">{t.issueDate}</span>
            <input
              type="date"
              value={invoice.issueDate}
              onChange={(e) => onChange({ issueDate: e.target.value })}
              className="w-full rounded-lg border border-white/10 bg-[#09090b] px-2 py-1 font-mono text-xs text-white focus:border-emerald-500/60 focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="mb-0.5 block font-mono text-[10px] text-[#9AA4B2]">{t.dueDate}</span>
            <input
              type="date"
              value={invoice.dueDate}
              onChange={(e) => onChange({ dueDate: e.target.value })}
              className="w-full rounded-lg border border-white/10 bg-[#09090b] px-2 py-1 font-mono text-xs text-white focus:border-emerald-500/60 focus:outline-none"
            />
          </label>
        </div>
      </div>

      {/* Row 2: Sender & Client */}
      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-xl border border-white/10 bg-[#111216] p-2.5">
          <div className="mb-1.5 font-mono text-[10px] font-semibold tracking-wider text-emerald-400">
            {t.senderTitle}
          </div>
          <div className="space-y-1.5">
            <input
              type="text"
              placeholder={t.senderName}
              value={invoice.senderName}
              onChange={(e) => onChange({ senderName: e.target.value })}
              className="w-full rounded-lg border border-white/10 bg-[#09090b] px-2 py-1 text-xs text-white placeholder-[#647084] focus:border-emerald-500/60 focus:outline-none"
            />
            <input
              type="text"
              placeholder={t.senderTaxId}
              value={invoice.senderTaxId}
              onChange={(e) => onChange({ senderTaxId: e.target.value })}
              className="w-full rounded-lg border border-white/10 bg-[#09090b] px-2 py-1 text-xs text-white placeholder-[#647084] focus:border-emerald-500/60 focus:outline-none"
            />
            <input
              type="text"
              data-testid="input-iban"
              placeholder={t.senderIban}
              value={invoice.senderIban}
              onChange={(e) => onChange({ senderIban: e.target.value })}
              className="w-full rounded-lg border border-white/10 bg-[#09090b] px-2 py-1 font-mono text-[11px] text-emerald-200 placeholder-[#647084] focus:border-emerald-500/60 focus:outline-none"
            />
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#111216] p-2.5">
          <div className="mb-1.5 font-mono text-[10px] font-semibold tracking-wider text-amber-300">
            {t.clientTitle}
          </div>
          <div className="space-y-1.5">
            <input
              type="text"
              data-testid="input-client-name"
              placeholder={t.clientName}
              value={invoice.clientName}
              onChange={(e) => onChange({ clientName: e.target.value })}
              className="w-full rounded-lg border border-white/10 bg-[#09090b] px-2 py-1 text-xs text-white placeholder-[#647084] focus:border-emerald-500/60 focus:outline-none"
            />
            <input
              type="text"
              placeholder={t.clientContact}
              value={invoice.clientContact}
              onChange={(e) => onChange({ clientContact: e.target.value })}
              className="w-full rounded-lg border border-white/10 bg-[#09090b] px-2 py-1 text-xs text-white placeholder-[#647084] focus:border-emerald-500/60 focus:outline-none"
            />
            <input
              type="text"
              placeholder={t.notesLabel}
              value={invoice.notes}
              onChange={(e) => onChange({ notes: e.target.value })}
              className="w-full rounded-lg border border-white/10 bg-[#09090b] px-2 py-1 text-xs text-white placeholder-[#647084] focus:border-emerald-500/60 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Row 3: Line Items */}
      <div className="flex min-h-0 flex-1 flex-col rounded-xl border border-white/10 bg-[#111216] p-2.5">
        <div className="mb-1.5 flex items-center justify-between">
          <span className="font-mono text-[10px] font-semibold tracking-wider text-[#9AA4B2]">
            {t.itemsTitle} ({invoice.items.length})
          </span>
          <button
            type="button"
            data-testid="btn-add-item"
            onClick={onAddItem}
            className="flex items-center gap-1 rounded-md border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 text-[11px] font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
          >
            <Plus className="h-3 w-3" />
            <span>{t.addItem}</span>
          </button>
        </div>

        <div className="grid grid-cols-[1fr_52px_86px_84px_24px] gap-1.5 px-1 pb-1 font-mono text-[9px] text-[#647084]">
          <span>{t.itemDesc}</span>
          <span className="text-right">{t.itemQty}</span>
          <span className="text-right">{t.itemPrice}</span>
          <span className="text-right">{t.itemTotal}</span>
          <span />
        </div>

        <div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto pr-0.5">
          {invoice.items.map((item, idx) => (
            <div
              key={item.id}
              data-testid={`line-item-${idx}`}
              className="grid grid-cols-[1fr_52px_86px_84px_24px] items-center gap-1.5"
            >
              <input
                type="text"
                data-testid={`item-desc-${idx}`}
                placeholder={t.itemDesc}
                value={item.description}
                onChange={(e) => onItemChange(item.id, { description: e.target.value })}
                className="w-full rounded-md border border-white/10 bg-[#09090b] px-2 py-1 text-xs text-white placeholder-[#647084] focus:border-emerald-500/60 focus:outline-none"
              />
              <input
                type="number"
                min={0}
                step={1}
                data-testid={`item-qty-${idx}`}
                value={item.quantity}
                onChange={(e) => onItemChange(item.id, { quantity: Number(e.target.value) || 0 })}
                className="w-full rounded-md border border-white/10 bg-[#09090b] px-1.5 py-1 text-right font-mono text-xs text-white focus:border-emerald-500/60 focus:outline-none"
              />
              <input
                type="number"
                min={0}
                step={50}
                data-testid={`item-price-${idx}`}
                value={item.unitPrice}
                onChange={(e) => onItemChange(item.id, { unitPrice: Number(e.target.value) || 0 })}
                className="w-full rounded-md border border-white/10 bg-[#09090b] px-1.5 py-1 text-right font-mono text-xs text-white focus:border-emerald-500/60 focus:outline-none"
              />
              <div className="truncate text-right font-mono text-[11px] font-semibold text-emerald-300">
                {formatCurrency(calcLineTotal(item), invoice.currency, lang)}
              </div>
              <button
                type="button"
                aria-label="Remove item"
                disabled={invoice.items.length <= 1}
                onClick={() => onRemoveItem(item.id)}
                className="flex h-6 w-6 items-center justify-center rounded-md text-[#647084] transition hover:bg-rose-500/15 hover:text-rose-400 disabled:opacity-30"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Row 4: Tax / Stopaj / QR Controls + Live Totals Bar */}
      <div className="rounded-xl border border-white/10 bg-[#111216] p-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            <span className="mr-1 font-mono text-[10px] text-[#9AA4B2]">{t.kdvLabel}:</span>
            {KDV_OPTIONS.map((rate) => (
              <button
                key={rate}
                type="button"
                data-testid={`kdv-${rate}`}
                onClick={() => onChange({ kdvRate: rate })}
                className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold transition ${
                  invoice.kdvRate === rate
                    ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-300'
                    : 'border-white/10 bg-[#09090b] text-[#9AA4B2] hover:text-white'
                }`}
              >
                %{rate}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              data-testid="toggle-stopaj"
              aria-pressed={invoice.stopajEnabled}
              onClick={() => onChange({ stopajEnabled: !invoice.stopajEnabled })}
              className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold transition ${
                invoice.stopajEnabled
                  ? 'border-amber-400/60 bg-amber-500/20 text-amber-300'
                  : 'border-white/10 bg-[#09090b] text-[#9AA4B2] hover:text-white'
              }`}
            >
              {t.stopajLabel}
            </button>

            <button
              type="button"
              data-testid="toggle-qr"
              aria-pressed={invoice.showIbanQr}
              onClick={() => onChange({ showIbanQr: !invoice.showIbanQr })}
              className={`flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold transition ${
                invoice.showIbanQr
                  ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-300'
                  : 'border-white/10 bg-[#09090b] text-[#9AA4B2] hover:text-white'
              }`}
            >
              <QrCode className="h-3 w-3" />
              <span>{t.ibanQrLabel}</span>
            </button>
          </div>
        </div>

        <div className="mt-2 flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#09090b] px-2.5 py-1.5">
          <div className="flex flex-wrap items-center gap-3 font-mono text-[11px]">
            <div>
              <span className="text-[#647084]">{t.subtotal}: </span>
              <span data-testid="val-subtotal" className="text-[#E2E8F0]">
                {formatCurrency(totals.subtotal, invoice.currency, lang)}
              </span>
            </div>
            <div>
              <span className="text-[#647084]">{t.kdv} %{invoice.kdvRate}: </span>
              <span data-testid="val-kdv" className="text-emerald-300">
                +{formatCurrency(totals.kdv, invoice.currency, lang)}
              </span>
            </div>
            {invoice.stopajEnabled && (
              <div>
                <span className="text-[#647084]">Stopaj: </span>
                <span data-testid="val-stopaj" className="text-amber-300">
                  -{formatCurrency(totals.stopaj, invoice.currency, lang)}
                </span>
              </div>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <div className="text-right">
              <div className="font-mono text-[9px] uppercase text-[#647084]">{t.grandTotal}</div>
              <div
                data-testid="val-grand-total"
                className="whitespace-nowrap font-mono text-sm font-bold text-emerald-400"
              >
                {formatCurrency(totals.grandTotal, invoice.currency, lang)}
              </div>
            </div>
            <button
              type="button"
              data-testid="btn-save"
              onClick={onSave}
              title={t.saveBtn}
              className="flex h-7 items-center gap-1 rounded-md border border-white/15 bg-[#16181f] px-2 text-[11px] font-medium text-[#E2E8F0] transition hover:border-emerald-500/40 hover:text-emerald-300"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{t.saveBtn}</span>
            </button>
            <button
              type="button"
              onClick={onReset}
              title={t.resetBtn}
              className="flex h-7 w-7 items-center justify-center rounded-md border border-white/10 bg-[#16181f] text-[#9AA4B2] transition hover:border-rose-500/40 hover:text-rose-400"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
