import { jsPDF } from 'jspdf';
import type { Dict, Lang } from '../i18n';
import {
  calcLineTotal,
  calculateInvoiceTotals,
  formatCurrency,
  formatIban,
  sanitizeFilename,
  type InvoiceData,
} from './invoiceMath';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 3,
): number {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return y;
  let line = '';
  let linesDrawn = 0;
  let curY = y;

  for (let i = 0; i < words.length; i++) {
    const candidate = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(candidate).width > maxWidth && line) {
      ctx.fillText(line, x, curY);
      linesDrawn++;
      if (linesDrawn >= maxLines) return curY + lineHeight;
      line = words[i];
      curY += lineHeight;
    } else {
      line = candidate;
    }
  }
  if (line && linesDrawn < maxLines) {
    ctx.fillText(line, x, curY);
    curY += lineHeight;
  }
  return curY;
}

/**
 * Renders the A4 invoice onto a high-DPI offscreen canvas (1240x1754, 150 DPI)
 * so Turkish glyphs (ğüşiöçĞÜŞİÖÇ) and Plus Jakarta Sans render identically to the preview,
 * then embeds the crisp page into a real A4 PDF via jsPDF.
 */
export async function exportInvoicePdf(
  invoice: InvoiceData,
  qrDataUrl: string | null,
  lang: Lang,
  t: Dict,
): Promise<{ filename: string; bytes: number }> {
  const W = 1240;
  const H = 1754;
  const PAD = 84;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D unavailable');

  // White A4 background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, W, H);

  // Top emerald accent bar
  ctx.fillStyle = '#10B981';
  ctx.fillRect(0, 0, W, 16);

  const fontSans = "'Plus Jakarta Sans', 'Segoe UI', system-ui, sans-serif";
  const fontMono = "'JetBrains Mono', 'Consolas', monospace";

  // Header left: optional logo + sender brand
  let brandX = PAD;
  if (invoice.logoDataUrl) {
    try {
      const logoImg = await loadImage(invoice.logoDataUrl);
      const maxH = 74;
      const ratio = Math.min(180 / logoImg.width, maxH / logoImg.height);
      const drawW = logoImg.width * ratio;
      const drawH = logoImg.height * ratio;
      ctx.drawImage(logoImg, PAD, 68, drawW, drawH);
      brandX = PAD + drawW + 24;
    } catch {
      // skip invalid logo
    }
  } else {
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.roundRect(PAD, 68, 62, 62, 14);
    ctx.fill();
    ctx.fillStyle = '#34D399';
    ctx.font = `700 32px ${fontMono}`;
    ctx.textAlign = 'center';
    ctx.fillText('D', PAD + 31, 110);
    ctx.textAlign = 'left';
    brandX = PAD + 82;
  }

  ctx.fillStyle = '#0F172A';
  ctx.font = `700 30px ${fontSans}`;
  ctx.fillText(invoice.senderName || t.appName, brandX, 98);

  ctx.fillStyle = '#475569';
  ctx.font = `500 20px ${fontSans}`;
  ctx.fillText(invoice.senderTaxId || t.appSubtitle, brandX, 128);

  // Header right: Document badge + Invoice No + Dates
  const badgeText = invoice.docType === 'proforma' ? t.previewBadgeProforma : t.previewBadgeQuote;
  ctx.font = `700 18px ${fontMono}`;
  const badgeW = ctx.measureText(badgeText).width + 36;
  ctx.fillStyle = '#ECFDF5';
  ctx.strokeStyle = '#A7F3D0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(W - PAD - badgeW, 66, badgeW, 38, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#047857';
  ctx.textAlign = 'right';
  ctx.fillText(badgeText, W - PAD - 18, 91);

  ctx.fillStyle = '#0F172A';
  ctx.font = `700 26px ${fontMono}`;
  ctx.fillText(`#${invoice.invoiceNo || 'DF-2026-001'}`, W - PAD, 138);

  ctx.fillStyle = '#64748B';
  ctx.font = `500 18px ${fontSans}`;
  ctx.fillText(`${t.previewDate}: ${invoice.issueDate}  ·  ${t.previewDue}: ${invoice.dueDate}`, W - PAD, 168);
  ctx.textAlign = 'left';

  // Divider
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(PAD, 206);
  ctx.lineTo(W - PAD, 206);
  ctx.stroke();

  // Parties box
  const boxY = 236;
  const halfW = (W - PAD * 2 - 28) / 2;

  ctx.fillStyle = '#F8FAFC';
  ctx.beginPath();
  ctx.roundRect(PAD, boxY, halfW, 146, 12);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(PAD + halfW + 28, boxY, halfW, 146, 12);
  ctx.fill();

  ctx.fillStyle = '#64748B';
  ctx.font = `700 15px ${fontMono}`;
  ctx.fillText(t.previewFrom, PAD + 24, boxY + 34);
  ctx.fillText(t.previewTo, PAD + halfW + 52, boxY + 34);

  ctx.fillStyle = '#0F172A';
  ctx.font = `700 22px ${fontSans}`;
  ctx.fillText(invoice.senderName || '—', PAD + 24, boxY + 68);
  ctx.fillText(invoice.clientName || '—', PAD + halfW + 52, boxY + 68);

  ctx.fillStyle = '#475569';
  ctx.font = `400 18px ${fontSans}`;
  ctx.fillText(invoice.senderTaxId || '', PAD + 24, boxY + 98);
  drawWrappedText(ctx, invoice.clientContact || '', PAD + halfW + 52, boxY + 98, halfW - 44, 24, 2);
  if (invoice.senderIban) {
    ctx.font = `500 16px ${fontMono}`;
    ctx.fillStyle = '#334155';
    ctx.fillText(formatIban(invoice.senderIban), PAD + 24, boxY + 126);
  }

  // Table header
  let curY = 424;
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.roundRect(PAD, curY, W - PAD * 2, 50, 10);
  ctx.fill();

  ctx.fillStyle = '#F8FAFC';
  ctx.font = `700 16px ${fontMono}`;
  ctx.fillText(t.itemDesc.toUpperCase(), PAD + 22, curY + 31);
  ctx.textAlign = 'right';
  ctx.fillText(t.itemQty.toUpperCase(), W - PAD - 340, curY + 31);
  ctx.fillText(t.itemPrice.toUpperCase(), W - PAD - 175, curY + 31);
  ctx.fillText(t.itemTotal.toUpperCase(), W - PAD - 22, curY + 31);
  ctx.textAlign = 'left';

  curY += 68;
  invoice.items.forEach((item, idx) => {
    const rowH = 56;
    if (idx % 2 === 1) {
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(PAD, curY - 34, W - PAD * 2, rowH);
    }
    ctx.fillStyle = '#0F172A';
    ctx.font = `500 20px ${fontSans}`;
    const desc = item.description.length > 52 ? `${item.description.slice(0, 51)}…` : item.description || '—';
    ctx.fillText(desc, PAD + 22, curY);

    ctx.textAlign = 'right';
    ctx.font = `500 19px ${fontMono}`;
    ctx.fillStyle = '#334155';
    ctx.fillText(String(item.quantity), W - PAD - 340, curY);
    ctx.fillText(formatCurrency(item.unitPrice, invoice.currency, lang), W - PAD - 175, curY);
    ctx.fillStyle = '#0F172A';
    ctx.font = `700 19px ${fontMono}`;
    ctx.fillText(formatCurrency(calcLineTotal(item), invoice.currency, lang), W - PAD - 22, curY);
    ctx.textAlign = 'left';

    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(PAD, curY + 22);
    ctx.lineTo(W - PAD, curY + 22);
    ctx.stroke();

    curY += rowH;
  });

  // Totals block (right aligned)
  const totals = calculateInvoiceTotals(invoice.items, invoice.kdvRate, invoice.stopajEnabled);
  const totX = W - PAD - 430;
  let totY = Math.max(curY + 34, 960);

  const drawSummaryRow = (label: string, val: string, color = '#334155') => {
    ctx.fillStyle = '#64748B';
    ctx.font = `500 20px ${fontSans}`;
    ctx.fillText(label, totX, totY);
    ctx.textAlign = 'right';
    ctx.fillStyle = color;
    ctx.font = `600 21px ${fontMono}`;
    ctx.fillText(val, W - PAD - 12, totY);
    ctx.textAlign = 'left';
    totY += 40;
  };

  drawSummaryRow(t.subtotal, formatCurrency(totals.subtotal, invoice.currency, lang));
  drawSummaryRow(`${t.kdv} (%${invoice.kdvRate})`, `+${formatCurrency(totals.kdv, invoice.currency, lang)}`, '#047857');
  if (invoice.stopajEnabled) {
    drawSummaryRow(t.stopaj, `-${formatCurrency(totals.stopaj, invoice.currency, lang)}`, '#B45309');
  }

  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.roundRect(totX - 20, totY - 8, 450, 66, 12);
  ctx.fill();
  ctx.fillStyle = '#94A3B8';
  ctx.font = `600 18px ${fontSans}`;
  ctx.fillText(t.grandTotal.toUpperCase(), totX, totY + 32);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#34D399';
  ctx.font = `700 28px ${fontMono}`;
  ctx.fillText(formatCurrency(totals.grandTotal, invoice.currency, lang), W - PAD - 16, totY + 34);
  ctx.textAlign = 'left';

  // Bottom IBAN QR + Notes card
  const footY = 1280;
  if (invoice.showIbanQr && qrDataUrl) {
    ctx.fillStyle = '#F8FAFC';
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(PAD, footY, W - PAD * 2, 230, 14);
    ctx.fill();
    ctx.stroke();

    try {
      const qrImg = await loadImage(qrDataUrl);
      ctx.drawImage(qrImg, PAD + 26, footY + 25, 180, 180);
    } catch {
      // ignore QR draw error
    }

    const infoX = PAD + 234;
    ctx.fillStyle = '#047857';
    ctx.font = `700 20px ${fontMono}`;
    ctx.fillText(t.previewQrTitle, infoX, footY + 62);

    ctx.fillStyle = '#0F172A';
    ctx.font = `700 22px ${fontMono}`;
    ctx.fillText(formatIban(invoice.senderIban || ''), infoX, footY + 104);

    ctx.fillStyle = '#475569';
    ctx.font = `400 18px ${fontSans}`;
    drawWrappedText(ctx, t.previewQrSub, infoX, footY + 140, W - PAD - infoX - 30, 26, 2);

    if (invoice.notes.trim()) {
      ctx.fillStyle = '#64748B';
      ctx.font = `400 17px ${fontSans}`;
      drawWrappedText(ctx, invoice.notes, infoX, footY + 194, W - PAD - infoX - 30, 24, 1);
    }
  } else if (invoice.notes.trim()) {
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.roundRect(PAD, footY, W - PAD * 2, 130, 14);
    ctx.fill();
    ctx.fillStyle = '#64748B';
    ctx.font = `700 16px ${fontMono}`;
    ctx.fillText(t.notesLabel.toUpperCase(), PAD + 24, footY + 38);
    ctx.fillStyle = '#334155';
    ctx.font = `400 19px ${fontSans}`;
    drawWrappedText(ctx, invoice.notes, PAD + 24, footY + 74, W - PAD * 2 - 48, 26, 2);
  }

  // Footer strip
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(PAD, H - 102);
  ctx.lineTo(W - PAD, H - 102);
  ctx.stroke();

  ctx.fillStyle = '#94A3B8';
  ctx.font = `500 16px ${fontMono}`;
  ctx.fillText(t.previewFooter, PAD, H - 62);

  const imgData = canvas.toDataURL('image/jpeg', 0.94);
  const doc = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4', compress: true });
  doc.addImage(imgData, 'JPEG', 0, 0, 210, 297, undefined, 'FAST');

  const filename = `${sanitizeFilename(invoice.invoiceNo || 'dervis-fatura')}.pdf`;
  const pdfArrayBuffer = doc.output('arraybuffer');
  const blob = new Blob([pdfArrayBuffer], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);

  return { filename, bytes: blob.size };
}
