const fs = require('fs');
const path = require('path');
const puppeteer = require('./frontend/node_modules/puppeteer-core');
const { execFileSync } = require('child_process');

const FRONTEND_URL = 'http://localhost:5173';
const OUT_DIR = path.resolve(__dirname, 'branding_audit_samples');
const ARTIFACT_DIR = 'C:/Users/Yuvaraj/.gemini/antigravity/brain/7602e4d2-cb2d-47fd-8257-1e0c48c49f1c/branding_audit_samples';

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

function inspectPdfBranding(pdfPath) {
  const buf = fs.readFileSync(pdfPath);
  const latin1 = buf.toString('latin1');
  if (!latin1.startsWith('%PDF-')) throw new Error('Invalid PDF header');
  // Verify ExtGState opacity (4%-7% -> 0.04..0.07) and both XObject images (JPEG logo + PNG watermark)
  const hasOpacity = /\/ca\s+0\.0[4567]|\/CA\s+0\.0[4567]/.test(latin1);
  const hasJpeg = latin1.includes('/DCTDecode');
  const hasPngImage = latin1.includes('/FlateDecode') && latin1.includes('/Image');
  const pageMatches = latin1.match(/\/Type\s*\/Page\b/g) || [];
  if (!hasOpacity) throw new Error(`Missing 5.5% watermark opacity GState in ${path.basename(pdfPath)}`);
  if (!hasJpeg) throw new Error(`Missing IMAGE 1 (JPEG logo) in ${path.basename(pdfPath)}`);
  if (!hasPngImage) throw new Error(`Missing IMAGE 2 (PNG watermark) in ${path.basename(pdfPath)}`);
  return { bytes: buf.length, pages: pageMatches.length, hasOpacity, hasJpeg, hasPngImage };
}

function inspectDocxBranding(docxPath, expectedReportType) {
  const pyScript = [
    'import zipfile',
    `z = zipfile.ZipFile(${JSON.stringify(docxPath)})`,
    'names = z.namelist()',
    'media = [n for n in names if n.startswith("word/media/")]',
    'assert len(media) >= 2, f"Expected >=2 media images (logo+watermark), got {media}"',
    'hdr = "".join(z.read(n).decode("utf-8", errors="replace") for n in names if n.startswith("word/header"))',
    'ftr = "".join(z.read(n).decode("utf-8", errors="replace") for n in names if n.startswith("word/footer"))',
    'doc = z.read("word/document.xml").decode("utf-8", errors="replace")',
    'assert "behindDoc=\\"1\\"" in hdr, "Watermark missing behindDoc=1"',
    'assert "relativeFrom=\\"page\\"" in hdr, "Watermark missing relativeFrom=page"',
    'assert "<wp:align>center</wp:align>" in hdr, "Watermark missing center alignment"',
    'assert "1E3A8A" in hdr, "Header missing navy-blue divider"',
    'assert "IST" in hdr and "IST" in ftr, "Missing IST timestamp in header/footer"',
    `assert ${JSON.stringify(expectedReportType)} in doc and ${JSON.stringify(expectedReportType)} in hdr, "Missing reportType"`,
    'print("DOCX_BRANDING_OK", len(media), media)'
  ].join('\n');
  const out = execFileSync('python', ['-c', pyScript], { encoding: 'utf8' });
  if (!out.includes('DOCX_BRANDING_OK')) throw new Error(out);
  return out.trim();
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
  await new Promise((r) => setTimeout(r, 2200)); // Wait for SplashScreen fadeout

  const testMatrix = [
    { lang: 'python', reportType: 'Complete TestLab Report', count: 20, codeLines: 60, label: 'Multi-Page Python' },
    { lang: 'javascript', reportType: 'Test Case Report', count: 2, codeLines: 5, label: 'Short JS' },
    { lang: 'typescript', reportType: 'Code Analysis Report', count: 12, codeLines: 30, label: 'Multi-Page TS' },
    { lang: 'c', reportType: 'Test Execution Report', count: 18, codeLines: 55, label: 'Multi-Page C' },
    { lang: 'cpp', reportType: 'Student Performance Report', count: 8, codeLines: 20, label: 'Multi-Page C++' },
    { lang: 'java', reportType: 'Detailed Evaluation Report', count: 15, codeLines: 45, label: 'Multi-Page Java' }
  ];

  for (const item of testMatrix) {
    const codeLinesArr = [];
    for (let i = 0; i < item.codeLines; i++) {
      codeLinesArr.push('// ' + item.lang.toUpperCase() + ' line ' + (i + 1) + ': indented invariant check');
    }
    const code = codeLinesArr.join('\n');
    const cases = [];
    for (let i = 0; i < item.count; i++) {
      cases.push({
        id: 'TC-' + String(i + 1).padStart(2, '0'),
        category: i === 0 ? 'Basic' : 'Boundary',
        explanation: item.label + ' vector ' + (i + 1),
        input: 'level',
        expected_output: 'l 2\ne 2\nv 1',
        captured_output: 'l 2\ne 2\nv 1',
        is_valid: true,
        reference_verified: true,
        status: 'SUCCESS'
      });
    }

    await page.evaluate(({ lang, code, cases, reportType }) => {
      const ctx = window.__nila_app_context__;
      ctx.setTitle('Character Frequency');
      ctx.setStatement('Count character frequency preserving first-appearance order.');
      ctx.setSelectedLanguage(lang);
      ctx.setReferenceLanguage(lang);
      ctx.setReferenceCode(code);
      ctx.setTestCases(cases);
      ctx.navigate('test-case-viewer');
    }, { lang: item.lang, code, cases, reportType: item.reportType });

    await page.waitForSelector('#export-report-type-select');
    await page.select('#export-report-type-select', item.reportType);

    const beforePdf = new Set(fs.readdirSync(OUT_DIR));
    await page.evaluate(() => document.getElementById('export-pdf-btn').click());
    const pdfPath = await waitForNewFile(OUT_DIR, beforePdf, 'pdf');
    const pdfInfo = inspectPdfBranding(pdfPath);

    const beforeDocx = new Set(fs.readdirSync(OUT_DIR));
    await page.evaluate(() => document.getElementById('export-docx-btn').click());
    const docxPath = await waitForNewFile(OUT_DIR, beforeDocx, 'docx');
    const docxInfo = inspectDocxBranding(docxPath, item.reportType);

    if (item.lang === 'c') {
      // Copy C samples to artifacts & render Page 1 and Page 2 visually in Chrome
      fs.copyFileSync(pdfPath, path.join(ARTIFACT_DIR, path.basename(pdfPath)));
      fs.copyFileSync(docxPath, path.join(ARTIFACT_DIR, path.basename(docxPath)));

      const pdfPage = await browser.newPage();
      await pdfPage.setViewport({ width: 1200, height: 950 });
      await pdfPage.goto(`file:///${pdfPath.replace(/\\/g, '/')}#page=1`, { waitUntil: 'networkidle2' });
      await new Promise((r) => setTimeout(r, 800));
      await pdfPage.screenshot({ path: path.join(OUT_DIR, 'branded_pdf_page1.png') });
      fs.copyFileSync(path.join(OUT_DIR, 'branded_pdf_page1.png'), path.join(ARTIFACT_DIR, 'branded_pdf_page1.png'));

      await pdfPage.goto(`file:///${pdfPath.replace(/\\/g, '/')}#page=2`, { waitUntil: 'networkidle2' });
      await new Promise((r) => setTimeout(r, 800));
      await pdfPage.screenshot({ path: path.join(OUT_DIR, 'branded_pdf_page2.png') });
      fs.copyFileSync(path.join(OUT_DIR, 'branded_pdf_page2.png'), path.join(ARTIFACT_DIR, 'branded_pdf_page2.png'));
      await pdfPage.close();
    }

    console.log(`[PASS] ${item.lang.toUpperCase()} (${item.reportType}): PDF pages=${pdfInfo.pages}, bytes=${pdfInfo.bytes} | ${docxInfo}`);
  }

  await browser.close();
  if (consoleErrors.length > 0) {
    console.error('Console errors:', consoleErrors);
    process.exit(1);
  }
  console.log('ALL 6 LANGUAGES BRANDED PDF & DOCX VERIFICATION PASSED (0 console errors)');
}

main().catch((err) => {
  console.error('BRANDING TEST FAILED:', err);
  process.exit(1);
});
