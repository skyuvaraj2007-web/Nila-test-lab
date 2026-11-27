const fs = require('fs');
const path = require('path');
const puppeteer = require('./frontend/node_modules/puppeteer-core');
const ExcelJS = require('./frontend/node_modules/exceljs');
const { execFileSync } = require('child_process');

const FRONTEND_URL = 'http://localhost:5173';
const OUT_DIR = path.resolve(__dirname, 'universal_branding_samples');
const ARTIFACT_DIR = 'C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/universal_branding_samples';

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(ARTIFACT_DIR, { recursive: true });

function findChrome() {
  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error('Chrome/Edge executable not found');
}

async function waitForNewFile(dir, beforeSet, ext, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const files = fs.readdirSync(dir).filter((f) => f.endsWith(`.${ext}`) && !f.endsWith('.crdownload') && !beforeSet.has(f));
    if (files.length > 0) {
      const fullPath = path.join(dir, files[0]);
      if (fs.statSync(fullPath).size > 0) return fullPath;
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error(`Timed out waiting for .${ext} download`);
}

function inspectPdf(pdfPath) {
  const buf = fs.readFileSync(pdfPath);
  const latin1 = buf.toString('latin1');
  if (!latin1.startsWith('%PDF-')) throw new Error('Invalid PDF header');
  const hasOpacity = /\/ca\s+0\.0[4567]|\/CA\s+0\.0[4567]/.test(latin1);
  const hasJpeg = latin1.includes('/DCTDecode');
  const hasPng = latin1.includes('/FlateDecode') && latin1.includes('/Image');
  const pages = (latin1.match(/\/Type\s*\/Page\b/g) || []).length;
  if (!hasOpacity || !hasJpeg || !hasPng) {
    throw new Error(`PDF branding check failed: opacity=${hasOpacity}, jpeg=${hasJpeg}, png=${hasPng}`);
  }
  return { bytes: buf.length, pages };
}

function inspectDocx(docxPath, expectedReportType) {
  const pyScript = [
    'import zipfile',
    `z = zipfile.ZipFile(${JSON.stringify(docxPath)})`,
    'names = z.namelist()',
    'media = [n for n in names if n.startswith("word/media/")]',
    'assert len(media) >= 2, f"Missing logo+watermark in word/media/: {media}"',
    'hdr = "".join(z.read(n).decode("utf-8", errors="replace") for n in names if n.startswith("word/header"))',
    'ftr = "".join(z.read(n).decode("utf-8", errors="replace") for n in names if n.startswith("word/footer"))',
    'doc = z.read("word/document.xml").decode("utf-8", errors="replace")',
    'assert "behindDoc=\\"1\\"" in hdr, "Missing behindDoc=1"',
    'assert "relativeFrom=\\"page\\"" in hdr, "Missing relativeFrom=page"',
    'assert "<wp:align>center</wp:align>" in hdr, "Missing center alignment"',
    'assert "102A56" in hdr and "087BEE" in hdr, "Missing Nila TestLab brand colors"',
    'assert "Nila " in hdr and "TestLab" in hdr, "Missing Nila TestLab brand text"',
    'assert "IST" in hdr and "IST" in ftr, "Missing IST timestamp"',
    `assert ${JSON.stringify(expectedReportType)} in doc and ${JSON.stringify(expectedReportType)} in hdr, "Missing reportType"`,
    'print("DOCX_OK", len(media))'
  ].join('\n');
  const out = execFileSync('python', ['-c', pyScript], { encoding: 'utf8' });
  if (!out.includes('DOCX_OK')) throw new Error(out);
  return out.trim();
}

async function inspectXlsx(xlsxPath) {
  // 1. Check ZIP media + drawings on all 5 sheets
  const pyScript = [
    'import zipfile',
    `z = zipfile.ZipFile(${JSON.stringify(xlsxPath)})`,
    'names = z.namelist()',
    'media = [n for n in names if n.startswith("xl/media/")]',
    'drawings = [n for n in names if n.startswith("xl/drawings/drawing") and n.endswith(".xml")]',
    'assert len(media) >= 2, f"Missing logo+watermark in xl/media/: {media}"',
    'assert len(drawings) == 5, f"Expected 5 drawing XMLs (one per worksheet), got {len(drawings)}: {drawings}"',
    'print("XLSX_ZIP_OK", len(media), len(drawings))'
  ].join('\n');
  const zipOut = execFileSync('python', ['-c', pyScript], { encoding: 'utf8' });
  if (!zipOut.includes('XLSX_ZIP_OK')) throw new Error(zipOut);

  // 2. Reopen workbook with ExcelJS to verify worksheets, richText brand, and print settings
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(xlsxPath);
  const expectedSheets = ['Report Summary', 'Question Details', 'Test Cases', 'Reference Code', 'Verification Results'];
  for (const name of expectedSheets) {
    const ws = wb.getWorksheet(name);
    if (!ws) throw new Error(`Missing worksheet: ${name}`);
    const b1 = ws.getCell('B1').value;
    const richStr = b1?.richText ? b1.richText.map((r) => r.text).join('') : String(b1 || '');
    if (!richStr.includes('Nila TestLab')) {
      throw new Error(`Missing Nila TestLab richText header on sheet ${name}`);
    }
    if (!ws.pageSetup?.printArea) {
      throw new Error(`Missing printArea on sheet ${name}`);
    }
  }
  return zipOut.trim();
}

async function main() {
  for (const f of fs.readdirSync(OUT_DIR)) fs.unlinkSync(path.join(OUT_DIR, f));

  const browser = await puppeteer.launch({
    executablePath: findChrome(),
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const consoleErrors = [];
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 960 });
  page.on('pageerror', (e) => consoleErrors.push(e.message));

  const client = await page.target().createCDPSession();
  await client.send('Browser.setDownloadBehavior', {
    behavior: 'allow',
    downloadPath: OUT_DIR,
    eventsEnabled: true
  });

  await page.goto(FRONTEND_URL, { waitUntil: 'networkidle2', timeout: 30000 });
  await page.waitForFunction(() => Boolean(window.__nila_app_context__), { timeout: 15000 });
  await new Promise((r) => setTimeout(r, 2200));

  const matrix = [
    { lang: 'python', reportType: 'Complete TestLab Report', count: 25, codeLines: 60 },
    { lang: 'javascript', reportType: 'Test Case Report', count: 2, codeLines: 5 },
    { lang: 'typescript', reportType: 'Code Analysis Report', count: 12, codeLines: 30 },
    { lang: 'c', reportType: 'Test Execution Report', count: 18, codeLines: 55 },
    { lang: 'cpp', reportType: 'Student Performance Report', count: 10, codeLines: 20 },
    { lang: 'java', reportType: 'Detailed Evaluation Report', count: 15, codeLines: 45 }
  ];

  for (const item of matrix) {
    const codeArr = [];
    for (let i = 0; i < item.codeLines; i++) {
      codeArr.push('// ' + item.lang.toUpperCase() + ' line ' + (i + 1) + ': invariant check');
    }
    const cases = [];
    for (let i = 0; i < item.count; i++) {
      cases.push({
        id: 'TC-' + String(i + 1).padStart(2, '0'),
        category: i === 0 ? 'Basic' : 'Boundary',
        explanation: 'Test vector ' + (i + 1),
        input: 'level',
        expected_output: 'l 2\ne 2\nv 1',
        captured_output: 'l 2\ne 2\nv 1',
        is_valid: true,
        reference_verified: true,
        status: 'SUCCESS'
      });
    }

    await page.evaluate(({ lang, code, cases }) => {
      const ctx = window.__nila_app_context__;
      ctx.setTitle('Character Frequency');
      ctx.setStatement('Count character frequency preserving order of appearance.');
      ctx.setSelectedLanguage(lang);
      ctx.setReferenceLanguage(lang);
      ctx.setReferenceCode(code);
      ctx.setTestCases(cases);
      ctx.navigate('test-case-viewer');
    }, { lang: item.lang, code: codeArr.join('\n'), cases });

    await page.waitForSelector('#export-report-type-select');
    await page.select('#export-report-type-select', item.reportType);

    const beforePdf = new Set(fs.readdirSync(OUT_DIR));
    await page.evaluate(() => document.getElementById('export-pdf-btn').click());
    const pdfPath = await waitForNewFile(OUT_DIR, beforePdf, 'pdf');
    const pdfInfo = inspectPdf(pdfPath);

    const beforeDocx = new Set(fs.readdirSync(OUT_DIR));
    await page.evaluate(() => document.getElementById('export-docx-btn').click());
    const docxPath = await waitForNewFile(OUT_DIR, beforeDocx, 'docx');
    const docxInfo = inspectDocx(docxPath, item.reportType);

    const beforeXlsx = new Set(fs.readdirSync(OUT_DIR));
    await page.evaluate(() => document.getElementById('export-xlsx-btn').click());
    const xlsxPath = await waitForNewFile(OUT_DIR, beforeXlsx, 'xlsx');
    const xlsxInfo = await inspectXlsx(xlsxPath);

    if (item.lang === 'c') {
      fs.copyFileSync(pdfPath, path.join(ARTIFACT_DIR, path.basename(pdfPath)));
      fs.copyFileSync(docxPath, path.join(ARTIFACT_DIR, path.basename(docxPath)));
      fs.copyFileSync(xlsxPath, path.join(ARTIFACT_DIR, path.basename(xlsxPath)));

      const pdfPage = await browser.newPage();
      await pdfPage.setViewport({ width: 1200, height: 950 });
      await pdfPage.goto(`file:///${pdfPath.replace(/\\/g, '/')}`, { waitUntil: 'networkidle2' });
      await new Promise((r) => setTimeout(r, 800));
      await pdfPage.screenshot({ path: path.join(OUT_DIR, 'universal_pdf_p1.png') });
      fs.copyFileSync(path.join(OUT_DIR, 'universal_pdf_p1.png'), path.join(ARTIFACT_DIR, 'universal_pdf_p1.png'));
      await pdfPage.close();
    }

    console.log(`[PASS] ${item.lang.toUpperCase()}: PDF(${pdfInfo.pages}p, ${pdfInfo.bytes}B) | ${docxInfo} | ${xlsxInfo}`);
  }

  await browser.close();
  if (consoleErrors.length > 0) {
    console.error('Console errors:', consoleErrors);
    process.exit(1);
  }
  console.log('ALL 6 LANGUAGES UNIVERSAL BRANDING (PDF + DOCX + XLSX) VERIFIED (0 console errors)');
}

main().catch((err) => {
  console.error('UNIVERSAL BRANDING TEST FAILED:', err);
  process.exit(1);
});
