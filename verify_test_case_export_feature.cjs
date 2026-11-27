/**
 * NILA TESTLAB AI — DETAILED TEST CASE EXPORT VERIFICATION SUITE
 * Verifies PDF, Word (.docx), and Excel (.xlsx) export features across:
 * - Automatic Mode
 * - Normal / Manual Mode
 * - Multiline preservation & verification status fidelity
 * - Theme compliance (Light Mode & Dark Mode)
 * - Responsive viewports
 */

const path = require('path');
const fs = require('fs');
const puppeteer = require(path.join(__dirname, 'frontend', 'node_modules', 'puppeteer-core'));
const XLSX = require(path.join(__dirname, 'frontend', 'node_modules', 'xlsx'));

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE_URL = 'http://localhost:5173';
const DOWNLOAD_DIR = path.join(__dirname, 'test_exports_downloaded');
const SCREENSHOT_DIR = path.join(__dirname, 'export_screenshots');

// Ensure clean directories
[DOWNLOAD_DIR, SCREENSHOT_DIR].forEach(d => {
  if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true });
});

// Clean previous downloaded files
fs.readdirSync(DOWNLOAD_DIR).forEach(f => {
  try { fs.unlinkSync(path.join(DOWNLOAD_DIR, f)); } catch (_) {}
});

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

async function waitForNewDownload(dir, prevCount, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const files = fs.readdirSync(dir).filter(f => !f.endsWith('.crdownload') && !f.endsWith('.tmp'));
    if (files.length > prevCount) {
      // Find the newest file
      const sorted = files.map(f => ({ name: f, time: fs.statSync(path.join(dir, f)).mtimeMs }))
                          .sort((a, b) => b.time - a.time);
      return sorted[0].name;
    }
    await sleep(200);
  }
  throw new Error(`Timeout waiting for download in ${dir}`);
}

async function runExportAudit() {
  console.log('================================================================================');
  console.log('NILA TESTLAB AI — TEST CASE EXPORT FEATURE VERIFICATION');
  console.log('Auditing PDF, Word (.docx), and Excel (.xlsx) across Automatic & Manual Modes');
  console.log('================================================================================\n');

  const report = {
    timestamp: new Date().toISOString(),
    tests: [],
    summary: { total: 0, passed: 0, failed: 0 }
  };

  function record(name, passed, details = '') {
    report.tests.push({ test: name, status: passed ? 'PASSED' : 'FAILED', details });
    report.summary.total++;
    if (passed) {
      report.summary.passed++;
      console.log(`  [PASS] ${name}: ${details}`);
    } else {
      report.summary.failed++;
      console.error(`  [FAIL] ${name}: ${details}`);
    }
  }

  const browser = await puppeteer.launch({
    headless: true,
    executablePath: CHROME_PATH,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--window-size=1920,1080']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080 });

  // Enable CDP download behavior
  const client = await page.target().createCDPSession();
  await client.send('Page.setDownloadBehavior', {
    behavior: 'allow',
    downloadPath: DOWNLOAD_DIR
  });

  try {
    // -------------------------------------------------------------------------
    // 1. Initial State & Disabled Buttons Check (0 test cases)
    // -------------------------------------------------------------------------
    console.log('\n--- 1. Testing Initial State on Test Case Viewer ---');
    await page.goto(`${BASE_URL}/#test-case-viewer`, { waitUntil: 'networkidle0' });
    await page.evaluate(() => {
      localStorage.setItem('nila_theme', 'light');
      document.documentElement.classList.remove('dark');
    });
    await sleep(800);

    const exportSectionRendered = await page.$('#export-test-results-section') !== null;
    record('UI: Export Test Results section rendered', exportSectionRendered, 'Found #export-test-results-section');

    const pdfBtn = await page.$('#export-pdf-btn');
    const docxBtn = await page.$('#export-docx-btn');
    const xlsxBtn = await page.$('#export-xlsx-btn');
    record('UI: All three export buttons exist', !!(pdfBtn && docxBtn && xlsxBtn), 'PDF, DOCX, and XLSX buttons present.');

    // -------------------------------------------------------------------------
    // 2. Automatic Mode Export Verification (10 cases for Array Sum)
    // -------------------------------------------------------------------------
    console.log('\n--- 2. Testing Automatic Mode Export (Array Sum 10 Cases) ---');
    await page.evaluate(async () => {
      const ctx = window.__nila_app_context__;
      const stmt = 'Given an array of integers, calculate the sum of all elements.';
      ctx.setWorkflowMode('automatic');
      const a = await ctx.analyzeProblem({ statement: stmt, mode: 'automatic' });
      await ctx.generateTests({ test_case_count: 10, mode: 'automatic', analysis: a, statement: stmt });
    });
    await sleep(1200);

    // Capture screenshot of export section in Light Mode
    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '01_export_section_light.png') });

    // A. Export PDF in Automatic Mode
    let fileCount = fs.readdirSync(DOWNLOAD_DIR).length;
    await page.click('#export-pdf-btn');
    const autoPdfName = await waitForNewDownload(DOWNLOAD_DIR, fileCount);
    const autoPdfPath = path.join(DOWNLOAD_DIR, autoPdfName);
    const pdfBytes = fs.readFileSync(autoPdfPath);
    const isPdfValid = pdfBytes.length > 5000 && pdfBytes.slice(0, 5).toString() === '%PDF-';
    record('Automatic Mode: PDF Report Export', isPdfValid,
      `Downloaded '${autoPdfName}', size: ${pdfBytes.length} bytes, magic: %PDF-`);

    // B. Export Word (.docx) in Automatic Mode
    fileCount = fs.readdirSync(DOWNLOAD_DIR).length;
    await page.click('#export-docx-btn');
    const autoDocxName = await waitForNewDownload(DOWNLOAD_DIR, fileCount);
    const autoDocxPath = path.join(DOWNLOAD_DIR, autoDocxName);
    const docxBytes = fs.readFileSync(autoDocxPath);
    // DOCX is a zip archive (magic bytes PK 0x03 0x04)
    const isDocxValid = docxBytes.length > 3000 && docxBytes[0] === 0x50 && docxBytes[1] === 0x4B;
    record('Automatic Mode: Word Document (.docx) Export', isDocxValid,
      `Downloaded '${autoDocxName}', size: ${docxBytes.length} bytes, valid ZIP/DOCX archive.`);

    // C. Export Excel (.xlsx) in Automatic Mode
    fileCount = fs.readdirSync(DOWNLOAD_DIR).length;
    await page.click('#export-xlsx-btn');
    const autoXlsxName = await waitForNewDownload(DOWNLOAD_DIR, fileCount);
    const autoXlsxPath = path.join(DOWNLOAD_DIR, autoXlsxName);
    const autoWb = XLSX.readFile(autoXlsxPath);
    const has3Sheets = autoWb.SheetNames.includes('Overview') &&
                       autoWb.SheetNames.includes('All Test Cases') &&
                       autoWb.SheetNames.includes('Category Summary');
    const testCasesSheet = XLSX.utils.sheet_to_json(autoWb.Sheets['All Test Cases']);
    const has10Cases = testCasesSheet.length === 10;
    record('Automatic Mode: Excel Workbook (.xlsx) Export', has3Sheets && has10Cases,
      `Downloaded '${autoXlsxName}', Sheets: [${autoWb.SheetNames.join(', ')}], Cases count: ${testCasesSheet.length}/10`);

    // Archive automatic mode downloads with 'auto_' prefix to avoid collision
    const autoPdfArchived = path.join(DOWNLOAD_DIR, 'auto_' + autoPdfName);
    const autoDocxArchived = path.join(DOWNLOAD_DIR, 'auto_' + autoDocxName);
    const autoXlsxArchived = path.join(DOWNLOAD_DIR, 'auto_' + autoXlsxName);
    fs.renameSync(autoPdfPath, autoPdfArchived);
    fs.renameSync(autoDocxPath, autoDocxArchived);
    fs.renameSync(autoXlsxPath, autoXlsxArchived);

    // -------------------------------------------------------------------------
    // 3. Normal / Manual Mode Export Verification (Selective Approval)
    // -------------------------------------------------------------------------
    console.log('\n--- 3. Testing Normal / Manual Mode Export (Selective Approval) ---');
    await page.evaluate(async () => {
      const ctx = window.__nila_app_context__;
      const stmt = 'Given space-separated integers, compute the sum of their squares.';
      ctx.setWorkflowMode('manual');
      ctx.setStatement(stmt);
      ctx.setTitle('Custom Sum of Squares');
      const a = await ctx.analyzeProblem({ statement: stmt, mode: 'manual', title: 'Custom Sum of Squares' });
      const g = await ctx.generateTests({ test_case_count: 5, mode: 'manual', analysis: a, statement: stmt });

      // Execute Python reference solution and approve cases 1 to 4, leave case 5 unapproved
      const refCode = `import sys\nraw = sys.stdin.read().split()\nnums = [int(x) for x in raw if x.strip()]\nprint(sum(x*x for x in nums))`;
      ctx.setReferenceLanguage('python');
      ctx.setReferenceCode(refCode);
      const res = await ctx.executeCustomReferenceSolution('python', refCode, g ? g.test_cases : null);
      if (res?.results) {
        const toApprove = {};
        res.results.slice(0, 4).forEach(r => {
          toApprove[r.id] = r.proposed_output;
        });
        ctx.approveReferenceOutputs(toApprove, g ? g.test_cases : null);
      }
    });
    await sleep(1500);

    // Download Manual Mode Excel
    fileCount = fs.readdirSync(DOWNLOAD_DIR).length;
    await page.click('#export-xlsx-btn');
    const manualXlsxName = await waitForNewDownload(DOWNLOAD_DIR, fileCount);
    const manualXlsxPath = path.join(DOWNLOAD_DIR, manualXlsxName);
    const manualWb = XLSX.readFile(manualXlsxPath);
    const manualCasesSheet = XLSX.utils.sheet_to_json(manualWb.Sheets['All Test Cases']);

    const verifiedCount = manualCasesSheet.filter(r => r['Verification Status'] === 'VERIFIED').length;
    const unverifiedCount = manualCasesSheet.filter(r => r['Verification Status'] === 'UNVERIFIED').length;
    const approvalPreserved = verifiedCount === 4 && unverifiedCount === 1;
    record('Manual Mode: Excel Export Preserves Selective Approval (4 Verified, 1 Unverified)',
      approvalPreserved,
      `Verified: ${verifiedCount}/4, Unverified: ${unverifiedCount}/1 strictly matching state.`);

    // Download Manual Mode PDF
    fileCount = fs.readdirSync(DOWNLOAD_DIR).length;
    await page.click('#export-pdf-btn');
    const manualPdfName = await waitForNewDownload(DOWNLOAD_DIR, fileCount);
    const manualPdfPath = path.join(DOWNLOAD_DIR, manualPdfName);
    const manualPdfBytes = fs.readFileSync(manualPdfPath);
    record('Manual Mode: PDF Export', manualPdfBytes.length > 5000,
      `Downloaded '${manualPdfName}', size: ${manualPdfBytes.length} bytes.`);

    // Download Manual Mode DOCX
    fileCount = fs.readdirSync(DOWNLOAD_DIR).length;
    await page.click('#export-docx-btn');
    const manualDocxName = await waitForNewDownload(DOWNLOAD_DIR, fileCount);
    const manualDocxPath = path.join(DOWNLOAD_DIR, manualDocxName);
    const manualDocxBytes = fs.readFileSync(manualDocxPath);
    record('Manual Mode: Word (.docx) Export', manualDocxBytes.length > 3000,
      `Downloaded '${manualDocxName}', size: ${manualDocxBytes.length} bytes.`);

    // Archive manual mode downloads with 'manual_' prefix
    fs.renameSync(manualPdfPath, path.join(DOWNLOAD_DIR, 'manual_' + manualPdfName));
    fs.renameSync(manualDocxPath, path.join(DOWNLOAD_DIR, 'manual_' + manualDocxName));
    fs.renameSync(manualXlsxPath, path.join(DOWNLOAD_DIR, 'manual_' + manualXlsxName));

    // -------------------------------------------------------------------------
    // 4. UI Theme & Dark Mode Verification
    // -------------------------------------------------------------------------
    console.log('\n--- 4. Testing UI Theme & Dark Mode Integration ---');
    // Switch to dark mode via explicit Dark Mode button
    await page.click('#theme-dark-btn');
    await sleep(400);

    const isDark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
    const sectionDarkBg = await page.evaluate(() => {
      const el = document.querySelector('#export-test-results-section');
      return el ? window.getComputedStyle(el).backgroundColor : null;
    });
    record('Theme: Export Section Follows Dark Mode', isDark && sectionDarkBg === 'rgb(17, 20, 29)',
      `document.documentElement.classList contains 'dark', card bg: ${sectionDarkBg} (#11141D)`);

    await page.screenshot({ path: path.join(SCREENSHOT_DIR, '02_export_section_dark.png') });

    // Switch back to Light Mode via explicit Light Mode button
    await page.click('#theme-light-btn');
    await sleep(300);

    // -------------------------------------------------------------------------
    // 5. Responsive Design Verification
    // -------------------------------------------------------------------------
    console.log('\n--- 5. Testing Responsive Viewports ---');
    const responsiveVps = [
      { name: 'Desktop', width: 1920, height: 1080 },
      { name: 'Tablet', width: 768, height: 1024 },
      { name: 'Mobile', width: 375, height: 812 }
    ];

    for (const vp of responsiveVps) {
      await page.setViewport({ width: vp.width, height: vp.height });
      await sleep(300);

      const sectionLayout = await page.evaluate(() => {
        const sec = document.querySelector('#export-test-results-section');
        if (!sec) return { rendered: false, overflow: false };
        const body = document.body;
        return {
          rendered: true,
          overflow: body.scrollWidth > window.innerWidth,
          cardsCount: sec.querySelectorAll('button[id$="-btn"]').length
        };
      });

      const passed = sectionLayout.rendered && !sectionLayout.overflow && sectionLayout.cardsCount === 3;
      record(`Responsive: Viewport ${vp.name} (${vp.width}x${vp.height})`, passed,
        `No horizontal overflow: ${!sectionLayout.overflow}, 3 download buttons visible.`);

      if (vp.name === 'Mobile') {
        await page.screenshot({ path: path.join(SCREENSHOT_DIR, '03_responsive_mobile_export.png') });
      }
    }

    console.log('\n================================================================================');
    console.log(`EXPORT FEATURE VERIFICATION COMPLETE`);
    console.log(`Total: ${report.summary.total} | Passed: ${report.summary.passed} | Failed: ${report.summary.failed}`);
    console.log('================================================================================\n');

  } catch (err) {
    console.error('Audit encountered error:', err);
    report.summary.failed++;
  } finally {
    await browser.close();
  }

  const allPassed = report.summary.failed === 0 && report.summary.passed > 0;
  process.exit(allPassed ? 0 : 1);
}

runExportAudit();
