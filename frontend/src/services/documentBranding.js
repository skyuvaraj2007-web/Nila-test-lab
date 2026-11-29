/**
 * NILA TESTLAB AI — UNIVERSAL DOCUMENT BRANDING SERVICE
 *
 * Asset Mapping (STRICT):
 * - IMAGE 1 (nila_logo.jpg): Official Nila TestLab Logo -> Top-left corner (~3.17 cm wide, exact aspect ratio).
 * - IMAGE 2 (nila_watermark.png): Official Nila TestLab Watermark -> Exact page center at 5.5% opacity behind content.
 * - Brand Name beside Logo: "Nila TestLab" (28 pt Extra Bold, #102A56 + #087BEE).
 */

import * as docx from 'docx';
import nilaLogoUrl from '../assets/branding/nila_logo.jpg';
import nilaWatermarkUrl from '../assets/branding/nila_watermark.png';

export const REPORT_TYPES = [
  'Complete TestLab Report',
  'Test Case Report',
  'Test Execution Report',
  'Programming Assessment Report',
  'Code Analysis Report',
  'Student Performance Report',
  'Detailed Evaluation Report',
  'Error Analysis Report'
];

let cachedAssetsPromise = null;

function loadImageElement(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(new Error(`Failed to load branding image: ${src} (${err?.message || 'load error'})`));
    img.src = src;
  });
}

async function fetchAsUint8Array(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch branding asset: ${url}`);
  const buf = await res.arrayBuffer();
  return new Uint8Array(buf);
}

function imageToDataUrl(img, mimeType = 'image/png', opacity = 1.0, stripWhiteBg = false) {
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth || img.width || 1024;
  canvas.height = img.naturalHeight || img.height || 682;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.globalAlpha = 1.0;
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  if (stripWhiteBg || opacity < 1.0) {
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const d = imgData.data;
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i];
      const g = d[i + 1];
      const b = d[i + 2];
      const a = d[i + 3];
      if (stripWhiteBg && r > 238 && g > 238 && b > 238) {
        d[i + 3] = 0;
      } else if (opacity < 1.0) {
        d[i + 3] = Math.round(a * opacity);
      }
    }
    ctx.putImageData(imgData, 0, 0);
  }
  return canvas.toDataURL(mimeType, 0.95);
}

function dataUrlToUint8Array(dataUrl) {
  const base64 = dataUrl.split(',')[1];
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i);
  }
  return bytes;
}

/**
 * Loads and caches IMAGE 1 (Official Logo) and IMAGE 2 (Official Watermark).
 */
export async function loadBrandingAssets() {
  if (!cachedAssetsPromise) {
    cachedAssetsPromise = (async () => {
      const [logoImg, watermarkImg, logoBytes, watermarkBytes] = await Promise.all([
        loadImageElement(nilaLogoUrl),
        loadImageElement(nilaWatermarkUrl),
        fetchAsUint8Array(nilaLogoUrl),
        fetchAsUint8Array(nilaWatermarkUrl)
      ]);

      const logoW = logoImg.naturalWidth || 1024;
      const logoH = logoImg.naturalHeight || 682;
      const wmW = watermarkImg.naturalWidth || 241;
      const wmH = watermarkImg.naturalHeight || 252;

      const logoDataUrl = imageToDataUrl(logoImg, 'image/jpeg', 1.0, false);
      // Strip near-white background from watermark so it never draws an opaque white box
      const watermarkCleanDataUrl = imageToDataUrl(watermarkImg, 'image/png', 1.0, true);
      // Pre-faded 5.5% opacity transparent PNG for Word & Excel watermarks (within 4%-7%)
      const watermarkFadedDataUrl = imageToDataUrl(watermarkImg, 'image/png', 0.055, true);
      const watermarkFadedBytes = dataUrlToUint8Array(watermarkFadedDataUrl);

      return {
        logoBytes,
        logoDataUrl,
        logoWidth: logoW,
        logoHeight: logoH,
        logoAspect: logoW / logoH,
        watermarkBytes,
        watermarkDataUrl: watermarkCleanDataUrl,
        watermarkFadedDataUrl,
        watermarkFadedBytes,
        watermarkWidth: wmW,
        watermarkHeight: wmH,
        watermarkAspect: wmW / wmH
      };
    })();
  }
  return cachedAssetsPromise;
}

export async function getOfficialLogo() {
  const assets = await loadBrandingAssets();
  return {
    bytes: assets.logoBytes,
    dataUrl: assets.logoDataUrl,
    width: assets.logoWidth,
    height: assets.logoHeight,
    aspect: assets.logoAspect
  };
}

export async function getOfficialWatermark() {
  const assets = await loadBrandingAssets();
  return {
    bytes: assets.watermarkBytes,
    fadedBytes: assets.watermarkFadedBytes,
    dataUrl: assets.watermarkDataUrl,
    fadedDataUrl: assets.watermarkFadedDataUrl,
    width: assets.watermarkWidth,
    height: assets.watermarkHeight,
    aspect: assets.watermarkAspect
  };
}

export async function validateBrandingAssets() {
  const assets = await loadBrandingAssets();
  const valid = Boolean(
    assets.logoBytes?.length > 0 &&
    assets.watermarkFadedBytes?.length > 0 &&
    assets.logoAspect > 0 &&
    assets.watermarkAspect > 0
  );
  if (!valid) {
    throw new Error('Official Nila TestLab branding assets failed validation.');
  }
  return { valid: true, logoSize: `${assets.logoWidth}x${assets.logoHeight}`, watermarkSize: `${assets.watermarkWidth}x${assets.watermarkHeight}` };
}

/**
 * Draws IMAGE 2 (Official Watermark) at the EXACT center of the current PDF page
 * at 5.5% opacity (within 4%-7%), BEFORE any content is drawn on that page.
 */
export function drawPdfWatermarkOnCurrentPage(doc, branding) {
  if (!branding?.watermarkDataUrl) return;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  const wmWidth = 280;
  const wmHeight = wmWidth / branding.watermarkAspect; // Preserves exact aspect ratio
  const x = (pageWidth - wmWidth) / 2;
  const y = (pageHeight - wmHeight) / 2;

  doc.saveGraphicsState();
  if (typeof doc.GState === 'function') {
    doc.setGState(new doc.GState({ opacity: 0.055 }));
  }
  doc.addImage(branding.watermarkDataUrl, 'PNG', x, y, wmWidth, wmHeight, 'NILA_WATERMARK', 'FAST');
  doc.restoreGraphicsState();
}

/**
 * Installs automatic background watermark layering on Page 1 and every subsequent page
 * added manually or by jsPDF-AutoTable.
 */
export function attachPdfWatermarkHook(doc, branding) {
  drawPdfWatermarkOnCurrentPage(doc, branding);
  const originalAddPage = doc.addPage.bind(doc);
  doc.addPage = function patchedAddPage(...args) {
    const res = originalAddPage(...args);
    drawPdfWatermarkOnCurrentPage(doc, branding);
    return res;
  };
}

/**
 * Renders the standardized top-left IMAGE 1 Logo (~3.17 cm wide), large bold "Nila TestLab"
 * brand name (28 pt, #102A56 + #087BEE), report metadata, navy divider, and Footer (Page X of Y)
 * on EVERY page of the PDF document.
 */
export function applyPdfHeaderAndFooterAllPages(doc, branding, { reportTitle, problemTitle, reportId, generatedIST, margin = 40 }) {
  const totalPages = doc.internal.getNumberOfPages();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // ~3.17 cm logo width (1 cm = 28.3465 pt -> 90 pt = 3.17 cm)
  const logoW = 90;
  const logoH = logoW / branding.logoAspect; // ~60 pt, exact original aspect ratio

  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);

    // Top-left Official Logo (IMAGE 1)
    doc.addImage(branding.logoDataUrl, 'JPEG', margin, 10, logoW, logoH, 'NILA_LOGO', 'FAST');

    // Large Bold Brand Name immediately to the right of the logo (28 pt, #102A56 + #087BEE)
    const brandX = margin + logoW + 12;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(28);
    doc.setTextColor(16, 42, 86); // #102A56 Navy Blue
    doc.text('Nila', brandX, 38);
    const nilaWidth = doc.getTextWidth('Nila ');
    doc.setTextColor(8, 123, 238); // #087BEE Electric Blue
    doc.text('TestLab', brandX + nilaWidth, 38);

    // Right-aligned Generated Date & Time in IST (measure first so subtitle never collides or truncates abruptly)
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(16, 42, 86);
    const rightTopText = `Generated: ${generatedIST.dateStr}  ${generatedIST.timeStr}`;
    doc.text(rightTopText, pageWidth - margin, 53, { align: 'right' });
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    const rightBottomText = `${generatedIST.timeZone}  |  ${reportId}`;
    doc.text(rightBottomText, pageWidth - margin, 65, { align: 'right' });
    const rightBottomWidth = doc.getTextWidth(rightBottomText);

    // Report Type & Exercise Subtitle below brand name
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(15, 23, 42);
    doc.text(String(reportTitle || 'Complete TestLab Report'), brandX, 53);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    const maxSubtitleWidth = Math.max(120, pageWidth - margin - rightBottomWidth - 14 - brandX);
    const rawSubtitle = String(problemTitle || '').trim();
    let fittedSubtitle = rawSubtitle;
    if (doc.getTextWidth(fittedSubtitle) > maxSubtitleWidth) {
      const words = rawSubtitle.split(/\s+/);
      let candidate = '';
      for (const w of words) {
        const next = candidate ? `${candidate} ${w}` : w;
        if (doc.getTextWidth(`${next}...`) <= maxSubtitleWidth) {
          candidate = next;
        } else {
          break;
        }
      }
      if (candidate) {
        fittedSubtitle = `${candidate}...`;
      } else {
        while (fittedSubtitle.length > 1 && doc.getTextWidth(`${fittedSubtitle}...`) > maxSubtitleWidth) {
          fittedSubtitle = fittedSubtitle.slice(0, -1);
        }
        fittedSubtitle = `${fittedSubtitle}...`;
      }
    }
    doc.text(fittedSubtitle, brandX, 65);

    // Thin navy-blue divider below header
    doc.setDrawColor(16, 42, 86); // #102A56
    doc.setLineWidth(1.1);
    doc.line(margin, 76, pageWidth - margin, 76);

    // Universal Footer on every page
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.6);
    doc.line(margin, pageHeight - 36, pageWidth - margin, pageHeight - 36);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(`Nila TestLab  |  Report ID: ${reportId}  |  Generated: ${generatedIST.full}`, margin, pageHeight - 22);
    doc.text(`Page ${p} of ${totalPages}`, pageWidth - margin, pageHeight - 22, { align: 'right' });
  }
}

export function applyPdfBranding(doc, branding, options) {
  attachPdfWatermarkHook(doc, branding);
  return () => applyPdfHeaderAndFooterAllPages(doc, branding, options);
}

/**
 * Creates a reusable Word (.docx) Header containing:
 * 1. Top-left Official Logo (IMAGE 1, ~3.17 cm) + Large Bold "Nila TestLab" (28 pt, #102A56 + #087BEE)
 * 2. Exact centered behind-text 5.5% opacity Official Watermark (IMAGE 2) repeating on every page
 */
export function createDocxBrandedHeader(branding, { reportTitle, problemTitle, generatedIST }) {
  const logoW = 120; // ~3.17 cm at 96 DPI
  const logoH = Math.round(logoW / branding.logoAspect); // ~80 px, exact aspect ratio

  const wmW = 360;
  const wmH = Math.round(wmW / branding.watermarkAspect); // ~376 px, exact aspect ratio

  const noBorder = { style: docx.BorderStyle.NONE, size: 0, color: 'FFFFFF' };
  const navyBottomBorder = { style: docx.BorderStyle.SINGLE, size: 12, color: '102A56' };

  return new docx.Header({
    children: [
      // Centered behind-document watermark repeating on every page
      new docx.Paragraph({
        spacing: { before: 0, after: 0 },
        children: [
          new docx.ImageRun({
            data: branding.watermarkFadedBytes,
            transformation: { width: wmW, height: wmH },
            floating: {
              horizontalPosition: {
                relative: docx.HorizontalPositionRelativeFrom.PAGE,
                align: docx.HorizontalPositionAlign.CENTER
              },
              verticalPosition: {
                relative: docx.VerticalPositionRelativeFrom.PAGE,
                align: docx.VerticalPositionAlign.CENTER
              },
              behindDocument: true,
              allowOverlap: true,
              wrap: { type: docx.TextWrappingType.NONE }
            }
          })
        ]
      }),
      // Clean 2-column header table with top-left ~3.17cm IMAGE 1 logo & 28pt "Nila TestLab" brand name
      new docx.Table({
        width: { size: 100, type: docx.WidthType.PERCENTAGE },
        borders: {
          top: noBorder,
          left: noBorder,
          right: noBorder,
          insideH: noBorder,
          insideV: noBorder,
          bottom: navyBottomBorder
        },
        rows: [
          new docx.TableRow({
            children: [
              new docx.TableCell({
                width: { size: 2200, type: docx.WidthType.DXA },
                borders: { top: noBorder, left: noBorder, right: noBorder, bottom: navyBottomBorder },
                verticalAlign: docx.VerticalAlign.CENTER,
                margins: { top: 0, bottom: 80, left: 0, right: 120 },
                children: [
                  new docx.Paragraph({
                    spacing: { before: 0, after: 0 },
                    children: [
                      new docx.ImageRun({
                        data: branding.logoBytes,
                        transformation: { width: logoW, height: logoH }
                      })
                    ]
                  })
                ]
              }),
              new docx.TableCell({
                width: { size: 5100, type: docx.WidthType.DXA },
                borders: { top: noBorder, left: noBorder, right: noBorder, bottom: navyBottomBorder },
                verticalAlign: docx.VerticalAlign.CENTER,
                margins: { top: 0, bottom: 80, left: 60, right: 60 },
                children: [
                  new docx.Paragraph({
                    spacing: { before: 0, after: 20 },
                    children: [
                      new docx.TextRun({ text: 'Nila ', bold: true, size: 56, color: '102A56', font: 'Calibri' }), // 28 pt
                      new docx.TextRun({ text: 'TestLab', bold: true, size: 56, color: '087BEE', font: 'Calibri' }) // 28 pt
                    ]
                  }),
                  new docx.Paragraph({
                    spacing: { before: 0, after: 0 },
                    children: [
                      new docx.TextRun({ text: `${reportTitle || 'Complete TestLab Report'}  •  ${problemTitle || ''}`, size: 16, color: '475569', font: 'Calibri' })
                    ]
                  })
                ]
              }),
              new docx.TableCell({
                width: { size: 3166, type: docx.WidthType.DXA },
                borders: { top: noBorder, left: noBorder, right: noBorder, bottom: navyBottomBorder },
                verticalAlign: docx.VerticalAlign.BOTTOM,
                margins: { top: 0, bottom: 80, left: 60, right: 0 },
                children: [
                  new docx.Paragraph({
                    alignment: docx.AlignmentType.RIGHT,
                    spacing: { before: 0, after: 20 },
                    children: [
                      new docx.TextRun({
                        text: `Generated: ${generatedIST.dateStr} ${generatedIST.timeStr}`,
                        bold: true,
                        size: 15,
                        color: '102A56',
                        font: 'Calibri'
                      })
                    ]
                  }),
                  new docx.Paragraph({
                    alignment: docx.AlignmentType.RIGHT,
                    spacing: { before: 0, after: 0 },
                    children: [
                      new docx.TextRun({
                        text: generatedIST.timeZone,
                        size: 14,
                        color: '64748B',
                        font: 'Calibri'
                      })
                    ]
                  })
                ]
              })
            ]
          })
        ]
      })
    ]
  });
}

export function createDocxBrandedFooter({ reportId, generatedIST }) {
  return new docx.Footer({
    children: [
      new docx.Paragraph({
        alignment: docx.AlignmentType.CENTER,
        border: { top: { style: docx.BorderStyle.SINGLE, size: 4, color: 'CBD5E1' } },
        spacing: { before: 80, after: 0 },
        children: [
          new docx.TextRun({ text: `Nila TestLab  |  Report ID: ${reportId}  |  Generated: ${generatedIST.full}  |  Page `, size: 15, color: '64748B', font: 'Calibri' }),
          new docx.TextRun({ children: [docx.PageNumber.CURRENT], size: 15, color: '64748B', font: 'Calibri' }),
          new docx.TextRun({ text: ' of ', size: 15, color: '64748B', font: 'Calibri' }),
          new docx.TextRun({ children: [docx.PageNumber.TOTAL_PAGES], size: 15, color: '64748B', font: 'Calibri' })
        ]
      })
    ]
  });
}

export function applyWordBranding(branding, options) {
  return {
    header: createDocxBrandedHeader(branding, options),
    footer: createDocxBrandedFooter(options)
  };
}

/**
 * Applies full Nila TestLab branding to an ExcelJS worksheet:
 * - IMAGE 1 (~3.17 cm) embedded in top-left corner (Rows 1-3)
 * - Large 28 pt Extra Bold "Nila TestLab" (#102A56 + #087BEE) beside the logo
 * - Transparent 5.5% opacity IMAGE 2 watermark centered over the report area (prints & exports cleanly)
 * - Consistent A4 print settings, margins, orientation, and headers/footers
 */
export function applyExcelBranding(wb, ws, branding, {
  sheetTitle,
  reportId,
  generatedIST,
  colCount = 2,
  orientation = 'portrait',
  totalRowsEstimate = 20,
  logoImageId,
  watermarkImageId
}) {
  const logoW = 120; // ~3.17 cm
  const logoH = Math.round(logoW / branding.logoAspect); // ~80 px
  const wmW = 300;
  const wmH = Math.round(wmW / branding.watermarkAspect); // ~314 px

  // Reserve Rows 1-3 for Logo + "Nila TestLab" brand header
  ws.getRow(1).height = 34;
  ws.getRow(2).height = 20;
  ws.getRow(3).height = 20;
  ws.getRow(4).height = 8;

  // Insert IMAGE 1 at top-left
  ws.addImage(logoImageId, {
    tl: { col: 0.08, row: 0.12 },
    ext: { width: logoW, height: logoH },
    editAs: 'oneCell'
  });

  // Brand name "Nila TestLab" (28 pt Extra Bold, #102A56 + #087BEE) immediately right of logo
  const brandStartCol = colCount >= 3 ? 2 : 2; // Column B (1-indexed: B = 2)
  const lastColLetter = String.fromCharCode(64 + Math.min(colCount, 26));
  const brandColLetter = String.fromCharCode(64 + brandStartCol);

  if (colCount >= 3) {
    ws.mergeCells(`B1:${lastColLetter}1`);
    ws.mergeCells(`B2:${lastColLetter}2`);
    ws.mergeCells(`B3:${lastColLetter}3`);
  }

  const brandCell = ws.getCell(`${brandColLetter}1`);
  brandCell.value = {
    richText: [
      { font: { name: 'Calibri', size: 28, bold: true, color: { argb: 'FF102A56' } }, text: 'Nila ' },
      { font: { name: 'Calibri', size: 28, bold: true, color: { argb: 'FF087BEE' } }, text: 'TestLab' }
    ]
  };
  brandCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };

  const subCell = ws.getCell(`${brandColLetter}2`);
  subCell.value = `${sheetTitle}  |  Report ID: ${reportId}`;
  subCell.font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FF0F172A' } };
  subCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };

  const tsCell = ws.getCell(`${brandColLetter}3`);
  tsCell.value = `Generated: ${generatedIST.dateStr} ${generatedIST.timeStr} ${generatedIST.timeZone}`;
  tsCell.font = { name: 'Calibri', size: 10, color: { argb: 'FF475569' } };
  tsCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };

  // Navy-blue divider along bottom of Row 4
  for (let c = 1; c <= colCount; c++) {
    ws.getCell(4, c).border = { bottom: { style: 'medium', color: { argb: 'FF102A56' } } };
  }

  // Embed centered 5.5% opacity transparent-background IMAGE 2 watermark over report area
  // Placed with editAs: 'absolute' over the data region so it prints and stays non-intrusive
  const centerCol = Math.max(0.4, colCount / 2 - 1.1);
  const centerRow = Math.max(8, Math.floor((totalRowsEstimate + 8) / 2) - 4);
  ws.addImage(watermarkImageId, {
    tl: { col: centerCol, row: centerRow },
    ext: { width: wmW, height: wmH },
    editAs: 'absolute'
  });

  // Consistent A4 print settings
  ws.pageSetup = {
    paperSize: 9, // A4
    orientation,
    fitToPage: true,
    fitToWidth: 1,
    fitToHeight: 0,
    margins: { left: 0.4, right: 0.4, top: 0.55, bottom: 0.55, header: 0.25, footer: 0.25 }
  };
  ws.headerFooter = {
    oddHeader: `&L Nila TestLab | ${reportId} &R Generated: ${generatedIST.dateStr} ${generatedIST.timeStr} ${generatedIST.timeZone}`,
    oddFooter: `&L ${sheetTitle} &C Page &P of &N &R ${generatedIST.timeZone}`
  };
}

export const DocumentBrandingService = {
  getOfficialLogo,
  getOfficialWatermark,
  validateBrandingAssets,
  applyPdfBranding,
  applyWordBranding,
  applyExcelBranding
};

export default DocumentBrandingService;
