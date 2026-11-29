/**
 * NILA TESTLAB AI — MASTER DOCUMENT EXPORT SERVICE
 * Generates publication-ready PDF (.pdf), editable Microsoft Word (.docx),
 * and formatted Microsoft Excel (.xlsx) reports entirely in-browser.
 *
 * Supported languages ONLY: Python, JavaScript, TypeScript, C, C++, Java.
 */

import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as docx from 'docx';
import ExcelJS from 'exceljs';
import {
  loadBrandingAssets,
  attachPdfWatermarkHook,
  applyPdfHeaderAndFooterAllPages,
  createDocxBrandedHeader,
  createDocxBrandedFooter,
  applyExcelBranding,
  DocumentBrandingService,
  REPORT_TYPES
} from './documentBranding';

export { REPORT_TYPES, DocumentBrandingService };

export const SUPPORTED_EXPORT_LANGUAGES = {
  python: { id: 'python', label: 'Python', fileLabel: 'Python' },
  javascript: { id: 'javascript', label: 'JavaScript', fileLabel: 'JavaScript' },
  typescript: { id: 'typescript', label: 'TypeScript', fileLabel: 'TypeScript' },
  c: { id: 'c', label: 'C', fileLabel: 'C' },
  cpp: { id: 'cpp', label: 'C++', fileLabel: 'Cpp' },
  java: { id: 'java', label: 'Java', fileLabel: 'Java' }
};

/**
 * Formats any Date (or ISO/epoch value) strictly in IST (Asia/Kolkata, UTC+05:30).
 * Returns DD-MM-YYYY, HH:MM:SS AM/PM, IST (UTC+05:30), and an Excel serial number.
 */
export function formatISTTimestamp(inputDate = new Date()) {
  const dateObj = inputDate instanceof Date ? inputDate : new Date(inputDate);
  if (Number.isNaN(dateObj.getTime())) {
    return null;
  }

  // Shift UTC time by +05:30 (330 minutes) so UTC getters yield exact IST wall-clock components
  const istOffsetMs = 330 * 60 * 1000;
  const ist = new Date(dateObj.getTime() + istOffsetMs);

  const dd = String(ist.getUTCDate()).padStart(2, '0');
  const mm = String(ist.getUTCMonth() + 1).padStart(2, '0');
  const yyyy = ist.getUTCFullYear();

  const hours24 = ist.getUTCHours();
  const minutes = String(ist.getUTCMinutes()).padStart(2, '0');
  const seconds = String(ist.getUTCSeconds()).padStart(2, '0');
  const ampm = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = String(hours24 % 12 === 0 ? 12 : hours24 % 12).padStart(2, '0');

  const dateStr = `${dd}-${mm}-${yyyy}`;
  const timeStr = `${hours12}:${minutes}:${seconds} ${ampm}`;
  const timeZone = 'IST (UTC+05:30)';
  const timeZoneFull = 'IST (Asia/Kolkata, UTC+05:30)';

  // Excel serial date representing the exact IST wall-clock date & time
  const excelSerial = ist.getTime() / 86400000 + 25569;
  const excelDateOnlySerial = Math.floor(excelSerial);
  const excelTimeOnlySerial = excelSerial - excelDateOnlySerial;

  return {
    dateStr,
    timeStr,
    timeZone,
    timeZoneFull,
    full: `${dateStr} ${timeStr} ${timeZone}`,
    excelSerial,
    excelDateOnlySerial,
    excelTimeOnlySerial
  };
}

/**
 * Validates and resolves a supported programming language (no SQL).
 */
export function resolveSupportedLanguage(lang) {
  const key = String(lang || '').toLowerCase().trim();
  const normalized = key === 'c++' ? 'cpp' : key === 'py' || key === 'python3' ? 'python' : key === 'js' ? 'javascript' : key === 'ts' ? 'typescript' : key;
  const entry = SUPPORTED_EXPORT_LANGUAGES[normalized];
  if (!entry) {
    throw new Error(`Unsupported export language "${lang}". Supported languages: Python, JavaScript, TypeScript, C, C++, Java.`);
  }
  return entry;
}

/**
 * Generates a clean, descriptive filename containing exercise title, language, and IST date.
 * Example: NilaTestLab_CharacterFrequency_C_25-11-2026.pdf
 */
export function getExportFilename(extension, { title = '', language = 'python', dateStr = '' } = {}) {
  const istNow = dateStr || formatISTTimestamp(new Date()).dateStr;
  const langInfo = SUPPORTED_EXPORT_LANGUAGES[String(language || 'python').toLowerCase().trim()] || { fileLabel: 'Python' };
  const rawTitle = String(title || 'ProgrammingExercise').trim();
  const pascalTitle = rawTitle
    .replace(/[^a-zA-Z0-9\s_-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join('')
    .slice(0, 42) || 'ProgrammingExercise';

  return `NilaTestLab_${pascalTitle}_${langInfo.fileLabel}_${istNow}.${extension}`;
}

/**
 * Generates a unique traceable Report ID.
 */
export function generateReportId() {
  const timestamp = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `NILA-RPT-${timestamp}-${rand}`;
}

/**
 * Triggers browser download for a Blob and revokes temporary ObjectURL safely.
 */
import { isNativeAndroid, saveAndShareBlobNative } from './nativeAndroidService';

function downloadBlob(blob, filename) {
  if (isNativeAndroid()) {
    return saveAndShareBlobNative(blob, filename);
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    if (a.parentNode) document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 250);
  return Promise.resolve();
}

/**
 * Normalizes and builds an immutable snapshot of all saved session data for export.
 * Never regenerates test cases, modifies inputs, invents outputs, or fabricates dates.
 */
export function prepareExportContext(payload = {}) {
  const {
    reportType = 'Complete TestLab Report',
    questionId = '',
    exerciseVersion = 1,
    statement = '',
    title = '',
    selectedLanguage = 'python',
    inputFormat = '',
    outputFormat = '',
    constraints = '',
    testCases = [],
    analysis = null,
    referenceCode = '',
    referenceLanguage = '',
    approvedReferenceSolution = null,
    referenceResults = null,
    executionResults = null,
    studentExecutionResults = null,
    activeSolutionMode = 'student',
    createdAt = null,
    firstVerifiedAt = null,
    updatedAt = null,
    lastModifiedAt = null,
    lastExecutedAt = null,
    generatedAt = new Date()
  } = payload;

  if (!testCases || testCases.length === 0) {
    throw new Error('No test cases available to export.');
  }

  const langInfo = resolveSupportedLanguage(selectedLanguage);
  const reportId = generateReportId();
  const generatedIST = formatISTTimestamp(generatedAt);

  const createdIST = createdAt ? formatISTTimestamp(createdAt) : null;
  const firstVerifiedIST = firstVerifiedAt ? formatISTTimestamp(firstVerifiedAt) : createdIST;
  const updatedIST = updatedAt ? formatISTTimestamp(updatedAt) : null;
  const lastModifiedIST = lastModifiedAt ? formatISTTimestamp(lastModifiedAt) : null;
  const lastExecutedIST = lastExecutedAt ? formatISTTimestamp(lastExecutedAt) : null;

  const createdDisplay = createdIST ? createdIST.full : 'Not Available';
  const firstVerifiedDisplay = firstVerifiedIST ? firstVerifiedIST.full : 'Not Available';
  const lastModifiedDisplay = lastModifiedIST
    ? lastModifiedIST.full
    : (createdIST ? 'Not Modified' : 'Not Available');
  const lastExecutedDisplay = lastExecutedIST ? lastExecutedIST.full : 'Not Available';
  const updatedDisplay = updatedIST ? updatedIST.full : createdDisplay;
  const resolvedQuestionId = String(questionId || 'Not Saved').trim();

  const problemTitle = String(title || analysis?.problem_title || 'Programming Exercise').trim();
  const problemStatement = String(statement || '').trim() || 'Not Available';
  const resolvedInputFormat = String(inputFormat || analysis?.input_format || '').trim() || 'Not Available';
  const resolvedOutputFormat = String(outputFormat || analysis?.output_format || '').trim() || 'Not Available';
  const rawConstraintsSource = constraints || analysis?.constraints || '';
  const resolvedConstraints = (Array.isArray(rawConstraintsSource)
    ? rawConstraintsSource
        .map((c) => (typeof c === 'string' ? c : [c?.text, c?.note].filter(Boolean).join(' — ')))
        .filter(Boolean)
        .join('; ')
    : String(rawConstraintsSource || '')
  ).trim() || 'Not Available';

  // Exact reference code: ONLY from approved reference solution or explicit referenceCode (never student code)
  const approvedCode = approvedReferenceSolution?.code && String(approvedReferenceSolution.code).trim()
    ? String(approvedReferenceSolution.code)
    : '';
  const modalRefCode = referenceCode && String(referenceCode).trim() ? String(referenceCode) : '';
  const exactReferenceCode = approvedCode || modalRefCode || '';
  const hasReferenceCode = exactReferenceCode.length > 0;
  const inferReferenceLanguage = () => {
    const trimmed = exactReferenceCode.trim();
    const rawCandidate = approvedReferenceSolution?.language || referenceLanguage || langInfo.id;
    if (trimmed && (!approvedReferenceSolution?.language || String(rawCandidate).toLowerCase() === 'python')) {
      if (/\bpublic\s+class\b|\bSystem\.out\.|import\s+java\./.test(trimmed)) return 'java';
      if (/#include\s*<iostream>|std::(cout|cin|string|vector)/.test(trimmed)) return 'cpp';
      if (/#include\s*<stdio\.h>|\bprintf\s*\(/.test(trimmed)) return 'c';
    }
    if (
      !approvedReferenceSolution?.language &&
      String(referenceLanguage || '').toLowerCase() === 'python' &&
      langInfo.id !== 'python' &&
      !/\bdef\s+\w+\s*\(|\bprint\s*\(/.test(trimmed)
    ) {
      return langInfo.id;
    }
    return rawCandidate;
  };
  const refLangResolved = inferReferenceLanguage();
  let refLangLabel = langInfo.label;
  try {
    refLangLabel = resolveSupportedLanguage(refLangResolved).label;
  } catch (_) {
    refLangLabel = String(refLangResolved || langInfo.label);
  }

  // Index referenceResults and studentResults by test case ID
  const refCaseMap = new Map();
  if (referenceResults?.results && Array.isArray(referenceResults.results)) {
    referenceResults.results.forEach((r) => {
      if (r && r.id !== undefined) refCaseMap.set(String(r.id), r);
    });
  }

  const resolvedStudentExec = studentExecutionResults || (activeSolutionMode === 'student' ? executionResults : null);
  const studentCaseMap = new Map();
  if (resolvedStudentExec?.results && Array.isArray(resolvedStudentExec.results)) {
    resolvedStudentExec.results.forEach((r) => {
      if (r && r.id !== undefined) studentCaseMap.set(String(r.id), r);
    });
  }

  let approvedCount = 0;
  let rejectedCount = 0;
  let invalidCount = 0;
  let unverifiedCount = 0;
  let refPassedCount = 0;
  let refFailedCount = 0;
  let studentPassedCount = 0;
  let studentFailedCount = 0;
  const categories = {};

  const normalizedCases = testCases.map((tc, idx) => {
    const id = String(tc.id || `TC-${String(idx + 1).padStart(2, '0')}`);
    const category = String(tc.category || 'Basic');
    const description = String(tc.explanation || tc.description || 'Not Available');
    const input = tc.input !== undefined && tc.input !== null ? String(tc.input) : '';
    const rawExpected = tc.expected_output !== undefined && tc.expected_output !== null
      ? String(tc.expected_output)
      : (tc.expected !== undefined && tc.expected !== null ? String(tc.expected) : 'UNVERIFIED');

    const refRes = refCaseMap.get(id);
    const stuRes = studentCaseMap.get(id);

    const isInvalid = tc.validation_status === 'INVALID_INPUT' || tc.status === 'INVALID';
    const isRejected = tc.verification_status === 'REJECTED' || tc.status === 'REJECTED';
    const isVerified = !isInvalid && !isRejected && tc.is_valid === true && !rawExpected.includes('UNVERIFIED');

    let verificationStatus = 'UNVERIFIED';
    if (isInvalid) {
      verificationStatus = 'INVALID';
      invalidCount++;
    } else if (isRejected) {
      verificationStatus = 'REJECTED';
      rejectedCount++;
    } else if (isVerified) {
      verificationStatus = 'VERIFIED';
      approvedCount++;
    } else {
      unverifiedCount++;
    }

    const capturedOutput = tc.captured_output !== undefined && tc.captured_output !== null
      ? String(tc.captured_output)
      : (refRes?.actual_output !== undefined && refRes?.actual_output !== null
        ? String(refRes.actual_output)
        : (isVerified ? rawExpected : 'Not Available'));

    const executionStatus = String(
      refRes?.status || tc.execution_status || tc.status || (isVerified ? 'SUCCESS' : 'NOT_EXECUTED')
    );

    if (executionStatus === 'SUCCESS' || executionStatus === 'PASSED' || executionStatus === 'PASS') {
      refPassedCount++;
    } else if (executionStatus !== 'NOT_EXECUTED' && executionStatus !== 'UNVERIFIED') {
      refFailedCount++;
    }

    let studentStatus = 'Not Run';
    let studentActualOutput = 'Not Available';
    let studentVerdict = 'Not Available';
    if (stuRes) {
      studentStatus = String(stuRes.status || 'EXECUTED');
      studentActualOutput = stuRes.actual_output !== undefined && stuRes.actual_output !== null
        ? String(stuRes.actual_output)
        : (stuRes.error_message ? String(stuRes.error_message) : '');
      const stuPassed = studentStatus === 'PASSED' || studentStatus === 'PASS';
      studentVerdict = stuPassed ? 'PASSED' : studentStatus;
      if (stuPassed) studentPassedCount++;
      else studentFailedCount++;
    }

    if (!categories[category]) {
      categories[category] = { total: 0, verified: 0, unverified: 0, invalid: 0 };
    }
    categories[category].total++;
    if (isVerified) categories[category].verified++;
    else if (isInvalid) categories[category].invalid++;
    else categories[category].unverified++;

    return {
      id,
      category,
      description,
      input,
      expectedOutput: rawExpected,
      capturedOutput,
      executionStatus,
      verificationStatus,
      studentStatus,
      studentActualOutput,
      studentVerdict
    };
  });

  const hasStudentResults = Boolean(resolvedStudentExec && Array.isArray(resolvedStudentExec.results) && resolvedStudentExec.results.length > 0);
  const totalCount = normalizedCases.length;

  let overallStatus = 'UNVERIFIED';
  if (hasStudentResults) {
    if (studentFailedCount === 0 && studentPassedCount > 0 && approvedCount === totalCount) {
      overallStatus = 'VERIFIED & ALL STUDENT TESTS PASSED';
    } else if (studentFailedCount > 0) {
      overallStatus = `STUDENT EVALUATION: ${studentPassedCount}/${resolvedStudentExec.results.length} PASSED`;
    }
  } else if (approvedCount === totalCount && totalCount > 0) {
    overallStatus = 'ALL TEST CASES VERIFIED';
  } else if (approvedCount > 0) {
    overallStatus = `PARTIALLY VERIFIED (${approvedCount}/${totalCount})`;
  }

  const verificationSummary = {
    total: totalCount,
    approved: approvedCount,
    rejected: rejectedCount,
    invalid: invalidCount,
    unverified: unverifiedCount,
    passed: hasStudentResults ? studentPassedCount : (refPassedCount > 0 ? refPassedCount : 0),
    failed: hasStudentResults ? studentFailedCount : refFailedCount,
    hasStudentResults,
    studentTotal: hasStudentResults ? resolvedStudentExec.results.length : 0,
    studentCorrect: hasStudentResults ? studentPassedCount : null,
    studentIncorrect: hasStudentResults ? studentFailedCount : null,
    overallStatus
  };

  return {
    reportId,
    reportType: REPORT_TYPES.includes(reportType) ? reportType : 'Complete TestLab Report',
    questionId: resolvedQuestionId,
    exerciseVersion: Number(exerciseVersion) || 1,
    generatedIST,
    createdDisplay,
    firstVerifiedDisplay,
    lastModifiedDisplay,
    lastExecutedDisplay,
    updatedDisplay,
    problemTitle,
    problemStatement,
    inputFormat: resolvedInputFormat,
    outputFormat: resolvedOutputFormat,
    constraints: resolvedConstraints,
    langInfo,
    refLangLabel,
    hasReferenceCode,
    exactReferenceCode,
    testCases: normalizedCases,
    categories,
    verificationSummary
  };
}

/**
 * Helper used by ExportTestResults UI for consistent preview.
 */
export function computeExportSummary(testCases = []) {
  let verified = 0;
  let unverified = 0;
  const categories = {};
  testCases.forEach((tc) => {
    const isVer = tc.is_valid === true && !String(tc.expected_output || tc.expected || '').includes('UNVERIFIED');
    if (isVer) verified++;
    else unverified++;
    const cat = tc.category || 'Basic';
    if (!categories[cat]) categories[cat] = { total: 0, verified: 0, unverified: 0 };
    categories[cat].total++;
    if (isVer) categories[cat].verified++;
    else categories[cat].unverified++;
  });
  return { total: testCases.length, verified, unverified, categories };
}

/**
 * -----------------------------------------------------------------------------
 * 1. PROFESSIONAL A4 PDF REPORT GENERATOR (jsPDF + jsPDF-AutoTable)
 * -----------------------------------------------------------------------------
 */
export async function exportTestCasesToPDF(payload) {
  const ctx = prepareExportContext(payload);
  const branding = await loadBrandingAssets();
  const {
    reportId,
    reportType,
    questionId,
    exerciseVersion,
    generatedIST,
    createdDisplay,
    firstVerifiedDisplay,
    lastModifiedDisplay,
    lastExecutedDisplay,
    updatedDisplay,
    problemTitle,
    problemStatement,
    inputFormat,
    outputFormat,
    constraints,
    langInfo,
    refLangLabel,
    hasReferenceCode,
    exactReferenceCode,
    testCases,
    verificationSummary
  } = ctx;

  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();   // 595.28 pt
  const pageHeight = doc.internal.pageSize.getHeight(); // 841.89 pt
  const margin = 40;
  const contentWidth = pageWidth - 2 * margin;
  const topSafeY = 92;
  const bottomSafeY = pageHeight - 48;

  // Install automatic centered 5.5% opacity IMAGE 2 watermark BEFORE content on every page
  attachPdfWatermarkHook(doc, branding);

  const ensureSpace = (currentY, neededHeight) => {
    if (currentY + neededHeight > bottomSafeY) {
      doc.addPage();
      return topSafeY;
    }
    return currentY;
  };

  const drawSectionHeading = (currentY, titleText) => {
    const y = ensureSpace(currentY, 34);
    doc.setFillColor(237, 244, 255);
    doc.roundedRect(margin, y, contentWidth, 24, 3, 3, 'F');
    doc.setFillColor(0, 74, 198);
    doc.rect(margin, y, 4, 24, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(0, 74, 198);
    doc.text(titleText, margin + 12, y + 16);
    return y + 34;
  };

  // =========================================================================
  // SECTION 1 — COVER PAGE (Dedicated Page 1, below branded top-left header)
  // =========================================================================
  let coverBannerY = 92;
  doc.setFillColor(15, 23, 42); // Deep Slate Executive Title Block
  doc.roundedRect(margin, coverBannerY, contentWidth, 108, 6, 6, 'F');
  doc.setFillColor(0, 74, 198);
  doc.rect(margin, coverBannerY + 104, contentWidth, 4, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(147, 197, 253);
  doc.text('NILA TESTLAB • DETERMINISTIC VERIFICATION ENGINE', margin + 18, coverBannerY + 26);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(255, 255, 255);
  doc.text(reportType, margin + 18, coverBannerY + 54);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(203, 213, 225);
  const coverSubtitleLines = doc.splitTextToSize(`Exercise: ${problemTitle}`, contentWidth - 36);
  doc.text(coverSubtitleLines[0] || '', margin + 18, coverBannerY + 76);

  doc.setFontSize(9);
  doc.setTextColor(148, 163, 184);
  doc.text(`Report ID: ${reportId}   |   Language: ${langInfo.label}`, margin + 18, coverBannerY + 95);

  // Cover Page Metadata Card
  let coverY = 220;
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(margin, coverY, contentWidth, 184, 6, 6, 'D');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(0, 74, 198);
  doc.text('REPORT GENERATION & EXERCISE METADATA', margin + 16, coverY + 24);
  doc.setDrawColor(226, 232, 240);
  doc.line(margin + 16, coverY + 32, pageWidth - margin - 16, coverY + 32);

  const coverMetaRows = [
    ['Exercise Title', problemTitle],
    ['Programming Language', langInfo.label],
    ['Report ID', reportId],
    ['Report Generated Date', generatedIST.dateStr],
    ['Report Generated Time', generatedIST.timeStr],
    ['Time Zone', generatedIST.timeZoneFull],
    ['Total Test Cases', String(verificationSummary.total)],
    ['Verification Summary', verificationSummary.overallStatus]
  ];

  let metaY = coverY + 52;
  coverMetaRows.forEach(([label, value]) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(71, 85, 105);
    doc.text(`${label}:`, margin + 16, metaY);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(15, 23, 42);
    const valLines = doc.splitTextToSize(String(value), contentWidth - 185);
    doc.text(valLines[0] || '', margin + 170, metaY);
    metaY += 15;
  });

  // Cover Page KPI Summary Boxes
  coverY = 426;
  const kpis = [
    { label: 'TOTAL CASES', val: String(verificationSummary.total), bg: [241, 245, 249], fg: [15, 23, 42] },
    { label: 'APPROVED / VERIFIED', val: String(verificationSummary.approved), bg: [236, 253, 245], fg: [5, 150, 105] },
    { label: 'PASSED', val: verificationSummary.hasStudentResults ? String(verificationSummary.passed) : String(verificationSummary.approved), bg: [239, 246, 255], fg: [0, 74, 198] },
    { label: 'FAILED / INVALID', val: String(verificationSummary.failed + verificationSummary.invalid), bg: [254, 242, 242], fg: [220, 38, 38] }
  ];
  const kpiGap = 10;
  const kpiW = (contentWidth - kpiGap * 3) / 4;
  kpis.forEach((k, i) => {
    const x = margin + i * (kpiW + kpiGap);
    doc.setFillColor(...k.bg);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(x, coverY, kpiW, 64, 5, 5, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(k.label, x + kpiW / 2, coverY + 22, { align: 'center' });
    doc.setFontSize(18);
    doc.setTextColor(...k.fg);
    doc.text(k.val, x + kpiW / 2, coverY + 48, { align: 'center' });
  });

  // Cover Page Integrity Notice
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(margin, 515, contentWidth, 72, 5, 5, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(15, 23, 42);
  doc.text('DATA INTEGRITY & AUDIT GUARANTEE', margin + 14, 535);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);
  const noticeLines = doc.splitTextToSize(
    'This report is deterministically generated from the exact saved session data in Nila TestLab AI. All test inputs, reference source code, expected outputs, and execution results are preserved verbatim without modification or truncation.',
    contentWidth - 28
  );
  doc.text(noticeLines, margin + 14, 551);

  // =========================================================================
  // SECTION 2 — EXERCISE DETAILS (Starts on Page 2)
  // =========================================================================
  doc.addPage();
  let y = topSafeY;
  y = drawSectionHeading(y, '2. Exercise Details');

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin, top: topSafeY, bottom: 48 },
    theme: 'grid',
    styles: { fontSize: 8.5, cellPadding: 6, textColor: [30, 41, 59], overflow: 'linebreak' },
    columnStyles: {
      0: { cellWidth: 145, fontStyle: 'bold', fillColor: [248, 250, 252], textColor: [51, 65, 85] },
      1: { cellWidth: contentWidth - 145 }
    },
    body: [
      ['Exercise Title', problemTitle],
      ['Question ID', `${questionId} (v${exerciseVersion})`],
      ['Programming Language', langInfo.label],
      ['Exercise Creation Date', createdDisplay],
      ['First Verified Date', firstVerifiedDisplay],
      ['Last Modified Date', lastModifiedDisplay],
      ['Last Executed Date', lastExecutedDisplay],
      ['Input Format', inputFormat],
      ['Output Format', outputFormat],
      ['Constraints', constraints]
    ]
  });

  y = doc.lastAutoTable.finalY + 14;
  y = ensureSpace(y, 40);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  doc.text('Problem Statement:', margin, y);
  y += 10;

  // Render statement line-by-line inside styled paragraphs (supports multi-page statements)
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(15, 23, 42);
  const stmtLines = doc.splitTextToSize(problemStatement, contentWidth - 16);
  const lineH = 12.5;
  for (let i = 0; i < stmtLines.length; i++) {
    if (y + lineH > bottomSafeY) {
      doc.addPage();
      y = topSafeY;
    }
    doc.setFillColor(248, 250, 252);
    doc.rect(margin, y - 9, contentWidth, lineH, 'F');
    doc.text(stmtLines[i], margin + 8, y);
    y += lineH;
  }
  y += 16;

  // =========================================================================
  // SECTION 3 — REFERENCE SOLUTION CODE (Complete, Monospace, Multi-Page)
  // =========================================================================
  y = drawSectionHeading(y, `3. Reference Solution Code (${refLangLabel})`);

  if (!hasReferenceCode) {
    y = ensureSpace(y, 34);
    doc.setFillColor(254, 243, 199);
    doc.setDrawColor(217, 119, 6);
    doc.roundedRect(margin, y, contentWidth, 30, 4, 4, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(146, 64, 14);
    doc.text('Reference Code Not Available', margin + 12, y + 19);
    y += 42;
  } else {
    const codeLines = exactReferenceCode.replace(/\r\n/g, '\n').split('\n');
    const codeLineH = 11.5;
    const gutterW = 34;
    const codeTextW = contentWidth - gutterW - 14;

    doc.setFont('courier', 'normal');
    doc.setFontSize(8);

    codeLines.forEach((rawLine, idx) => {
      // Preserve leading indentation by avoiding trim; wrap only if line exceeds codeTextW
      const safeLine = rawLine.replace(/\t/g, '    ');
      const wrapped = doc.splitTextToSize(safeLine.length > 0 ? safeLine : ' ', codeTextW);
      wrapped.forEach((wLine, wIdx) => {
        if (y + codeLineH > bottomSafeY) {
          doc.addPage();
          y = topSafeY;
          doc.setFont('courier', 'normal');
          doc.setFontSize(8);
        }
        // Left accent stripe + line number gutter (transparent body so watermark remains visible behind code)
        doc.setFillColor(30, 58, 138);
        doc.rect(margin, y - 8.5, 2.5, codeLineH, 'F');
        doc.setDrawColor(226, 232, 240);
        doc.line(margin + gutterW, y - 8.5, margin + gutterW, y - 8.5 + codeLineH);

        if (wIdx === 0) {
          doc.setTextColor(100, 116, 139);
          doc.text(String(idx + 1), margin + gutterW - 6, y, { align: 'right' });
        }
        doc.setTextColor(15, 23, 42);
        doc.text(wLine, margin + gutterW + 8, y);
        y += codeLineH;
      });
    });
    y += 16;
  }

  // =========================================================================
  // SECTION 4 — DETAILED TEST CASES
  // =========================================================================
  y = drawSectionHeading(y, `4. Detailed Test Cases (${testCases.length} Saved Vectors)`);

  const tcRows = testCases.map((tc) => [
    tc.id,
    tc.category,
    tc.description,
    tc.input === '' ? '(empty)' : tc.input,
    tc.expectedOutput,
    tc.capturedOutput,
    tc.executionStatus,
    tc.verificationStatus
  ]);

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin, top: topSafeY, bottom: 48 },
    head: [['ID', 'Category', 'Description', 'Input Data', 'Expected Output', 'Captured Output', 'Exec Status', 'Verification']],
    body: tcRows,
    showHead: 'everyPage',
    rowPageBreak: 'avoid',
    theme: 'grid',
    headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255], fontStyle: 'bold', fontSize: 7.5, cellPadding: 4 },
    bodyStyles: { fontSize: 7.2, textColor: [30, 41, 59], cellPadding: 4, overflow: 'linebreak', valign: 'top' },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    columnStyles: {
      0: { cellWidth: 38, fontStyle: 'bold' },
      1: { cellWidth: 46 },
      2: { cellWidth: 78 },
      3: { cellWidth: 85, font: 'courier' },
      4: { cellWidth: 85, font: 'courier' },
      5: { cellWidth: 85, font: 'courier' },
      6: { cellWidth: 49, halign: 'center' },
      7: { cellWidth: 49, fontStyle: 'bold', halign: 'center' }
    },
    didParseCell: (data) => {
      if (data.section === 'body' && data.column.index === 7) {
        if (data.cell.raw === 'VERIFIED') {
          data.cell.styles.textColor = [5, 150, 105];
          data.cell.styles.fillColor = [236, 253, 245];
        } else if (data.cell.raw === 'INVALID' || data.cell.raw === 'REJECTED') {
          data.cell.styles.textColor = [220, 38, 38];
          data.cell.styles.fillColor = [254, 242, 242];
        } else {
          data.cell.styles.textColor = [217, 119, 6];
          data.cell.styles.fillColor = [254, 243, 199];
        }
      }
    }
  });

  y = doc.lastAutoTable.finalY + 18;

  // =========================================================================
  // SECTION 5 — VERIFICATION RESULTS
  // =========================================================================
  y = drawSectionHeading(y, '5. Verification Results');

  const verMetrics = [
    ['Total Test Cases', String(verificationSummary.total)],
    ['Passed Test Cases', verificationSummary.hasStudentResults ? String(verificationSummary.passed) : 'Not Available (Student Run Not Executed)'],
    ['Failed Test Cases', verificationSummary.hasStudentResults ? String(verificationSummary.failed) : 'Not Available (Student Run Not Executed)'],
    ['Invalid Test Cases', String(verificationSummary.invalid)],
    ['Approved Test Cases', String(verificationSummary.approved)],
    ['Rejected Test Cases', String(verificationSummary.rejected)],
    ['Correct Student Program Results', verificationSummary.hasStudentResults ? `${verificationSummary.studentCorrect} / ${verificationSummary.studentTotal}` : 'Not Available'],
    ['Incorrect Student Program Results', verificationSummary.hasStudentResults ? `${verificationSummary.studentIncorrect} / ${verificationSummary.studentTotal}` : 'Not Available']
  ];

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin, top: topSafeY, bottom: 48 },
    theme: 'grid',
    styles: { fontSize: 8.5, cellPadding: 6, textColor: [30, 41, 59] },
    head: [['Verification Metric', 'Recorded Session Value']],
    headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255], fontStyle: 'bold' },
    columnStyles: { 0: { cellWidth: 210, fontStyle: 'bold', fillColor: [248, 250, 252] } },
    body: verMetrics
  });

  y = doc.lastAutoTable.finalY + 14;

  if (verificationSummary.hasStudentResults) {
    const stuRows = testCases.map((tc) => [
      tc.id,
      tc.executionStatus,
      tc.studentStatus,
      tc.expectedOutput,
      tc.studentActualOutput,
      tc.studentVerdict
    ]);
    autoTable(doc, {
      startY: y,
      margin: { left: margin, right: margin, top: topSafeY, bottom: 48 },
      showHead: 'everyPage',
      rowPageBreak: 'auto',
      theme: 'grid',
      head: [['Test ID', 'Reference Status', 'Student Status', 'Expected Output', 'Actual Output', 'Verdict']],
      headStyles: { fillColor: [30, 41, 59], textColor: [255, 255, 255], fontSize: 7.5, cellPadding: 4 },
      bodyStyles: { fontSize: 7.5, cellPadding: 4, overflow: 'linebreak' },
      columnStyles: {
        0: { cellWidth: 45, fontStyle: 'bold' },
        1: { cellWidth: 75 },
        2: { cellWidth: 75 },
        3: { cellWidth: 130, font: 'courier' },
        4: { cellWidth: 130, font: 'courier' },
        5: { cellWidth: 60, fontStyle: 'bold', halign: 'center' }
      },
      body: stuRows
    });
    y = doc.lastAutoTable.finalY + 18;
  }

  // =========================================================================
  // SECTION 6 — FINAL SUMMARY
  // =========================================================================
  y = drawSectionHeading(y, '6. Final Summary');
  const totalPages = doc.internal.getNumberOfPages();

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin, top: topSafeY, bottom: 48 },
    theme: 'grid',
    styles: { fontSize: 8.5, cellPadding: 6, textColor: [30, 41, 59] },
    columnStyles: { 0: { cellWidth: 165, fontStyle: 'bold', fillColor: [248, 250, 252] } },
    body: [
      ['Overall Verification Status', verificationSummary.overallStatus],
      ['Programming Language', langInfo.label],
      ['Exercise Title', problemTitle],
      ['Report ID', reportId],
      ['Generation Timestamp', generatedIST.full],
      ['Total Pages', String(totalPages)]
    ]
  });

  // =========================================================================
  // UNIVERSAL TOP-LEFT LOGO HEADER & FOOTER ACROSS ALL PAGES
  // =========================================================================
  applyPdfHeaderAndFooterAllPages(doc, branding, {
    reportTitle: reportType,
    problemTitle,
    reportId,
    generatedIST,
    margin
  });

  const filename = getExportFilename('pdf', { title: problemTitle, language: langInfo.id, dateStr: generatedIST.dateStr });
  const pdfBlob = doc.output('blob');
  await downloadBlob(pdfBlob, filename);
  return { success: true, reportId, format: 'pdf', filename, generatedAt: generatedIST.full };
}

/**
 * -----------------------------------------------------------------------------
 * 2. PROFESSIONAL EDITABLE WORD (.DOCX) REPORT GENERATOR
 * -----------------------------------------------------------------------------
 */
export async function exportTestCasesToWord(payload) {
  const ctx = prepareExportContext(payload);
  const branding = await loadBrandingAssets();
  const {
    reportId,
    reportType,
    questionId,
    exerciseVersion,
    generatedIST,
    createdDisplay,
    firstVerifiedDisplay,
    lastModifiedDisplay,
    lastExecutedDisplay,
    updatedDisplay,
    problemTitle,
    problemStatement,
    inputFormat,
    outputFormat,
    constraints,
    langInfo,
    refLangLabel,
    hasReferenceCode,
    exactReferenceCode,
    testCases,
    verificationSummary
  } = ctx;

  // A4 dimensions in twips: 210mm x 297mm = 11906 x 16838; 720 twips margin -> 10466 usable width
  const A4_WIDTH_TWIPS = 11906;
  const A4_HEIGHT_TWIPS = 16838;
  const MARGIN_TWIPS = 720;

  const thinBorder = { style: docx.BorderStyle.SINGLE, size: 4, color: 'CBD5E1' };
  const allBorders = { top: thinBorder, bottom: thinBorder, left: thinBorder, right: thinBorder };

  const makeTextCell = (text, opts = {}) => {
    const lines = String(text ?? '').replace(/\r\n/g, '\n').split('\n');
    return new docx.TableCell({
      width: opts.width ? { size: opts.width, type: docx.WidthType.DXA } : undefined,
      shading: opts.shading ? { fill: opts.shading } : undefined,
      borders: allBorders,
      verticalAlign: opts.valign || docx.VerticalAlign.TOP,
      margins: { top: 80, bottom: 80, left: 100, right: 100 },
      children: lines.map((line) => new docx.Paragraph({
        alignment: opts.align || docx.AlignmentType.LEFT,
        spacing: { before: 0, after: 20 },
        children: [
          new docx.TextRun({
            text: line,
            bold: opts.bold || false,
            color: opts.color || '1E293B',
            size: opts.size || 17,
            font: opts.font || 'Calibri'
          })
        ]
      }))
    });
  };

  const makeSectionHeader = (text) => new docx.Paragraph({
    spacing: { before: 260, after: 120 },
    border: { bottom: { style: docx.BorderStyle.SINGLE, size: 12, color: '004AC6' } },
    children: [
      new docx.TextRun({ text, bold: true, size: 26, color: '004AC6', font: 'Calibri' })
    ]
  });

  // 1. Cover Page Children
  const coverChildren = [
    new docx.Paragraph({
      spacing: { before: 400, after: 100 },
      children: [new docx.TextRun({ text: 'NILA TESTLAB AI', bold: true, size: 36, color: '004AC6', font: 'Calibri' })]
    }),
    new docx.Paragraph({
      spacing: { after: 280 },
      children: [new docx.TextRun({ text: reportType, bold: true, size: 28, color: '0F172A', font: 'Calibri' })]
    }),
    new docx.Table({
      width: { size: 100, type: docx.WidthType.PERCENTAGE },
      rows: [
        ['Exercise Title', problemTitle],
        ['Programming Language', langInfo.label],
        ['Report ID', reportId],
        ['Report Generated Date', generatedIST.dateStr],
        ['Report Generated Time', generatedIST.timeStr],
        ['Time Zone', generatedIST.timeZoneFull],
        ['Total Test Cases', String(verificationSummary.total)],
        ['Verification Summary', verificationSummary.overallStatus]
      ].map(([k, v], i) => new docx.TableRow({
        children: [
          makeTextCell(k, { bold: true, shading: 'F1F5F9', color: '334155', width: 3200, size: 19 }),
          makeTextCell(v, { shading: i % 2 === 0 ? 'FFFFFF' : 'F8FAFC', color: '0F172A', width: 7266, size: 19 })
        ]
      }))
    }),
    new docx.Paragraph({
      spacing: { before: 300, after: 120 },
      children: [new docx.TextRun({
        text: 'This Word document preserves the exact saved session data, reference solution source code, test case inputs, expected outputs, captured outputs, and verification results.',
        size: 18, color: '475569', font: 'Calibri'
      })]
    }),
    new docx.Paragraph({ children: [new docx.PageBreak()] })
  ];

  // 2. Exercise Details
  const exerciseChildren = [
    makeSectionHeader('2. Exercise Details'),
    new docx.Table({
      width: { size: 100, type: docx.WidthType.PERCENTAGE },
      rows: [
        ['Exercise Title', problemTitle],
        ['Question ID', `${questionId} (v${exerciseVersion})`],
        ['Programming Language', langInfo.label],
        ['Exercise Creation Date', createdDisplay],
        ['First Verified Date', firstVerifiedDisplay],
        ['Last Modified Date', lastModifiedDisplay],
        ['Last Executed Date', lastExecutedDisplay],
        ['Input Format', inputFormat],
        ['Output Format', outputFormat],
        ['Constraints', constraints]
      ].map(([k, v]) => new docx.TableRow({
        children: [
          makeTextCell(k, { bold: true, shading: 'F8FAFC', width: 2800, size: 18 }),
          makeTextCell(v, { width: 7666, size: 18 })
        ]
      }))
    }),
    new docx.Paragraph({
      spacing: { before: 180, after: 80 },
      children: [new docx.TextRun({ text: 'Complete Problem Statement:', bold: true, size: 20, color: '334155' })]
    }),
    ...problemStatement.replace(/\r\n/g, '\n').split('\n').map((line) => new docx.Paragraph({
      spacing: { after: 60 },
      children: [new docx.TextRun({ text: line, size: 18, color: '0F172A', font: 'Calibri' })]
    }))
  ];

  // 3. Reference Solution Code (Preserves every line, indent, and space across pages)
  const refCodeParagraphs = hasReferenceCode
    ? exactReferenceCode.replace(/\r\n/g, '\n').split('\n').map((line, idx) => new docx.Paragraph({
        spacing: { before: 0, after: 20 },
        border: { left: { style: docx.BorderStyle.SINGLE, size: 12, color: '1E3A8A' } },
        indent: { left: 120 },
        children: [
          new docx.TextRun({ text: `${String(idx + 1).padStart(4, ' ')} | `, font: 'Consolas', size: 16, color: '64748B' }),
          new docx.TextRun({ text: line, font: 'Consolas', size: 16, color: '0F172A' })
        ]
      }))
    : [new docx.Paragraph({
        shading: { fill: 'FEF3C7' },
        children: [new docx.TextRun({ text: 'Reference Code Not Available', bold: true, size: 18, color: '92400E' })]
      })];

  const referenceChildren = [
    makeSectionHeader(`3. Reference Solution Code (${refLangLabel})`),
    ...refCodeParagraphs
  ];

  // 4. Detailed Test Cases Table (8 columns summing to 10466 twips)
  const tcColWidths = [750, 900, 1450, 1750, 1750, 1750, 1050, 1066];
  const tcHeaderRow = new docx.TableRow({
    tableHeader: true,
    children: ['ID', 'Category', 'Description', 'Input Data', 'Expected Output', 'Captured Output', 'Exec Status', 'Verification']
      .map((h, i) => makeTextCell(h, { bold: true, color: 'FFFFFF', shading: '0F172A', size: 16, width: tcColWidths[i], align: i >= 6 ? docx.AlignmentType.CENTER : docx.AlignmentType.LEFT }))
  });

  const tcDataRows = testCases.map((tc, idx) => {
    const rowBg = idx % 2 === 0 ? 'FFFFFF' : 'F8FAFC';
    const verColor = tc.verificationStatus === 'VERIFIED' ? '059669' : (tc.verificationStatus === 'INVALID' || tc.verificationStatus === 'REJECTED' ? 'DC2626' : 'D97706');
    const verBg = tc.verificationStatus === 'VERIFIED' ? 'ECFDF5' : (tc.verificationStatus === 'INVALID' || tc.verificationStatus === 'REJECTED' ? 'FEF2F2' : 'FEF3C7');
    return new docx.TableRow({
      children: [
        makeTextCell(tc.id, { bold: true, shading: rowBg, size: 15, width: tcColWidths[0] }),
        makeTextCell(tc.category, { shading: rowBg, size: 15, width: tcColWidths[1] }),
        makeTextCell(tc.description, { shading: rowBg, size: 15, width: tcColWidths[2] }),
        makeTextCell(tc.input === '' ? '(empty)' : tc.input, { shading: rowBg, font: 'Consolas', size: 15, width: tcColWidths[3] }),
        makeTextCell(tc.expectedOutput, { shading: rowBg, font: 'Consolas', size: 15, width: tcColWidths[4] }),
        makeTextCell(tc.capturedOutput, { shading: rowBg, font: 'Consolas', size: 15, width: tcColWidths[5] }),
        makeTextCell(tc.executionStatus, { shading: rowBg, size: 15, width: tcColWidths[6], align: docx.AlignmentType.CENTER }),
        makeTextCell(tc.verificationStatus, { bold: true, color: verColor, shading: verBg, size: 15, width: tcColWidths[7], align: docx.AlignmentType.CENTER })
      ]
    });
  });

  const testCasesChildren = [
    makeSectionHeader(`4. Detailed Test Cases (${testCases.length} Saved Vectors)`),
    new docx.Table({
      width: { size: 100, type: docx.WidthType.PERCENTAGE },
      layout: docx.TableLayoutType.FIXED,
      rows: [tcHeaderRow, ...tcDataRows]
    })
  ];

  // 5. Verification Results
  const verRows = [
    ['Total Test Cases', String(verificationSummary.total)],
    ['Passed Test Cases', verificationSummary.hasStudentResults ? String(verificationSummary.passed) : 'Not Available'],
    ['Failed Test Cases', verificationSummary.hasStudentResults ? String(verificationSummary.failed) : 'Not Available'],
    ['Invalid Test Cases', String(verificationSummary.invalid)],
    ['Approved Test Cases', String(verificationSummary.approved)],
    ['Rejected Test Cases', String(verificationSummary.rejected)],
    ['Correct Student Program Results', verificationSummary.hasStudentResults ? `${verificationSummary.studentCorrect} / ${verificationSummary.studentTotal}` : 'Not Available'],
    ['Incorrect Student Program Results', verificationSummary.hasStudentResults ? `${verificationSummary.studentIncorrect} / ${verificationSummary.studentTotal}` : 'Not Available']
  ].map(([k, v], i) => new docx.TableRow({
    children: [
      makeTextCell(k, { bold: true, shading: 'F8FAFC', width: 4200, size: 17 }),
      makeTextCell(v, { shading: i % 2 === 0 ? 'FFFFFF' : 'F8FAFC', width: 6266, size: 17 })
    ]
  }));

  const verificationChildren = [
    makeSectionHeader('5. Verification Results'),
    new docx.Table({
      width: { size: 100, type: docx.WidthType.PERCENTAGE },
      rows: [
        new docx.TableRow({
          tableHeader: true,
          children: [
            makeTextCell('Verification Metric', { bold: true, color: 'FFFFFF', shading: '0F172A', width: 4200, size: 17 }),
            makeTextCell('Recorded Session Value', { bold: true, color: 'FFFFFF', shading: '0F172A', width: 6266, size: 17 })
          ]
        }),
        ...verRows
      ]
    })
  ];

  // 6. Final Summary
  const finalSummaryChildren = [
    makeSectionHeader('6. Final Summary'),
    new docx.Table({
      width: { size: 100, type: docx.WidthType.PERCENTAGE },
      rows: [
        ['Overall Verification Status', verificationSummary.overallStatus],
        ['Programming Language', langInfo.label],
        ['Exercise Title', problemTitle],
        ['Report ID', reportId],
        ['Report Generated Date', generatedIST.dateStr],
        ['Report Generated Time', generatedIST.timeStr],
        ['Time Zone', generatedIST.timeZoneFull]
      ].map(([k, v]) => new docx.TableRow({
        children: [
          makeTextCell(k, { bold: true, shading: 'F8FAFC', width: 3600, size: 18 }),
          makeTextCell(v, { width: 6866, size: 18 })
        ]
      }))
    })
  ];

  const docFile = new docx.Document({
    sections: [
      {
        properties: {
          titlePage: false,
          page: {
            size: { width: A4_WIDTH_TWIPS, height: A4_HEIGHT_TWIPS },
            margin: { top: 1640, bottom: 900, left: MARGIN_TWIPS, right: MARGIN_TWIPS, header: 360, footer: 360 }
          }
        },
        headers: {
          default: createDocxBrandedHeader(branding, { reportTitle: reportType, problemTitle, generatedIST })
        },
        footers: {
          default: createDocxBrandedFooter({ reportId, generatedIST })
        },
        children: [
          ...coverChildren,
          ...exerciseChildren,
          ...referenceChildren,
          ...testCasesChildren,
          ...verificationChildren,
          ...finalSummaryChildren
        ]
      }
    ]
  });

  const filename = getExportFilename('docx', { title: problemTitle, language: langInfo.id, dateStr: generatedIST.dateStr });
  const wordBlob = await docx.Packer.toBlob(docFile);
  await downloadBlob(wordBlob, filename);
  return { success: true, reportId, format: 'docx', filename, generatedAt: generatedIST.full };
}

/**
 * -----------------------------------------------------------------------------
 * 3. PROFESSIONAL EXCEL (.XLSX) WORKBOOK GENERATOR (ExcelJS)
 * -----------------------------------------------------------------------------
 */
export async function exportTestCasesToExcel(payload) {
  const ctx = prepareExportContext(payload);
  const branding = await loadBrandingAssets();
  const {
    reportId,
    reportType,
    questionId,
    exerciseVersion,
    generatedIST,
    createdDisplay,
    firstVerifiedDisplay,
    lastModifiedDisplay,
    lastExecutedDisplay,
    updatedDisplay,
    problemTitle,
    problemStatement,
    inputFormat,
    outputFormat,
    constraints,
    langInfo,
    refLangLabel,
    hasReferenceCode,
    exactReferenceCode,
    testCases,
    verificationSummary
  } = ctx;

  const wb = new ExcelJS.Workbook();
  wb.creator = 'Nila TestLab';
  wb.created = new Date();
  wb.modified = new Date();

  // Register official IMAGE 1 (Logo) and IMAGE 2 (5.5% opacity Watermark) in workbook media
  const logoImageId = wb.addImage({ buffer: branding.logoBytes, extension: 'jpeg' });
  const watermarkImageId = wb.addImage({ buffer: branding.watermarkFadedBytes, extension: 'png' });

  const borderThin = {
    top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
    right: { style: 'thin', color: { argb: 'FFCBD5E1' } }
  };

  const applyMetaHeader = (ws, sheetTitle, colCount, orientation = 'portrait', totalRowsEstimate = 20) => {
    applyExcelBranding(wb, ws, branding, {
      sheetTitle: `${reportType} — ${sheetTitle}`,
      reportId,
      generatedIST,
      colCount,
      orientation,
      totalRowsEstimate,
      logoImageId,
      watermarkImageId
    });

    // Metadata block in Rows 5-8
    ws.getCell('A5').value = 'Report ID';
    ws.getCell('B5').value = reportId;
    ws.getCell('A6').value = 'Report Generated Date';
    ws.getCell('B6').value = generatedIST.excelDateOnlySerial;
    ws.getCell('B6').numFmt = 'dd-mm-yyyy';
    ws.getCell('A7').value = 'Report Generated Time';
    ws.getCell('B7').value = generatedIST.excelTimeOnlySerial;
    ws.getCell('B7').numFmt = 'hh:mm:ss AM/PM';
    ws.getCell('A8').value = 'Time Zone';
    ws.getCell('B8').value = generatedIST.timeZoneFull;

    for (let r = 5; r <= 8; r++) {
      ws.getCell(`A${r}`).font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF334155' } };
      ws.getCell(`A${r}`).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } };
      ws.getCell(`A${r}`).border = borderThin;
      ws.getCell(`B${r}`).font = { name: 'Calibri', size: 10, color: { argb: 'FF0F172A' } };
      ws.getCell(`B${r}`).alignment = { horizontal: 'left', vertical: 'middle' };
      ws.getCell(`B${r}`).border = borderThin;
    }
  };

  const styleTableHeader = (row) => {
    row.height = 24;
    row.eachCell((cell) => {
      cell.font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FFFFFFFF' } };
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF102A56' } };
      cell.alignment = { vertical: 'middle', horizontal: 'left', wrapText: true };
      cell.border = borderThin;
    });
  };

  const estimateRowHeight = (values, colWidths) => {
    let maxLines = 1;
    values.forEach((val, idx) => {
      const str = String(val ?? '');
      const width = Math.max((colWidths[idx] || 20) - 2, 10);
      const lines = str.split('\n');
      let wrappedCount = 0;
      lines.forEach((l) => {
        wrappedCount += Math.max(1, Math.ceil(l.length / width));
      });
      if (wrappedCount > maxLines) maxLines = wrappedCount;
    });
    return Math.min(Math.max(20, maxLines * 14.5 + 8), 409); // Excel max row height is 409pt
  };

  // -------------------------------------------------------------------------
  // SHEET 1 — Report Summary
  // -------------------------------------------------------------------------
  const wsSummary = wb.addWorksheet('Report Summary');
  wsSummary.columns = [{ width: 32 }, { width: 64 }];
  applyMetaHeader(wsSummary, 'REPORT SUMMARY', 2, 'portrait', 24);

  const summaryRows = [
    ['Exercise Title', problemTitle],
    ['Question ID', `${questionId} (v${exerciseVersion})`],
    ['Programming Language', langInfo.label],
    ['Report Type', reportType],
    ['Report ID', reportId],
    ['Report Generated Date', generatedIST.dateStr],
    ['Report Generated Time', generatedIST.timeStr],
    ['Time Zone', generatedIST.timeZoneFull],
    ['Exercise Creation Date', createdDisplay],
    ['First Verified Date', firstVerifiedDisplay],
    ['Last Modified Date', lastModifiedDisplay],
    ['Last Executed Date', lastExecutedDisplay],
    ['Total Test Cases', verificationSummary.total],
    ['Approved / Verified Cases', verificationSummary.approved],
    ['Passed Cases', verificationSummary.hasStudentResults ? verificationSummary.passed : 'Not Available'],
    ['Failed Cases', verificationSummary.hasStudentResults ? verificationSummary.failed : 'Not Available'],
    ['Invalid Cases', verificationSummary.invalid],
    ['Verification Status', verificationSummary.overallStatus]
  ];

  const sumHead = wsSummary.getRow(10);
  sumHead.values = ['Summary Field', 'Value'];
  styleTableHeader(sumHead);

  summaryRows.forEach((pair, i) => {
    const r = wsSummary.getRow(11 + i);
    r.values = pair;
    r.height = estimateRowHeight(pair, [32, 64]);
    r.getCell(1).font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF334155' } };
    r.getCell(2).font = { name: 'Calibri', size: 10, color: { argb: 'FF0F172A' } };
    r.eachCell((c) => {
      c.alignment = { vertical: 'top', horizontal: 'left', wrapText: true };
      c.border = borderThin;
    });
  });
  wsSummary.views = [{ state: 'frozen', ySplit: 10 }];
  wsSummary.pageSetup.printArea = `A1:B${10 + summaryRows.length}`;

  // -------------------------------------------------------------------------
  // SHEET 2 — Question Details
  // -------------------------------------------------------------------------
  const wsQuestion = wb.addWorksheet('Question Details');
  wsQuestion.columns = [{ width: 32 }, { width: 85 }];
  applyMetaHeader(wsQuestion, 'QUESTION DETAILS', 2, 'portrait', 18);

  const qHead = wsQuestion.getRow(10);
  qHead.values = ['Field', 'Complete Specification'];
  styleTableHeader(qHead);

  const qRows = [
    ['Exercise Title', problemTitle],
    ['Question ID', `${questionId} (v${exerciseVersion})`],
    ['Programming Language', langInfo.label],
    ['Exercise Creation Date', createdDisplay],
    ['First Verified Date', firstVerifiedDisplay],
    ['Last Modified Date', lastModifiedDisplay],
    ['Last Executed Date', lastExecutedDisplay],
    ['Complete Problem Statement', problemStatement],
    ['Input Format', inputFormat],
    ['Output Format', outputFormat],
    ['Constraints', constraints]
  ];
  qRows.forEach((pair, i) => {
    const r = wsQuestion.getRow(11 + i);
    r.values = pair;
    r.height = estimateRowHeight(pair, [32, 85]);
    r.getCell(1).font = { name: 'Calibri', size: 10, bold: true, color: { argb: 'FF334155' } };
    r.getCell(2).font = { name: 'Calibri', size: 10, color: { argb: 'FF0F172A' } };
    r.eachCell((c) => {
      c.alignment = { vertical: 'top', horizontal: 'left', wrapText: true };
      c.border = borderThin;
    });
  });
  wsQuestion.views = [{ state: 'frozen', ySplit: 10 }];
  wsQuestion.pageSetup.printArea = `A1:B${10 + qRows.length}`;

  // -------------------------------------------------------------------------
  // SHEET 3 — Test Cases
  // -------------------------------------------------------------------------
  const wsCases = wb.addWorksheet('Test Cases');
  const tcWidths = [20, 16, 32, 30, 30, 30, 18];
  wsCases.columns = tcWidths.map((w) => ({ width: w }));
  applyMetaHeader(wsCases, 'TEST CASES', 7, 'landscape', 10 + testCases.length);

  const tcHeadRowIdx = 10;
  const tcHead = wsCases.getRow(tcHeadRowIdx);
  tcHead.values = ['Test ID', 'Category', 'Description', 'Input Data', 'Expected Output', 'Captured Output', 'Status'];
  styleTableHeader(tcHead);

  testCases.forEach((tc, i) => {
    const rowIdx = tcHeadRowIdx + 1 + i;
    const vals = [
      tc.id,
      tc.category,
      tc.description,
      tc.input === '' ? '(empty)' : tc.input,
      tc.expectedOutput,
      tc.capturedOutput,
      tc.verificationStatus
    ];
    const r = wsCases.getRow(rowIdx);
    r.values = vals;
    r.height = estimateRowHeight(vals, tcWidths);
    r.eachCell((c, colNum) => {
      c.font = {
        name: colNum >= 4 && colNum <= 6 ? 'Consolas' : 'Calibri',
        size: 10,
        bold: colNum === 1 || colNum === 7,
        color: { argb: 'FF0F172A' }
      };
      c.alignment = { vertical: 'top', horizontal: colNum === 7 ? 'center' : 'left', wrapText: true };
      c.border = borderThin;
    });
  });

  const tcLastRow = tcHeadRowIdx + testCases.length;
  wsCases.autoFilter = `A${tcHeadRowIdx}:G${tcLastRow}`;
  wsCases.views = [{ state: 'frozen', ySplit: tcHeadRowIdx }];
  wsCases.pageSetup.printTitlesRow = `1:${tcHeadRowIdx}`;
  wsCases.pageSetup.printArea = `A1:G${tcLastRow}`;
  wsCases.addConditionalFormatting({
    ref: `G${tcHeadRowIdx + 1}:G${tcLastRow}`,
    rules: [
      { type: 'containsText', operator: 'containsText', text: 'VERIFIED', style: { fill: { type: 'pattern', pattern: 'solid', bgColor: { argb: 'FFECFDF5' } }, font: { color: { argb: 'FF059669' }, bold: true } } },
      { type: 'containsText', operator: 'containsText', text: 'INVALID', style: { fill: { type: 'pattern', pattern: 'solid', bgColor: { argb: 'FFFEF2F2' } }, font: { color: { argb: 'FFDC2626' }, bold: true } } },
      { type: 'containsText', operator: 'containsText', text: 'UNVERIFIED', style: { fill: { type: 'pattern', pattern: 'solid', bgColor: { argb: 'FFFEF3C7' } }, font: { color: { argb: 'FFD97706' }, bold: true } } }
    ]
  });

  // -------------------------------------------------------------------------
  // SHEET 4 — Reference Code (Line-by-line to preserve indent & avoid 32k cell cap)
  // -------------------------------------------------------------------------
  const wsRef = wb.addWorksheet('Reference Code');
  wsRef.columns = [{ width: 20 }, { width: 110 }];
  const refCodeLines = hasReferenceCode
    ? exactReferenceCode.replace(/\r\n/g, '\n').split('\n')
    : ['Reference Code Not Available'];
  applyMetaHeader(wsRef, `REFERENCE CODE (${refLangLabel})`, 2, 'portrait', 10 + refCodeLines.length);

  wsRef.getCell('A9').value = 'Language';
  wsRef.getCell('B9').value = refLangLabel;
  wsRef.getCell('A9').font = { name: 'Calibri', size: 10, bold: true };
  wsRef.getCell('B9').font = { name: 'Calibri', size: 10, bold: true };

  const refHead = wsRef.getRow(10);
  refHead.values = ['Line #', 'Complete Reference Source Code'];
  styleTableHeader(refHead);

  refCodeLines.forEach((line, idx) => {
    const r = wsRef.getRow(11 + idx);
    r.values = [hasReferenceCode ? idx + 1 : '-', line];
    r.height = estimateRowHeight([idx + 1, line], [20, 110]);
    r.getCell(1).font = { name: 'Consolas', size: 10, color: { argb: 'FF64748B' } };
    r.getCell(1).alignment = { horizontal: 'right', vertical: 'top' };
    r.getCell(2).font = { name: 'Consolas', size: 10, color: { argb: 'FF0F172A' } };
    r.getCell(2).alignment = { horizontal: 'left', vertical: 'top', wrapText: true };
    r.getCell(1).border = borderThin;
    r.getCell(2).border = borderThin;
  });
  wsRef.views = [{ state: 'frozen', ySplit: 10 }];
  wsRef.pageSetup.printTitlesRow = '1:10';
  wsRef.pageSetup.printArea = `A1:B${10 + refCodeLines.length}`;

  // -------------------------------------------------------------------------
  // SHEET 5 — Verification Results
  // -------------------------------------------------------------------------
  const wsVer = wb.addWorksheet('Verification Results');
  const vrWidths = [20, 22, 22, 32, 32, 18];
  wsVer.columns = vrWidths.map((w) => ({ width: w }));
  applyMetaHeader(wsVer, 'VERIFICATION RESULTS', 6, 'landscape', 10 + testCases.length);

  const vrHeadIdx = 10;
  const vrHead = wsVer.getRow(vrHeadIdx);
  vrHead.values = ['Test ID', 'Reference Execution Status', 'Student Execution Status', 'Expected Output', 'Actual Output', 'Verdict'];
  styleTableHeader(vrHead);

  testCases.forEach((tc, i) => {
    const r = wsVer.getRow(vrHeadIdx + 1 + i);
    const vals = [tc.id, tc.executionStatus, tc.studentStatus, tc.expectedOutput, tc.studentActualOutput, tc.studentVerdict];
    r.values = vals;
    r.height = estimateRowHeight(vals, vrWidths);
    r.eachCell((c, colNum) => {
      c.font = {
        name: colNum === 4 || colNum === 5 ? 'Consolas' : 'Calibri',
        size: 10,
        bold: colNum === 1 || colNum === 6,
        color: { argb: 'FF0F172A' }
      };
      c.alignment = { vertical: 'top', horizontal: colNum === 6 ? 'center' : 'left', wrapText: true };
      c.border = borderThin;
    });
  });

  const vrLastRow = vrHeadIdx + testCases.length;
  wsVer.autoFilter = `A${vrHeadIdx}:F${vrLastRow}`;
  wsVer.views = [{ state: 'frozen', ySplit: vrHeadIdx }];
  wsVer.pageSetup.printTitlesRow = `1:${vrHeadIdx}`;
  wsVer.pageSetup.printArea = `A1:F${vrLastRow}`;
  wsVer.addConditionalFormatting({
    ref: `F${vrHeadIdx + 1}:F${vrLastRow}`,
    rules: [
      { type: 'containsText', operator: 'containsText', text: 'PASSED', style: { fill: { type: 'pattern', pattern: 'solid', bgColor: { argb: 'FFECFDF5' } }, font: { color: { argb: 'FF059669' }, bold: true } } },
      { type: 'containsText', operator: 'containsText', text: 'WRONG', style: { fill: { type: 'pattern', pattern: 'solid', bgColor: { argb: 'FFFEF2F2' } }, font: { color: { argb: 'FFDC2626' }, bold: true } } },
      { type: 'containsText', operator: 'containsText', text: 'ERROR', style: { fill: { type: 'pattern', pattern: 'solid', bgColor: { argb: 'FFFEF2F2' } }, font: { color: { argb: 'FFDC2626' }, bold: true } } }
    ]
  });

  const filename = getExportFilename('xlsx', { title: problemTitle, language: langInfo.id, dateStr: generatedIST.dateStr });
  const buffer = await wb.xlsx.writeBuffer();
  const excelBlob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  });
  await downloadBlob(excelBlob, filename);
  return { success: true, reportId, format: 'xlsx', filename, generatedAt: generatedIST.full };
}
