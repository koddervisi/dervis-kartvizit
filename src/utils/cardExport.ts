import QRCode from 'qrcode';
import { PDFDocument, rgb } from 'pdf-lib';
import { buildVCardString, getInitials, type CardData, type CardTheme } from './vcard';

export async function renderCardCanvas(
  data: CardData,
  theme: CardTheme,
  qrLabel: string,
  width = 1700,
  height = 1100,
): Promise<HTMLCanvasElement> {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, theme.bgStart);
  grad.addColorStop(1, theme.bgEnd);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Subtle decorative glow
  const glow = ctx.createRadialGradient(width * 0.82, height * 0.2, 40, width * 0.82, height * 0.2, width * 0.55);
  glow.addColorStop(0, `${theme.accent}33`);
  glow.addColorStop(1, 'transparent');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Top accent bar
  ctx.fillStyle = theme.accent;
  ctx.fillRect(0, 0, width, 16);

  // Monogram badge
  const padX = 110;
  ctx.fillStyle = `${theme.accent}24`;
  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(padX, 95, 130, 130, 28);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = theme.accent;
  ctx.font = '800 54px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(getInitials(data.fullName), padX + 65, 162);

  // Company top next to badge
  ctx.textAlign = 'left';
  ctx.fillStyle = theme.accent;
  ctx.font = '700 32px "JetBrains Mono", monospace';
  ctx.fillText((data.company || 'KOD DERVİŞİ').toUpperCase(), padX + 160, 140);

  ctx.fillStyle = theme.textMuted;
  ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(data.location || 'İstanbul, Türkiye', padX + 160, 186);

  // Name & Job Title
  ctx.fillStyle = theme.textPrimary;
  ctx.font = '800 74px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(data.fullName || 'Ad Soyad', padX, 345);

  ctx.fillStyle = theme.accent;
  ctx.font = '600 36px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(data.jobTitle || 'Ünvan / Uzmanlık', padX, 412);

  // Divider
  ctx.fillStyle = `${theme.accent}66`;
  ctx.fillRect(padX, 468, 220, 5);

  // Contact lines
  const rows = [
    { label: 'TEL', val: data.phone },
    { label: 'MAIL', val: data.email },
    { label: 'WEB', val: data.website },
    { label: 'IG', val: data.instagram },
  ].filter((r) => r.val.trim().length > 0);

  let y = 555;
  for (const row of rows) {
    ctx.fillStyle = theme.accent;
    ctx.font = '700 24px "JetBrains Mono", monospace';
    ctx.fillText(row.label, padX, y);

    ctx.fillStyle = theme.textPrimary;
    ctx.font = '600 34px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(row.val.trim(), padX + 108, y);
    y += 78;
  }

  // QR Box on Right
  const vcard = buildVCardString(data);
  const qrCanvas = document.createElement('canvas');
  await QRCode.toCanvas(qrCanvas, vcard, {
    width: 440,
    margin: 2,
    errorCorrectionLevel: 'M',
    color: { dark: theme.qrFg, light: theme.qrBg },
  });

  const qrBoxW = 490;
  const qrBoxH = 560;
  const qrX = width - padX - qrBoxW;
  const qrY = (height - qrBoxH) / 2 + 24;

  ctx.fillStyle = theme.qrBg;
  ctx.beginPath();
  ctx.roundRect(qrX, qrY, qrBoxW, qrBoxH, 32);
  ctx.fill();

  ctx.drawImage(qrCanvas, qrX + 25, qrY + 25, 440, 440);

  ctx.fillStyle = theme.qrFg;
  ctx.font = '800 25px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(qrLabel, qrX + qrBoxW / 2, qrY + 516);

  return canvas;
}

export async function exportCardPngBlob(
  data: CardData,
  theme: CardTheme,
  qrLabel: string,
): Promise<Blob> {
  const canvas = await renderCardCanvas(data, theme, qrLabel, 1700, 1100);
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('PNG export failed'));
    }, 'image/png');
  });
}

export async function exportPrintSheetPdf(
  data: CardData,
  theme: CardTheme,
  qrLabel: string,
): Promise<Uint8Array> {
  const pngBlob = await exportCardPngBlob(data, theme, qrLabel);
  const pngBytes = new Uint8Array(await pngBlob.arrayBuffer());

  const pdf = await PDFDocument.create();
  // A4 portrait: 595.28 x 841.89 pt
  const page = pdf.addPage([595.28, 841.89]);
  const pngImg = await pdf.embedPng(pngBytes);

  // Standard Turkish business card: 85mm x 55mm -> 240.94 x 155.91 pt
  const cardW = 240.94;
  const cardH = 155.91;
  const cols = 2;
  const rows = 5;
  const startX = (595.28 - cols * cardW) / 2;
  const startY = (841.89 - rows * cardH) / 2;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = startX + c * cardW;
      const y = startY + r * cardH;
      page.drawImage(pngImg, { x, y, width: cardW, height: cardH });
      // Subtle crop border for print cutting
      page.drawRectangle({
        x,
        y,
        width: cardW,
        height: cardH,
        borderColor: rgb(0.65, 0.65, 0.68),
        borderWidth: 0.4,
      });
    }
  }

  // Outer crop marks
  const mark = 10;
  for (let c = 0; c <= cols; c++) {
    const x = startX + c * cardW;
    page.drawLine({ start: { x, y: startY - mark }, end: { x, y: startY - 2 }, thickness: 0.5, color: rgb(0.3, 0.3, 0.3) });
    page.drawLine({ start: { x, y: startY + rows * cardH + 2 }, end: { x, y: startY + rows * cardH + mark }, thickness: 0.5, color: rgb(0.3, 0.3, 0.3) });
  }
  for (let r = 0; r <= rows; r++) {
    const y = startY + r * cardH;
    page.drawLine({ start: { x: startX - mark, y }, end: { x: startX - 2, y }, thickness: 0.5, color: rgb(0.3, 0.3, 0.3) });
    page.drawLine({ start: { x: startX + cols * cardW + 2, y }, end: { x: startX + cols * cardW + mark, y }, thickness: 0.5, color: rgb(0.3, 0.3, 0.3) });
  }

  return pdf.save();
}
