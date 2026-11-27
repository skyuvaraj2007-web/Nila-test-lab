import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import {
  exportTestCasesToPDF,
  exportTestCasesToWord,
  exportTestCasesToExcel,
  formatISTTimestamp,
  getExportFilename,
  computeExportSummary,
  REPORT_TYPES
} from '../services/exportService';

export const ExportTestResults = () => {
  const {
    testCases,
    statement,
    title,
    inputFormat,
    outputFormat,
    constraints,
    selectedLanguage,
    analysis,
    referenceCode,
    referenceLanguage,
    currentQuestionKey,
    getApprovedReferenceSolution,
    referenceResults,
    executionResults,
    studentExecutionResults,
    activeSolutionMode,
    exerciseId,
    exerciseCreatedAt,
    exerciseFirstVerifiedAt,
    exerciseUpdatedAt,
    exerciseLastModifiedAt,
    exerciseLastExecutedAt,
    exerciseVersion,
    addToast
  } = useApp();

  const [loadingFormat, setLoadingFormat] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [reportType, setReportType] = useState(REPORT_TYPES[0]);
  const [exportFeedback, setExportFeedback] = useState(null);
  const [liveIST, setLiveIST] = useState(() => formatISTTimestamp(new Date()));

  useEffect(() => {
    const timer = setInterval(() => {
      setLiveIST(formatISTTimestamp(new Date()));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const hasTestCases = testCases && testCases.length > 0;
  const approvedSolution = getApprovedReferenceSolution(currentQuestionKey, selectedLanguage);
  const effectiveRefCode = (approvedSolution?.code && approvedSolution.code.trim())
    ? approvedSolution.code
    : (referenceCode && referenceCode.trim() ? referenceCode : '');

  const problemTitle = title || analysis?.problem_title || 'Programming Exercise';
  const summary = useMemo(() => computeExportSummary(testCases), [testCases]);

  const previewFilenamePdf = useMemo(
    () => getExportFilename('pdf', { title: problemTitle, language: selectedLanguage, dateStr: liveIST.dateStr }),
    [problemTitle, selectedLanguage, liveIST.dateStr]
  );

  const buildPayload = () => ({
    reportType,
    statement,
    title,
    inputFormat,
    outputFormat,
    constraints,
    selectedLanguage,
    testCases,
    analysis,
    referenceCode: effectiveRefCode,
    referenceLanguage: approvedSolution?.language || referenceLanguage || selectedLanguage,
    approvedReferenceSolution: approvedSolution,
    referenceResults,
    executionResults,
    studentExecutionResults,
    activeSolutionMode,
    questionId: exerciseId || currentQuestionKey,
    exerciseVersion,
    createdAt: exerciseCreatedAt,
    firstVerifiedAt: exerciseFirstVerifiedAt,
    updatedAt: exerciseUpdatedAt,
    lastModifiedAt: exerciseLastModifiedAt,
    lastExecutedAt: exerciseLastExecutedAt,
    generatedAt: new Date()
  });

  const handleExport = async (format) => {
    if (!hasTestCases) {
      const msg = 'No generated test cases available to export. Please generate test cases first.';
      setExportFeedback({ type: 'error', message: msg });
      addToast(msg, 'warning');
      return;
    }

    setLoadingFormat(format);
    setExportFeedback(null);
    try {
      const exportPayload = buildPayload();
      let res;
      if (format === 'pdf') {
        res = await exportTestCasesToPDF(exportPayload);
      } else if (format === 'docx') {
        res = await exportTestCasesToWord(exportPayload);
      } else if (format === 'xlsx') {
        res = await exportTestCasesToExcel(exportPayload);
      }

      const successMsg = `${format.toUpperCase()} exported: ${res.filename} (${res.reportId} • ${res.generatedAt})`;
      setExportFeedback({ type: 'success', message: successMsg, filename: res.filename, reportId: res.reportId });
      addToast(`Exported ${res.filename} successfully.`, 'success');
    } catch (err) {
      console.error(`Export failed for format ${format}:`, err);
      const errMsg = err.message || `Failed to generate ${format.toUpperCase()} report.`;
      setExportFeedback({ type: 'error', message: errMsg });
      addToast(errMsg, 'error');
    } finally {
      setLoadingFormat(null);
    }
  };

  const exportOptions = [
    {
      id: 'pdf',
      format: 'Download PDF',
      extension: '.pdf',
      desc: 'A4 report with Cover Page, Exercise Details, full monospace Reference Code, repeating-header Test Cases, Verification Results, and IST timestamps.',
      icon: 'picture_as_pdf',
      badge: 'Print-Ready A4',
      action: () => handleExport('pdf')
    },
    {
      id: 'docx',
      format: 'Download Word',
      extension: '.docx',
      desc: 'Fully editable A4 DOCX matching PDF structure with page numbers, header/footer IST timestamps, and complete code & test tables.',
      icon: 'description',
      badge: 'Editable DOCX',
      action: () => handleExport('docx')
    },
    {
      id: 'xlsx',
      format: 'Download Excel',
      extension: '.xlsx',
      desc: '5-sheet XLSX (Report Summary, Question Details, Test Cases, Reference Code, Verification Results) with freeze panes, filters & conditional formatting.',
      icon: 'table_view',
      badge: '5-Sheet XLSX',
      action: () => handleExport('xlsx')
    }
  ];

  return (
    <section
      id="export-test-results-section"
      className="bg-white dark:bg-[#11141D] rounded-xl border border-[#E2E8F0] dark:border-[#292E3A] shadow-xs overflow-hidden mt-6 transition-colors"
      aria-labelledby="export-heading"
    >
      {/* Header bar */}
      <div className="px-5 py-4 border-b border-[#E2E8F0] dark:border-[#292E3A] flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-slate-50/60 dark:bg-[#151923]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#004AC6]/10 dark:bg-[#8A6BFF]/20 text-[#004AC6] dark:text-[#A18BFF] flex items-center justify-center">
            <span className="material-symbols-outlined text-xl">download_for_offline</span>
          </div>
          <div>
            <h2 id="export-heading" className="text-sm font-bold text-slate-900 dark:text-[#F4F6FA] tracking-tight flex items-center gap-2">
              Export Master Reports
              {hasTestCases && (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-blue-50 dark:bg-[#171B25] text-[#004AC6] dark:text-[#A18BFF] border border-blue-200 dark:border-[#292E3A]">
                  {testCases.length} Cases Ready
                </span>
              )}
            </h2>
            <p className="text-xs text-slate-500 dark:text-[#C9D2DC]">
              Download exact saved session reports in PDF, Word (.docx), and Excel (.xlsx).
            </p>
          </div>
        </div>

        {/* Live IST Timestamp Preview, Report Type & Export Preview Toggle */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            id="export-report-type-select"
            aria-label="Report Type"
            value={reportType}
            onChange={(e) => setReportType(e.target.value)}
            className="px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-300 dark:border-[#292E3A] bg-white dark:bg-[#171B25] text-slate-700 dark:text-[#F4F6FA] focus:outline-none focus:border-[#004AC6] dark:focus:border-[#8A6BFF]"
          >
            {REPORT_TYPES.map((rt) => (
              <option key={rt} value={rt}>{rt}</option>
            ))}
          </select>

          <div
            id="export-ist-preview"
            className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#171B25] border border-slate-200 dark:border-[#292E3A] text-[11px] font-mono text-slate-700 dark:text-[#C9D2DC] flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-sm text-[#004AC6] dark:text-[#A18BFF]">schedule</span>
            <span>{liveIST.dateStr} • {liveIST.timeStr} • {liveIST.timeZone}</span>
          </div>

          <button
            id="export-preview-toggle-btn"
            type="button"
            onClick={() => setShowPreview((prev) => !prev)}
            className="px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-300 dark:border-[#292E3A] bg-white dark:bg-[#171B25] text-slate-700 dark:text-[#F4F6FA] hover:border-[#004AC6] dark:hover:border-[#8A6BFF] flex items-center gap-1.5 transition-colors"
          >
            <span className="material-symbols-outlined text-sm">{showPreview ? 'visibility_off' : 'preview'}</span>
            <span>{showPreview ? 'Hide Export Preview' : 'Export Preview'}</span>
          </button>
        </div>
      </div>

      {/* Collapsible Export Preview Panel */}
      {showPreview && (
        <div
          id="export-preview-panel"
          className="px-5 py-4 bg-slate-50/80 dark:bg-[#0E121B] border-b border-[#E2E8F0] dark:border-[#292E3A] text-xs space-y-2.5"
        >
          <div className="font-bold text-slate-800 dark:text-[#F4F6FA] flex items-center gap-1.5">
            <span className="material-symbols-outlined text-base text-[#004AC6] dark:text-[#A18BFF]">fact_check</span>
            <span>Export Snapshot Preview (Exact Saved Session Data)</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 font-mono text-[11px]">
            <div className="p-2.5 rounded-lg bg-white dark:bg-[#151923] border border-slate-200 dark:border-[#292E3A]">
              <div className="text-[10px] text-slate-400 uppercase">Exercise & Language</div>
              <div className="font-semibold text-slate-800 dark:text-[#F4F6FA] truncate">{problemTitle}</div>
              <div className="text-[#004AC6] dark:text-[#A18BFF]">{String(selectedLanguage).toUpperCase()}</div>
            </div>
            <div className="p-2.5 rounded-lg bg-white dark:bg-[#151923] border border-slate-200 dark:border-[#292E3A]">
              <div className="text-[10px] text-slate-400 uppercase">Report Generated (IST)</div>
              <div className="font-semibold text-slate-800 dark:text-[#F4F6FA]">{liveIST.dateStr} {liveIST.timeStr}</div>
              <div className="text-slate-500 dark:text-[#C9D2DC]">{liveIST.timeZone}</div>
            </div>
            <div className="p-2.5 rounded-lg bg-white dark:bg-[#151923] border border-slate-200 dark:border-[#292E3A]">
              <div className="text-[10px] text-slate-400 uppercase">Reference Code</div>
              <div className="font-semibold text-slate-800 dark:text-[#F4F6FA]">
                {effectiveRefCode ? `Included (${effectiveRefCode.split('\n').length} lines)` : 'Reference Code Not Available'}
              </div>
              <div className="text-slate-500 dark:text-[#C9D2DC]">Verified Cases: {summary.verified}/{summary.total}</div>
            </div>
            <div className="p-2.5 rounded-lg bg-white dark:bg-[#151923] border border-slate-200 dark:border-[#292E3A]">
              <div className="text-[10px] text-slate-400 uppercase">Output Filename Pattern</div>
              <div className="font-semibold text-slate-800 dark:text-[#F4F6FA] break-all">{previewFilenamePdf}</div>
            </div>
          </div>
        </div>
      )}

      {/* Export Status Feedback Banner */}
      {exportFeedback && (
        <div
          id="export-feedback-banner"
          className={`mx-5 mt-4 px-3.5 py-2.5 rounded-lg text-xs font-medium flex items-center gap-2 border ${
            exportFeedback.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
              : 'bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300'
          }`}
        >
          <span className="material-symbols-outlined text-base">
            {exportFeedback.type === 'success' ? 'check_circle' : 'error'}
          </span>
          <span className="font-mono break-all">{exportFeedback.message}</span>
        </div>
      )}

      {/* Export Cards Grid */}
      <div className="p-5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {exportOptions.map((opt) => {
            const isLoading = loadingFormat === opt.id;
            return (
              <div
                key={opt.id}
                className="group relative rounded-xl border border-slate-200 dark:border-[#292E3A] bg-white dark:bg-[#151923] p-4.5 flex flex-col justify-between hover:border-[#004AC6] dark:hover:border-[#8A6BFF] hover:shadow-md transition-all duration-150"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-slate-100 dark:bg-[#171B25] text-slate-700 dark:text-[#C9D2DC] group-hover:bg-[#004AC6] dark:group-hover:bg-[#8A6BFF] group-hover:text-white transition-colors">
                      <span className="material-symbols-outlined text-2xl">{opt.icon}</span>
                    </div>
                    <span className="text-[10px] font-mono font-semibold uppercase px-2 py-0.5 rounded bg-slate-100 dark:bg-[#171B25] text-slate-600 dark:text-[#C9D2DC] border border-slate-200 dark:border-[#292E3A]">
                      {opt.badge}
                    </span>
                  </div>

                  <div className="mb-4">
                    <div className="flex items-baseline gap-1.5 mb-1">
                      <h3 className="font-bold text-sm text-slate-900 dark:text-[#F4F6FA] group-hover:text-[#004AC6] dark:group-hover:text-[#A18BFF] transition-colors">
                        {opt.format}
                      </h3>
                      <span className="text-[11px] font-mono font-medium text-slate-400 dark:text-[#C9D2DC]/60">
                        {opt.extension}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-[#C9D2DC] leading-relaxed">
                      {opt.desc}
                    </p>
                  </div>
                </div>

                <button
                  id={`export-${opt.id}-btn`}
                  onClick={opt.action}
                  disabled={!hasTestCases || isLoading}
                  className={`w-full py-2.5 px-4 rounded-lg font-medium text-xs flex items-center justify-center gap-2 transition-all ${
                    !hasTestCases
                      ? 'bg-slate-100 dark:bg-[#171B25] text-slate-400 dark:text-[#C9D2DC]/40 cursor-not-allowed border border-slate-200 dark:border-[#292E3A]'
                      : isLoading
                      ? 'bg-[#004AC6]/80 dark:bg-[#8A6BFF]/80 text-white cursor-wait'
                      : 'bg-[#EDF4FF] dark:bg-[#171B25] text-[#004AC6] dark:text-[#A18BFF] hover:bg-[#004AC6] dark:hover:bg-[#8A6BFF] hover:text-white dark:hover:text-white border border-[#004AC6]/30 dark:border-[#8A6BFF]/40 shadow-xs'
                  }`}
                  aria-label={`${opt.format} (${opt.extension})`}
                >
                  {isLoading ? (
                    <>
                      <span className="material-symbols-outlined text-base animate-spin">progress_activity</span>
                      <span>Generating {opt.extension}...</span>
                    </>
                  ) : (
                    <>
                      <span className="material-symbols-outlined text-base">download</span>
                      <span>{opt.format} ({opt.extension.toUpperCase()})</span>
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>

        {/* Footer Notice */}
        <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-[#292E3A] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-[#C9D2DC]/80 font-mono">
          <div className="flex items-center gap-1.5">
            <span className="material-symbols-outlined text-sm text-emerald-600 dark:text-emerald-400">verified</span>
            <span>Exact Session Data • Complete Reference Code • IST (UTC+05:30) Timestamps</span>
          </div>
          <span>6 Supported Languages (Python, JS, TS, C, C++, Java)</span>
        </div>
      </div>
    </section>
  );
};

export default ExportTestResults;
