# Derviş Fatura — Ücretsiz, Sunucusuz Proforma Fatura & Teklif Oluşturucu

![Derviş Fatura Kapak](assets/cover.png)

> **Canlı Kullan (Türkçe):** https://koddervisi.github.io/dervis-fatura/  
> **Live App (English):** https://koddervisi.github.io/dervis-fatura/?lang=en

Freelancer, yazılımcı, tasarımcı ve küçük işletmeler için aylık abonelik isteyen fatura araçlarına karşı geliştirilmiş **%100 tarayıcı içi, sunucusuz, üyeliksiz, filigransız, çift dilli (`TR` / `EN`) ve açık kaynak (0 TL)** Proforma Fatura & Teklif oluşturucu.

---

## Türkçe — Neden Derviş Fatura?

- **0 Byte Sunucuya Gider:** Müşteri bilgilerin, tutarların ve IBAN numaran cihazından hiç çıkmaz; tüm hesaplama, QR kod üretimi ve A4 PDF çıktısı kendi tarayıcında çalışır.
- **Otomatik KDV & Stopaj Hesabı:** Tek tıkla `%0 / %10 / %20` KDV ve opsiyonel `%20` Stopaj kesintisi hesapla; `₺ / $ / €` para birimleri arasında anında geçiş yap.
- **IBAN Ödeme QR Kodu:** IBAN, tutar ve belge numarasını faturanın altına okunaklı QR kod olarak yerleştir — müşterin mobil bankacılıktan saniyeler içinde havale/FAST yapsın.
- **Temiz A4 PDF & Yerel Kayıt:** Türkçe karakter sorunu olmadan yüksek çözünürlüklü A4 PDF indir, isteğe bağlı şirket logonu ekle, tekliflerini `localStorage` ile tarayıcıda sakla.

---

## English — Why Derviş Invoice?

An open-source, **100% client-side, zero-upload, unlimited, bilingual (`TR` / `EN`) Proforma Invoice & Quote Generator**.

- **0 Bytes Sent to Any Server:** Client details, pricing, and IBAN never leave your browser.
- **Automatic VAT/KDV & Withholding Tax:** Toggle `0% / 10% / 20%` VAT and optional `20%` withholding tax across `₺ TRY`, `$ USD`, and `€ EUR`.
- **Built-in IBAN Payment QR Code:** Generates a crisp scannable bank-transfer QR code right on the invoice and exported PDF.
- **Crisp A4 PDF Export & Local History:** Upload an optional company logo, save/restore quotes in `localStorage`, and export clean A4 PDFs with zero watermarks.

---

## Yerel Kurulum / Local Setup

```bash
git clone https://github.com/koddervisi/dervis-fatura.git
cd dervis-fatura
npm install
npm run dev
```

### Derleme ve Test / Build & Test

```bash
npm test
npm run build
npm run preview
```

## Lisans / License

[MIT](LICENSE) — Yazılımcı Derviş (`@koddervisi`)
