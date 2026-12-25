import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildIbanQrPayload,
  calcLineTotal,
  calculateInvoiceTotals,
  createSampleInvoice,
  formatCurrency,
  formatIban,
  sanitizeFilename,
} from './invoiceMath.ts';

test('calcLineTotal handles decimals and clamps negatives', () => {
  assert.equal(calcLineTotal({ quantity: 3, unitPrice: 1250.5 }), 3751.5);
  assert.equal(calcLineTotal({ quantity: -2, unitPrice: 100 }), 0);
  assert.equal(calcLineTotal({ quantity: 2, unitPrice: -50 }), 0);
});

test('calculateInvoiceTotals computes subtotal, KDV 20%, and grandTotal without stopaj', () => {
  const items = [
    { quantity: 1, unitPrice: 28000 },
    { quantity: 1, unitPrice: 9500 },
    { quantity: 5, unitPrice: 1500 },
  ];
  const totals = calculateInvoiceTotals(items, 20, false);
  assert.equal(totals.subtotal, 45000);
  assert.equal(totals.kdv, 9000);
  assert.equal(totals.stopaj, 0);
  assert.equal(totals.grandTotal, 54000);
});

test('calculateInvoiceTotals computes KDV 10% and Stopaj 20% withholding accurately', () => {
  const items = [{ quantity: 2, unitPrice: 5000 }];
  const totals = calculateInvoiceTotals(items, 10, true);
  assert.equal(totals.subtotal, 10000);
  assert.equal(totals.kdv, 1000);
  assert.equal(totals.stopaj, 2000);
  assert.equal(totals.grandTotal, 9000);
});

test('calculateInvoiceTotals handles KDV 0% and empty items', () => {
  const zeroKdv = calculateInvoiceTotals([{ quantity: 4, unitPrice: 250.25 }], 0, false);
  assert.deepEqual(zeroKdv, { subtotal: 1001, kdv: 0, stopaj: 0, grandTotal: 1001 });

  const empty = calculateInvoiceTotals([], 20, true);
  assert.deepEqual(empty, { subtotal: 0, kdv: 0, stopaj: 0, grandTotal: 0 });
});

test('formatCurrency, formatIban, buildIbanQrPayload, and sanitizeFilename', () => {
  assert.equal(formatCurrency(1250.5, 'USD', 'en'), '$1,250.50');
  assert.equal(formatCurrency(1250.5, 'EUR', 'en'), '€1,250.50');
  assert.ok(formatCurrency(45000, 'TRY', 'tr').endsWith('₺'));
  assert.equal(formatIban('tr33000610051978'), 'TR33 0006 1005 1978');

  const payload = buildIbanQrPayload({
    senderName: 'Kerem Aydın',
    iban: 'TR33 0006 1005',
    amount: 54000,
    currency: 'TRY',
    invoiceNo: 'DF-2026-042',
  });
  assert.match(payload, /IBAN:TR3300061005/);
  assert.match(payload, /TUTAR:54000\.00 TRY/);
  assert.equal(sanitizeFilename('DF-2026/042 Proforma!'), 'df-2026-042-proforma');
});

test('createSampleInvoice returns valid TR and EN presets', () => {
  const tr = createSampleInvoice('tr');
  const en = createSampleInvoice('en');
  assert.equal(tr.currency, 'TRY');
  assert.equal(en.currency, 'USD');
  assert.ok(tr.items.length >= 3);
  assert.ok(en.items.length >= 3);
});
