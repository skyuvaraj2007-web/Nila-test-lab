import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import OutputDisplayCell from '../components/OutputDisplayCell';
import ExportTestResults from '../components/ExportTestResults';

export const TestExecution = () => {
  const {
    testCases,
    code,
    selectedLanguage,
    languages,
    executionResults,
    isExecutingTests,
    runTestSuite,
    navigate,
    addToast,
    currentQuestionKey,
    getApprovedReferenceSolution,
    syncApprovedReferenceSolution,
    activeSolutionMode,
    setActiveSolutionMode,
    switchToStudentSubmission,
    studentSubmissions
  } = useApp();

  const [selectedCaseIds, setSelectedCaseIds] = useState(() =>
    new Set(testCases.map((tc) => tc.id))
  );
  const [activeFilter, setActiveFilter] = useState('all');

  const currentLangObj = useMemo(
    () => languages?.find((l) => l.id === selectedLanguage) || { name: selectedLanguage, status: 'UNKNOWN' },
    [languages, selectedLanguage]
  );

  const approvedSolution = getApprovedReferenceSolution(currentQuestionKey, selectedLanguage);

  // Sync selection when testCases change or arrive
  useEffect(() => {
    if (testCases && testCases.length > 0) {
      setSelectedCaseIds((prev) => {
        if (prev.size === 0) {
          return new Set(testCases.map((tc) => tc.id));
        }
        return prev;
      });
    }
  }, [testCases]);

  // Toggle selection
  const handleToggleCase = (id) => {
    setSelectedCaseIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleSelectFilter = (filterType) => {
    setActiveFilter(filterType);
    if (filterType === 'all') {
      setSelectedCaseIds(new Set(testCases.map((tc) => tc.id)));
    } else {
      const matched = testCases
        .filter((tc) => tc.category?.toLowerCase() === filterType.toLowerCase())
        .map((tc) => tc.id);
      setSelectedCaseIds(new Set(matched));
    }
  };

  // Real Subprocess Test Harness Execution
  const handleRunEvaluation = async () => {
    if (testCases.length === 0) {
      addToast('No test cases available to execute.', 'warning');
      return;
    }

    if (selectedCaseIds.size === 0) {
      addToast('Please select at least one test case to run.', 'warning');
      return;
    }

    const codeToRun = (activeSolutionMode === 'reference' && approvedSolution)
      ? approvedSolution.code
      : code;

    if (!codeToRun || !codeToRun.trim()) {
      addToast('No solution code found. Please write code in the playground or load an approved reference solution.', 'warning');
      navigate('code-playground');
      return;
    }

    const casesToRun = testCases.filter((tc) => selectedCaseIds.has(tc.id));
    await runTestSuite(casesToRun, codeToRun);
  };

  const selectedCount = selectedCaseIds.size;

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200 dark:border-[#292E3A]">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="px-2 py-0.5 text-xs font-mono font-bold bg-blue-100 dark:bg-[#1A2030] text-[#004AC6] dark:text-[#8A6BFF] rounded">
              Step 6 • Verification Pipeline
            </span>
            <span className="hidden sm:inline text-slate-400 dark:text-[#292E3A]">|</span>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-[#F4F6FA] w-full sm:w-auto">
              {activeSolutionMode === 'reference' && approvedSolution
                ? 'Approved Reference Solution Execution'
                : 'Student Code Execution'}
            </h1>
          </div>
          <p className="text-sm text-slate-500 dark:text-[#C9D2DC]">
            {activeSolutionMode === 'reference' && approvedSolution
              ? 'Execute the synchronized, trusted reference solution against approved test vectors to verify harness baseline.'
              : 'Execute submitted student code against verified test vectors inside the client-side browser WebAssembly sandbox.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => navigate('code-playground')}
            className="px-3 py-1.5 text-xs font-medium bg-white dark:bg-[#171B25] border border-slate-200 dark:border-[#292E3A] text-slate-700 dark:text-[#C9D2DC] rounded-lg hover:bg-slate-50 dark:hover:bg-[#292E3A] transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <span className="material-symbols-outlined text-sm">code</span>
            <span>Edit Code in Playground</span>
          </button>
          <button
            id="btn-goto-export-step7"
            onClick={() => navigate('test-case-viewer')}
            className="px-3.5 py-1.5 text-xs font-semibold bg-[#EDF4FF] dark:bg-[#1A2030] border border-blue-200 dark:border-[#8A6BFF]/40 text-[#004AC6] dark:text-[#8A6BFF] rounded-lg hover:bg-blue-100 dark:hover:bg-[#292E3A] transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <span className="material-symbols-outlined text-sm">download_for_offline</span>
            <span>Export Test Report (Step 7)</span>
          </button>
        </div>
      </div>

      {/* Security Isolation Banner */}
      <div className={`p-3 border rounded-xl text-xs flex items-center justify-between gap-3 ${
        currentLangObj?.status === 'AVAILABLE'
          ? 'bg-blue-50/70 dark:bg-[#111827] border-blue-200 dark:border-[#292E3A] text-blue-900 dark:text-[#C9D2DC]'
          : 'bg-amber-50/80 dark:bg-[#1D1711] border-amber-200 dark:border-amber-700/50 text-amber-950 dark:text-amber-200'
      }`}>
        <div className="flex flex-wrap items-center gap-2">
          <span className={`material-symbols-outlined text-base ${
            currentLangObj?.status === 'AVAILABLE' ? 'text-[#004AC6] dark:text-[#8A6BFF]' : 'text-amber-600 dark:text-amber-400'
          }`}>
            {currentLangObj?.status === 'AVAILABLE' ? 'verified_user' : 'warning'}
          </span>
          <span>
            <strong>Browser WebAssembly Sandbox:</strong> Code is executed client-side inside the browser.
            Runtime: <strong>{currentLangObj.name} ({currentLangObj.compiler_version || currentLangObj.version || currentLangObj.engine || 'Active'})</strong>.
            Outputs are verified against test vectors.
          </span>
        </div>
        <span className={`px-2 py-0.5 rounded text-[10px] font-mono ${
          currentLangObj?.status === 'AVAILABLE'
            ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
            : 'bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
        }`}>
          {currentLangObj?.status === 'AVAILABLE' ? 'Runner: Browser WASM' : 'Browser WASM Missing'}
        </span>
      </div>

      {/* Execution Setup Grid (7-col / 5-col) */}
      <div className="grid grid-cols-12 gap-5">
        {/* Solution Source Preview (7-col) */}
        <div className="col-span-12 lg:col-span-7 bg-white dark:bg-[#11141D] rounded-xl border border-slate-200 dark:border-[#292E3A] p-4 shadow-xs flex flex-col transition-colors">
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100 dark:border-[#292E3A]">
            <div className="flex flex-wrap items-center gap-2">
              <span className="material-symbols-outlined text-sm text-slate-500 dark:text-[#C9D2DC]/60">description</span>
              <span className="text-xs font-bold font-mono text-slate-800 dark:text-[#F4F6FA] uppercase">
                {activeSolutionMode === 'reference' && approvedSolution
                  ? `★ Approved Reference Source (${selectedLanguage.toUpperCase()})`
                  : `Student Solution Source (${selectedLanguage.toUpperCase()})`}
              </span>
              {activeSolutionMode === 'reference' && approvedSolution && (
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
                  Synchronized
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {approvedSolution && (
                <div className="inline-flex rounded-md p-0.5 bg-slate-100 dark:bg-[#1A2030] text-[10px] font-mono">
                  <button
                    id="btn-exec-switch-ref"
                    type="button"
                    onClick={() => syncApprovedReferenceSolution(selectedLanguage)}
                    className={`px-2 py-0.5 rounded font-medium transition-colors cursor-pointer ${
                      activeSolutionMode === 'reference'
                        ? 'bg-emerald-600 text-white font-bold shadow-xs'
                        : 'text-slate-600 dark:text-[#C9D2DC] hover:text-slate-900'
                    }`}
                  >
                    ★ Reference
                  </button>
                  <button
                    id="btn-exec-switch-student"
                    type="button"
                    onClick={switchToStudentSubmission}
                    className={`px-2 py-0.5 rounded font-medium transition-colors cursor-pointer ${
                      activeSolutionMode === 'student'
                        ? 'bg-[#004AC6] text-white font-bold shadow-xs'
                        : 'text-slate-600 dark:text-[#C9D2DC] hover:text-slate-900'
                    }`}
                  >
                    ✏️ Student
                  </button>
                </div>
              )}
              <button
                onClick={() => navigate('code-playground')}
                className="text-xs text-[#004AC6] dark:text-[#8A6BFF] hover:underline cursor-pointer"
              >
                Edit in Playground
              </button>
            </div>
          </div>

          <div className="flex-1 bg-slate-900 dark:bg-[#06070B] rounded-lg p-3 text-slate-100 font-mono text-xs overflow-y-auto max-h-56 border border-slate-800 dark:border-[#292E3A]">
            <pre className="whitespace-pre-wrap">
              {((activeSolutionMode === 'reference' && approvedSolution) ? approvedSolution.code : code) || '# No code in playground yet'}
            </pre>
          </div>

          <div className="mt-3 flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-[#C9D2DC]/70">
            <span>Timeout limit: 3.0s per test vector • Browser WASM Sandbox</span>
            <span>{((activeSolutionMode === 'reference' && approvedSolution) ? approvedSolution.code : code).length} chars</span>
          </div>
        </div>

        {/* Test Matrix Selection (5-col) */}
        <div className="col-span-12 lg:col-span-5 bg-white dark:bg-[#11141D] rounded-xl border border-slate-200 dark:border-[#292E3A] p-4 shadow-xs flex flex-col transition-colors">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold font-mono text-slate-800 dark:text-[#F4F6FA] uppercase">
              Select Test Cases
            </span>
            <span className="text-[11px] font-mono text-blue-600 dark:text-[#8A6BFF] font-bold">
              {selectedCount} of {testCases.length} selected
            </span>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap gap-1.5 mb-3">
            {['all', 'basic', 'boundary', 'edge', 'invalid', 'random'].map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => handleSelectFilter(f)}
                className={`px-2 py-0.5 rounded text-[10px] font-mono capitalize transition-colors cursor-pointer ${
                  activeFilter === f
                    ? 'bg-[#004AC6] dark:bg-[#8A6BFF] text-white font-semibold'
                    : 'bg-slate-100 dark:bg-[#171B25] text-slate-600 dark:text-[#C9D2DC] hover:bg-slate-200 dark:hover:bg-[#292E3A]'
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          {/* Scrollable Checkbox List */}
          <div className="flex-1 overflow-y-auto max-h-48 border border-slate-200 dark:border-[#292E3A] rounded-lg divide-y divide-slate-100 dark:divide-[#292E3A] mb-3">
            {testCases.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-400 dark:text-[#C9D2DC]/40">
                No test cases available. Generate cases first.
              </div>
            ) : (
              testCases.map((tc) => (
                <label
                  key={tc.id}
                  className="flex items-center justify-between p-2 hover:bg-slate-50 dark:hover:bg-[#151923] cursor-pointer text-xs transition-colors"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="checkbox"
                      checked={selectedCaseIds.has(tc.id)}
                      onChange={() => handleToggleCase(tc.id)}
                      className="rounded text-[#004AC6] focus:ring-[#004AC6]"
                    />
                    <span className="font-mono font-medium text-slate-800 dark:text-[#F4F6FA]">{tc.id}</span>
                  </div>
                  <span className="text-[10px] font-mono uppercase text-slate-400 dark:text-[#C9D2DC]/60">
                    {tc.category}
                  </span>
                </label>
              ))
            )}
          </div>

          {/* Run Button */}
          <button
            id="btn-run-student-tests"
            onClick={handleRunEvaluation}
            disabled={isExecutingTests || selectedCount === 0 || testCases.length === 0}
            className="w-full py-2.5 bg-[#004AC6] dark:bg-[#8A6BFF] text-white text-xs font-bold uppercase tracking-wider rounded-lg hover:bg-blue-700 dark:hover:bg-[#7857e6] active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-xs disabled:opacity-50 cursor-pointer"
          >
            {isExecutingTests ? (
              <>
                <span className="inline-block w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                <span>Executing Student Code...</span>
              </>
            ) : (
              <>
                <span className="material-symbols-outlined text-sm">play_arrow</span>
                <span>Run {selectedCount} Selected Tests</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Execution Results Section */}
      {executionResults && (
        <div className="space-y-4">
          {/* Compilation / Language Error Callout */}
          {executionResults.compilation_error && (
            <div className="p-4 bg-rose-50 dark:bg-[#201015] border border-rose-200 dark:border-rose-800/60 rounded-xl text-xs text-rose-950 dark:text-rose-200">
              <div className="flex items-center gap-2 font-bold mb-1 text-rose-800 dark:text-rose-300">
                <span className="material-symbols-outlined text-base">error</span>
                <span>Language / Compilation Error</span>
              </div>
              <pre className="whitespace-pre-wrap font-mono text-[11px] bg-white dark:bg-[#11141D] p-3 rounded-lg border border-rose-200 dark:border-rose-900 mt-2 text-rose-900 dark:text-rose-200 overflow-x-auto">
                {executionResults.compilation_error}
              </pre>
              <p className="mt-2 text-rose-700 dark:text-rose-300 font-medium">
                The submitted code does not compile or parse as {selectedLanguage.toUpperCase()}. Test cases were NOT marked as passed.
              </p>
            </div>
          )}

          {/* Unverified Callout */}
          {executionResults.results?.some((r) => r.status === 'UNVERIFIED') && (
            <div className="p-4 bg-amber-50 dark:bg-[#1D1711] border border-amber-300 dark:border-amber-700/60 rounded-xl text-xs text-amber-950 dark:text-amber-200">
              <div className="flex items-center gap-2 font-bold mb-1 text-amber-900 dark:text-amber-300">
                <span className="material-symbols-outlined text-base text-amber-600 dark:text-amber-400">help_center</span>
                <span>Unverified Test Cases Notice</span>
              </div>
              <p className="text-amber-800 dark:text-amber-200">
                Some or all test cases have expected outputs marked <strong className="font-mono">UNVERIFIED</strong> because the Reference Solution has not been executed yet.
                The actual output was captured from the running browser runtime, but cannot be automatically scored as PASS or FAIL without a verified reference solution.
              </p>
            </div>
          )}

          {/* Metric Cards */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <div className="bg-white dark:bg-[#11141D] rounded-xl border border-slate-200 dark:border-[#292E3A] p-3.5 shadow-xs transition-colors">
              <div className="text-[11px] font-mono uppercase text-slate-500 dark:text-[#C9D2DC]/70">Total Evaluated</div>
              <div className="text-2xl font-bold font-mono text-slate-900 dark:text-[#F4F6FA] mt-1">
                {executionResults.total}
              </div>
            </div>

            <div className="bg-white dark:bg-[#11141D] rounded-xl border border-slate-200 dark:border-[#292E3A] p-3.5 shadow-xs transition-colors">
              <div className="text-[11px] font-mono uppercase text-emerald-600 dark:text-emerald-400">Passed</div>
              <div className="text-2xl font-bold font-mono text-emerald-600 dark:text-emerald-400 mt-1">
                {executionResults.passed}
              </div>
            </div>

            <div className="bg-white dark:bg-[#11141D] rounded-xl border border-slate-200 dark:border-[#292E3A] p-3.5 shadow-xs transition-colors">
              <div className="text-[11px] font-mono uppercase text-rose-600 dark:text-rose-400">Failed / Errors</div>
              <div className="text-2xl font-bold font-mono text-rose-600 dark:text-rose-400 mt-1">
                {executionResults.failed}
              </div>
            </div>

            <div className="bg-white dark:bg-[#11141D] rounded-xl border border-slate-200 dark:border-[#292E3A] p-3.5 shadow-xs transition-colors">
              <div className="text-[11px] font-mono uppercase text-amber-600 dark:text-amber-400">Unverified</div>
              <div className="text-2xl font-bold font-mono text-amber-600 dark:text-amber-400 mt-1">
                {executionResults.results?.filter((r) => r.status === 'UNVERIFIED').length || 0}
              </div>
            </div>

            <div className="bg-white dark:bg-[#11141D] rounded-xl border border-slate-200 dark:border-[#292E3A] p-3.5 shadow-xs transition-colors">
              <div className="text-[11px] font-mono uppercase text-[#004AC6] dark:text-[#8A6BFF]">Total Time</div>
              <div className="text-2xl font-bold font-mono text-[#004AC6] dark:text-[#8A6BFF] mt-1">
                {executionResults.duration_ms}ms
              </div>
            </div>
          </div>

          {/* Test Assertions & Evaluation Log Table */}
          <div className="bg-white dark:bg-[#11141D] rounded-xl border border-slate-200 dark:border-[#292E3A] shadow-xs overflow-hidden transition-colors">
            <div className="px-5 py-3.5 bg-slate-50 dark:bg-[#151923] border-b border-slate-200 dark:border-[#292E3A] flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-[#F4F6FA] font-mono">
                Evaluation Log &amp; Real Outputs
              </span>
              <div className="flex items-center gap-3">
                <span className="text-[11px] font-mono text-slate-500 dark:text-[#C9D2DC]">
                  Score: {executionResults.total > 0 ? Math.round((executionResults.passed / executionResults.total) * 100) : 0}%
                </span>
                <button
                  id="btn-goto-export-results-footer"
                  onClick={() => navigate('test-case-viewer')}
                  className="px-2.5 py-1 text-xs font-semibold bg-[#004AC6] dark:bg-[#8A6BFF] text-white rounded-md hover:bg-blue-700 dark:hover:bg-[#7857e6] transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-xs">download</span>
                  <span>Export Report (Step 7)</span>
                </button>
              </div>
            </div>

            {/* Mobile Stacked Execution Result Cards */}
            <div className="md:hidden divide-y divide-slate-200 dark:divide-[#292E3A]">
              {executionResults.results.map((r) => {
                const isPass = r.status === 'PASSED' || r.status === 'PASS';
                return (
                  <div key={r.id} className="p-3.5 space-y-2.5 bg-white dark:bg-[#11141D]">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-bold text-xs text-slate-900 dark:text-[#F4F6FA]">{r.id}</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-slate-100 dark:bg-[#171B25] text-slate-700 dark:text-[#C9D2DC] border border-slate-200 dark:border-[#292E3A]">
                          {r.category || 'Basic'}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${isPass ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-300' : 'bg-rose-100 dark:bg-rose-900/40 text-rose-800 dark:text-rose-300'}`}>
                          {isPass ? 'PASSED' : r.status}
                        </span>
                        <span className="text-[11px] font-mono text-slate-500">{r.duration_ms}ms</span>
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] font-mono uppercase text-slate-400 mb-1">Input</div>
                      <OutputDisplayCell value={r.input} placeholder="(empty input)" variant="neutral" label="Input" />
                    </div>
                    <div>
                      <div className="text-[10px] font-mono uppercase text-slate-400 mb-1">Expected Output</div>
                      <OutputDisplayCell value={r.expected_output} placeholder="(unverified)" variant="expected" label="Expected Output" />
                    </div>
                    <div>
                      <div className="text-[10px] font-mono uppercase text-slate-400 mb-1">Actual Output</div>
                      <OutputDisplayCell value={r.actual_output || r.error_message || ''} placeholder="(no output)" variant={isPass ? 'pass' : 'fail'} label="Actual Output" />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100/60 dark:bg-[#171B25] border-b border-slate-200 dark:border-[#292E3A] text-slate-600 dark:text-[#C9D2DC] font-mono text-[11px] uppercase">
                  <tr>
                    <th className="py-2.5 px-4 w-36">Status</th>
                    <th className="py-2.5 px-4 w-28">Test ID</th>
                    <th className="py-2.5 px-4 w-24">Category</th>
                    <th className="py-2.5 px-4">Input</th>
                    <th className="py-2.5 px-4">Expected Output</th>
                    <th className="py-2.5 px-4">Actual Output</th>
                    <th className="py-2.5 px-4 text-right">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#292E3A]">
                  {executionResults.results.map((r) => {
                    const isPass = r.status === 'PASSED' || r.status === 'PASS';
                    const isUnverified = r.status === 'UNVERIFIED';
                    const isCompError = r.status === 'COMPILATION_ERROR' || r.status === 'COMPILE_ERROR';
                    const isRuntimeError = r.status === 'RUNTIME_ERROR';
                    const isTimeout = r.status === 'TIME_LIMIT_EXCEEDED';
                    const isNoOutput = r.status === 'NO_OUTPUT';
                    const isWrongAnswer = r.status === 'WRONG_ANSWER' || r.status === 'FAIL';

                    let badgeClass = 'bg-rose-100 dark:bg-rose-900/40 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-800';
                    let badgeIcon = 'close';
                    let badgeLabel = r.status;

                    if (isPass) {
                      badgeClass = 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800';
                      badgeIcon = 'check_circle';
                      badgeLabel = 'PASSED';
                    } else if (isUnverified) {
                      badgeClass = 'bg-amber-100 dark:bg-amber-900/40 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-800';
                      badgeIcon = 'help';
                      badgeLabel = 'UNVERIFIED';
                    } else if (isNoOutput) {
                      badgeClass = 'bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-200 border border-amber-300 dark:border-amber-800';
                      badgeIcon = 'hourglass_empty';
                      badgeLabel = 'NO_OUTPUT';
                    } else if (isCompError) {
                      badgeClass = 'bg-rose-100 dark:bg-rose-900/40 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-800';
                      badgeIcon = 'error';
                      badgeLabel = 'COMPILE_ERROR';
                    } else if (isRuntimeError) {
                      badgeClass = 'bg-purple-100 dark:bg-purple-900/40 text-purple-800 dark:text-purple-300 border border-purple-300 dark:border-purple-800';
                      badgeIcon = 'bug_report';
                      badgeLabel = 'RUNTIME_ERROR';
                    } else if (isTimeout) {
                      badgeClass = 'bg-orange-100 dark:bg-orange-900/40 text-orange-800 dark:text-orange-300 border border-orange-300 dark:border-orange-800';
                      badgeIcon = 'timer_off';
                      badgeLabel = 'TIME_LIMIT_EXCEEDED';
                    } else if (isWrongAnswer) {
                      badgeClass = 'bg-rose-100 dark:bg-rose-900/40 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-800';
                      badgeIcon = 'cancel';
                      badgeLabel = 'WRONG_ANSWER';
                    }

                    return (
                      <tr key={r.id} className="hover:bg-slate-50/70 dark:hover:bg-[#151923] transition-colors">
                        <td className="py-2.5 px-4">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold inline-flex items-center gap-1 ${badgeClass}`}
                          >
                            <span className="material-symbols-outlined text-xs">
                              {badgeIcon}
                            </span>
                            {badgeLabel}
                          </span>
                        </td>
                        <td className="py-2.5 px-4 font-mono font-bold text-slate-800 dark:text-[#F4F6FA]">
                          {r.id}
                        </td>
                        <td className="py-2.5 px-4 font-mono text-[11px] text-slate-600 dark:text-[#C9D2DC]">
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-slate-100 dark:bg-[#171B25] text-slate-700 dark:text-[#C9D2DC] border border-slate-200 dark:border-[#292E3A]">
                            {r.category || 'Basic'}
                          </span>
                        </td>
                        <td className="py-2.5 px-4 align-top font-mono text-slate-700 dark:text-[#C9D2DC]">
                          <OutputDisplayCell
                            value={r.input}
                            placeholder="(empty input)"
                            variant="neutral"
                            label="Input"
                          />
                        </td>
                        <td className="py-2.5 px-4 align-top font-mono">
                          <OutputDisplayCell
                            value={r.expected_output}
                            placeholder="(empty)"
                            variant="success"
                            label="Expected Output"
                          />
                        </td>
                        <td className="py-2.5 px-4 align-top font-mono">
                          {isPass && (
                            <OutputDisplayCell
                              value={r.actual_output}
                              placeholder="(Empty Match)"
                              variant="neutral"
                              label="Actual Output"
                            />
                          )}
                          {isNoOutput && (
                            <div className="flex flex-col">
                              <span className="text-amber-700 dark:text-amber-300 italic text-[11px] font-sans font-medium flex items-center gap-1">
                                <span className="material-symbols-outlined text-xs">info</span>
                                (No standard output produced)
                              </span>
                              <span className="text-[10px] text-slate-500 dark:text-[#C9D2DC]/60 font-sans">
                                Program terminated without printing to stdout.
                              </span>
                            </div>
                          )}
                          {isWrongAnswer && (
                            <OutputDisplayCell
                              value={r.actual_output}
                              placeholder="(No output)"
                              variant="error"
                              label="Actual Output"
                            />
                          )}
                          {(isCompError || isRuntimeError) && (
                            <div>
                              <span className="text-rose-700 dark:text-rose-300 font-semibold block text-[11px]">
                                {isCompError ? 'Compilation / Syntax Error' : 'Runtime Exception'}
                              </span>
                              {r.error_message && (
                                <details className="mt-1">
                                  <summary className="cursor-pointer text-[10px] text-rose-600 dark:text-rose-400 hover:text-rose-800 font-sans underline select-none">
                                    View Error Trace
                                  </summary>
                                  <pre className="p-2 mt-1 bg-rose-50 dark:bg-[#1D1015] border border-rose-200 dark:border-rose-900 rounded text-[10px] font-mono text-rose-900 dark:text-rose-200 whitespace-pre-wrap max-h-28 overflow-auto">
                                    {r.error_message}
                                  </pre>
                                </details>
                              )}
                            </div>
                          )}
                          {isTimeout && (
                            <span className="text-orange-700 dark:text-orange-300 italic text-[11px] font-sans">
                              Execution exceeded time limit ({r.duration_ms}ms)
                            </span>
                          )}
                          {isUnverified && (
                            <div className="text-amber-800 dark:text-amber-300 font-medium">
                              <span>{r.actual_output || '(No output)'}</span>
                              <span className="block text-[10px] text-amber-600 dark:text-amber-400 font-sans italic">
                                Captured real output (unverified)
                              </span>
                            </div>
                          )}
                        </td>
                        <td className="py-2.5 px-4 font-mono text-slate-500 dark:text-[#C9D2DC]/60 text-right">
                          {r.duration_ms}ms
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {testCases && testCases.length > 0 && <ExportTestResults />}
    </div>
  );
};

export default TestExecution;
