import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import ExportTestResults from '../components/ExportTestResults';
import OutputDisplayCell from '../components/OutputDisplayCell';

export const TestCaseViewer = () => {
  const {
    testCases,
    setTestCases,
    updateTestCase,
    deleteTestCase,
    regenerateTests,
    targetCount,
    setTargetCount,
    isGenerating,
    navigate,
    addToast,
    setIsReferenceModalOpen,
    selectedLanguage,
    currentQuestionKey,
    getApprovedReferenceSolution,
    syncApprovedReferenceSolution
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [editingCase, setEditingCase] = useState(null);

  const approvedSolution = getApprovedReferenceSolution(currentQuestionKey, selectedLanguage);

  const handleRunHarness = () => {
    if (approvedSolution) {
      syncApprovedReferenceSolution(selectedLanguage);
    }
    navigate('test-execution');
  };

  const handleOpenPlayground = () => {
    if (approvedSolution) {
      syncApprovedReferenceSolution(selectedLanguage);
    }
    navigate('code-playground');
  };

  const displayCases = useMemo(() => {
    let cases = [...testCases];

    if (selectedCategory !== 'all') {
      cases = cases.filter(
        (c) => c.category?.toLowerCase() === selectedCategory.toLowerCase()
      );
    }

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      cases = cases.filter(
        (c) =>
          c.id?.toLowerCase().includes(q) ||
          c.input?.toLowerCase().includes(q) ||
          c.expected_output?.toLowerCase().includes(q) ||
          c.explanation?.toLowerCase().includes(q)
      );
    }

    return cases;
  }, [testCases, selectedCategory, searchTerm]);

  // Export handlers
  const handleExportJSON = () => {
    if (testCases.length === 0) {
      addToast('No test cases to export.', 'warning');
      return;
    }
    const blob = new Blob([JSON.stringify(testCases, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nila_test_cases_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    addToast('Exported test cases as JSON.', 'success');
  };

  const handleExportCSV = () => {
    if (testCases.length === 0) {
      addToast('No test cases to export.', 'warning');
      return;
    }
    const headers = ['ID', 'Category', 'Input', 'Expected Output', 'Explanation', 'Is Valid'];
    const rows = testCases.map((tc) => [
      `"${tc.id || ''}"`,
      `"${tc.category || ''}"`,
      `"${(tc.input || '').replace(/"/g, '""')}"`,
      `"${(tc.expected_output || '').replace(/"/g, '""')}"`,
      `"${(tc.explanation || '').replace(/"/g, '""')}"`,
      tc.is_valid !== false ? 'TRUE' : 'FALSE'
    ]);
    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nila_test_cases_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    addToast('Exported test cases as CSV.', 'success');
  };

  const handleCopyCase = (tc) => {
    const text = `// ${tc.id} [${tc.category}]\nInput: ${tc.input}\nExpected: ${tc.expected_output}\nExplanation: ${tc.explanation}`;
    navigator.clipboard.writeText(text);
    addToast(`Copied ${tc.id} to clipboard.`, 'info');
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (editingCase) {
      updateTestCase(editingCase.id, {
        input: editingCase.input,
        expected_output: editingCase.expected_output,
        explanation: editingCase.explanation
      });
      setEditingCase(null);
    }
  };

  const hasUnverified = displayCases.some(
    (tc) => tc.is_valid === false || tc.expected_output?.includes('UNVERIFIED')
  );
  const hasVerified = displayCases.some((tc) => tc.reference_verified || tc.is_valid);

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200 dark:border-[#292E3A]">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="px-2 py-0.5 text-xs font-mono font-bold bg-blue-100 dark:bg-[#1A2030] text-[#004AC6] dark:text-[#8A6BFF] rounded">
              Step 4 &amp; 5 • Matrix Review
            </span>
            <span className="hidden sm:inline text-slate-400 dark:text-[#292E3A]">|</span>
            <span className="px-2 py-0.5 text-xs font-mono font-semibold rounded bg-blue-50 text-[#004AC6] border border-blue-200 dark:bg-[#1A2030] dark:text-[#8A6BFF] dark:border-[#292E3A]">
              Normal Mode • Reference Verified
            </span>
            <span className="hidden sm:inline text-slate-400 dark:text-[#292E3A]">|</span>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-[#F4F6FA] w-full sm:w-auto">
              Test Case Viewer
            </h1>
          </div>
          <p className="text-sm text-slate-500 dark:text-[#C9D2DC]">
            Inspect, filter, edit, and verify generated test vectors using your client-side Trusted Reference Solution.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Quick Count Selector */}
          <div className="flex items-center bg-slate-100 dark:bg-[#171B25] p-1 rounded-lg border border-slate-200 dark:border-[#292E3A]">
            <span className="text-[11px] font-mono text-slate-500 dark:text-[#C9D2DC]/60 px-2 font-semibold">Count:</span>
            {[5, 10, 15, 20].map((num) => (
              <button
                key={num}
                onClick={() => {
                  setTargetCount(num);
                  regenerateTests(num);
                }}
                disabled={isGenerating}
                className={`px-2 py-0.5 rounded text-[11px] font-mono font-bold transition-all cursor-pointer ${
                  testCases.length === num || targetCount === num
                    ? 'bg-[#004AC6] dark:bg-[#8A6BFF] text-white shadow-xs'
                    : 'text-slate-600 dark:text-[#C9D2DC] hover:text-slate-900 dark:hover:text-[#F4F6FA] hover:bg-slate-200 dark:hover:bg-[#292E3A]'
                }`}
              >
                {num}
              </button>
            ))}
          </div>

          <button
            onClick={() => regenerateTests()}
            disabled={isGenerating}
            className="px-3 py-1.5 text-xs font-semibold bg-white dark:bg-[#171B25] border border-slate-200 dark:border-[#292E3A] text-slate-700 dark:text-[#C9D2DC] rounded-lg hover:bg-slate-50 dark:hover:bg-[#292E3A] transition-colors flex items-center gap-1.5 shadow-xs disabled:opacity-50 cursor-pointer"
            title="Regenerate dynamic test cases with fresh PRNG seed"
          >
            <span className={`material-symbols-outlined text-sm ${isGenerating ? 'animate-spin' : ''}`}>sync</span>
            <span>{isGenerating ? 'Generating...' : 'Regenerate'}</span>
          </button>

          <button
            id="btn-open-ref-header"
            onClick={() => setIsReferenceModalOpen(true)}
            className="px-3 py-1.5 text-xs font-semibold bg-white dark:bg-[#171B25] border border-slate-200 dark:border-[#292E3A] text-slate-700 dark:text-[#C9D2DC] rounded-lg hover:bg-slate-50 dark:hover:bg-[#292E3A] transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
            title="Configure or execute custom reference solution"
          >
            <span className="material-symbols-outlined text-sm text-[#004AC6] dark:text-[#8A6BFF]">terminal</span>
            <span>Reference Solution</span>
          </button>

          <button
            id="btn-nav-to-playground"
            onClick={handleOpenPlayground}
            className="px-3 py-1.5 text-xs font-semibold bg-white dark:bg-[#171B25] border border-slate-200 dark:border-[#292E3A] text-slate-700 dark:text-[#C9D2DC] rounded-lg hover:bg-slate-50 dark:hover:bg-[#292E3A] transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
            title="Open in Code Playground"
          >
            <span className="material-symbols-outlined text-sm text-[#004AC6] dark:text-[#8A6BFF]">code</span>
            <span>Code Playground</span>
          </button>

          <button
            id="btn-nav-to-execution"
            onClick={handleRunHarness}
            className="px-4 py-1.5 text-xs font-semibold bg-[#004AC6] dark:bg-[#8A6BFF] text-white rounded-lg hover:bg-blue-700 dark:hover:bg-[#7857e6] transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <span>Run Test Harness</span>
            <span className="material-symbols-outlined text-sm">play_circle</span>
          </button>
        </div>
      </div>

      {/* Toolbar & Filters */}
      <div className="bg-white dark:bg-[#11141D] rounded-xl border border-slate-200 dark:border-[#292E3A] p-3 sm:p-4 shadow-xs flex flex-wrap items-center justify-between gap-3 sm:gap-4 transition-colors">
        {/* Search & Category Filter */}
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 flex-1 min-w-0 w-full sm:w-auto">
          {/* Search Box */}
          <div className="relative flex-1 min-w-[160px]">
            <span className="material-symbols-outlined absolute left-2.5 top-2 text-slate-400 text-sm">
              search
            </span>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search test vectors..."
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-[#292E3A] bg-white dark:bg-[#171B25] text-slate-900 dark:text-[#F4F6FA] focus:outline-none focus:ring-1 focus:ring-[#004AC6] dark:focus:ring-[#8A6BFF]"
            />
          </div>

          {/* Category Dropdown */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-[#292E3A] bg-white dark:bg-[#171B25] text-slate-700 dark:text-[#C9D2DC] focus:outline-none focus:ring-1 focus:ring-[#004AC6] dark:focus:ring-[#8A6BFF]"
          >
            <option value="all">All Categories ({testCases.length})</option>
            <option value="basic">Basic Tests</option>
            <option value="boundary">Boundary Tests</option>
            <option value="edge">Edge Cases</option>
            <option value="invalid">Invalid Inputs</option>
            <option value="random">Random Tests</option>
          </select>
        </div>

        {/* Export Group */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            disabled={testCases.length === 0}
            className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#292E3A] bg-white dark:bg-[#171B25] text-slate-700 dark:text-[#C9D2DC] hover:bg-slate-50 dark:hover:bg-[#292E3A] disabled:opacity-40 flex items-center gap-1 transition-colors cursor-pointer"
            title="Export CSV"
          >
            <span className="material-symbols-outlined text-sm text-blue-600 dark:text-blue-400">table_view</span>
            <span>CSV</span>
          </button>
          <button
            onClick={handleExportJSON}
            disabled={testCases.length === 0}
            className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-[#292E3A] bg-white dark:bg-[#171B25] text-slate-700 dark:text-[#C9D2DC] hover:bg-slate-50 dark:hover:bg-[#292E3A] disabled:opacity-40 flex items-center gap-1 transition-colors cursor-pointer"
            title="Export JSON"
          >
            <span className="material-symbols-outlined text-sm text-emerald-600 dark:text-emerald-400">data_object</span>
            <span>JSON</span>
          </button>
        </div>
      </div>

      {/* Advisory Banner (Unverified or Reference Verified) */}
      {hasUnverified ? (
        <div className="p-4 bg-amber-50 dark:bg-[#1D1711] border border-amber-300 dark:border-amber-700/60 rounded-xl text-xs text-amber-950 dark:text-amber-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
          <div className="flex items-start gap-3 flex-1 leading-relaxed">
            <span className="material-symbols-outlined text-xl text-amber-600 dark:text-amber-400 shrink-0 mt-0.5">verified_user</span>
            <div>
              <strong className="block text-sm font-bold text-amber-900 dark:text-amber-300 mb-0.5">
                Step 4: Execute Trusted Reference Solution
              </strong>
              <span>
                Generated inputs are ready. To prevent fake or guessed outputs, all initial cases are marked{' '}
                <span className="font-mono font-bold bg-amber-200/80 dark:bg-amber-900/60 px-1 py-0.5 rounded text-amber-900 dark:text-amber-200">
                  UNVERIFIED
                </span>
                . Execute your trusted reference solution (Python, JS, TS, C, C++, or Java) in the browser sandbox to compute and approve 100% verified expected outputs.
              </span>
            </div>
          </div>
          <button
            id="btn-open-reference-modal"
            onClick={() => setIsReferenceModalOpen(true)}
            className="px-4 py-2 text-xs font-semibold bg-amber-600 hover:bg-amber-700 text-white rounded-lg transition-colors flex items-center gap-1.5 shadow-xs shrink-0 self-end sm:self-center cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm">terminal</span>
            <span>Execute Reference Solution</span>
          </button>
        </div>
      ) : hasVerified ? (
        <div className="p-4 bg-emerald-50 dark:bg-[#0E1E17] border border-emerald-300 dark:border-emerald-700/60 rounded-xl text-xs text-emerald-950 dark:text-emerald-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-2.5 flex-1">
            <span className="material-symbols-outlined text-2xl text-emerald-600 dark:text-emerald-400 shrink-0">task_alt</span>
            <div>
              <strong className="font-bold text-emerald-900 dark:text-emerald-300 block text-sm mb-0.5">
                Step 5 Complete: All Test Cases Verified by Reference Solution
              </strong>
              <span>
                Expected outputs were computed and approved via your client-side WebAssembly reference runner. You are ready to proceed to Student Code Execution.
              </span>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              id="btn-rerun-reference-modal"
              onClick={() => setIsReferenceModalOpen(true)}
              className="px-3 py-1.5 text-xs font-semibold bg-white dark:bg-[#11141D] border border-emerald-300 dark:border-emerald-700/60 text-emerald-800 dark:text-emerald-300 rounded-lg hover:bg-emerald-100/60 transition-colors flex items-center gap-1 shadow-xs cursor-pointer"
            >
              <span className="material-symbols-outlined text-sm">edit</span>
              <span>Re-run Solution</span>
            </button>
            <button
              id="btn-proceed-to-student-execution"
              onClick={handleRunHarness}
              className="px-4 py-2 text-xs font-bold uppercase tracking-wider bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              <span>{approvedSolution ? 'Run Harness with Approved Solution (Step 6)' : 'Proceed to Execution (Step 6)'}</span>
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </button>
          </div>
        </div>
      ) : null}

      {/* Test Matrix Table */}
      <div className="bg-white dark:bg-[#11141D] rounded-xl border border-slate-200 dark:border-[#292E3A] shadow-xs overflow-hidden transition-colors">
        {displayCases.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-[#171B25] text-slate-400 flex items-center justify-center mx-auto mb-3">
              <span className="material-symbols-outlined text-2xl">folder_open</span>
            </div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-[#F4F6FA] mb-1">No Test Cases Available</h3>
            <p className="text-xs text-slate-500 dark:text-[#C9D2DC] mb-4 max-w-sm mx-auto">
              Configure parameters in the Test Case Generator to synthesize deterministic test vectors.
            </p>
            <button
              id="btn-go-to-generator-empty"
              onClick={() => navigate('test-case-generator')}
              className="px-4 py-2 bg-[#004AC6] dark:bg-[#8A6BFF] text-white text-xs font-semibold rounded-lg hover:bg-blue-700 dark:hover:bg-[#7857e6] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span className="material-symbols-outlined text-sm">tune</span>
              <span>Go to Generator</span>
            </button>
          </div>
        ) : (
          <>
            {/* Mobile Stacked Test Case Cards */}
            <div className="md:hidden divide-y divide-slate-200 dark:divide-[#292E3A]">
              {displayCases.map((tc) => {
                const expStr = String(tc.expected_output || tc.expected || '');
                const isVerified = tc.is_valid === true && !expStr.includes('UNVERIFIED');
                return (
                  <div key={tc.id} className="p-3.5 space-y-2.5 bg-white dark:bg-[#11141D]">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-xs text-slate-900 dark:text-[#F4F6FA]">{tc.id}</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-slate-100 dark:bg-[#171B25] text-slate-700 dark:text-[#C9D2DC] border border-slate-200 dark:border-[#292E3A]">
                          {tc.category || 'Basic'}
                        </span>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold inline-flex items-center gap-1 ${
                          isVerified
                            ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                            : 'bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                        }`}
                      >
                        {isVerified ? 'Verified' : 'Unverified'}
                      </span>
                    </div>

                    {tc.explanation && (
                      <p className="text-xs text-slate-600 dark:text-[#C9D2DC]">{tc.explanation}</p>
                    )}

                    <div className="space-y-2">
                      <div>
                        <div className="text-[10px] font-mono uppercase text-slate-400 mb-1">Input</div>
                        <OutputDisplayCell value={tc.input} placeholder="(empty)" variant="neutral" label={`Input (${tc.id})`} />
                      </div>
                      <div>
                        <div className="text-[10px] font-mono uppercase text-slate-400 mb-1">Expected Output</div>
                        <OutputDisplayCell
                          value={isVerified ? expStr : ''}
                          placeholder="Pending verification"
                          variant={isVerified ? 'expected' : 'warning'}
                          label={`Expected Output (${tc.id})`}
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => handleCopyCase(tc)}
                        className="px-2.5 py-1.5 text-[11px] font-medium rounded-md border border-slate-200 dark:border-[#292E3A] text-slate-700 dark:text-[#C9D2DC] hover:bg-slate-100 dark:hover:bg-[#171B25] inline-flex items-center gap-1"
                      >
                        <span className="material-symbols-outlined text-sm">content_copy</span>
                        <span>Copy</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingCase({ ...tc })}
                        className="px-2.5 py-1.5 text-[11px] font-medium rounded-md border border-slate-200 dark:border-[#292E3A] text-blue-700 dark:text-[#A18BFF] hover:bg-blue-50 dark:hover:bg-[#1A2030] inline-flex items-center gap-1"
                      >
                        <span className="material-symbols-outlined text-sm">edit</span>
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteTestCase(tc.id)}
                        className="px-2.5 py-1.5 text-[11px] font-medium rounded-md border border-rose-200 dark:border-rose-900/50 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 inline-flex items-center gap-1"
                      >
                        <span className="material-symbols-outlined text-sm">delete</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop & Tablet Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-[#151923] border-b border-slate-200 dark:border-[#292E3A] text-slate-600 dark:text-[#C9D2DC] font-mono text-[11px] uppercase">
                <tr>
                  <th className="py-3 px-4 w-32">Test Case</th>
                  <th className="py-3 px-4 w-28">Category</th>
                  <th className="py-3 px-4">Input</th>
                  <th className="py-3 px-4">Expected Output</th>
                  <th className="py-3 px-4 w-28">Status</th>
                  <th className="py-3 px-4 text-right w-24">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#292E3A]">
                {displayCases.map((tc) => {
                  const isUnverified = tc.is_valid === false || tc.expected_output?.includes('UNVERIFIED');
                  const cat = tc.category?.toLowerCase();
                  const badgeColor =
                    cat === 'boundary'
                      ? 'bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800'
                      : cat === 'edge'
                      ? 'bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800'
                      : cat === 'invalid'
                      ? 'bg-rose-50 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800'
                      : cat === 'random'
                      ? 'bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 border-teal-200 dark:border-teal-800'
                      : 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800';

                  return (
                    <tr key={tc.id} className="hover:bg-slate-50/70 dark:hover:bg-[#151923] transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-slate-800 dark:text-[#F4F6FA]">
                        {tc.id}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold border ${badgeColor}`}
                        >
                          {tc.category}
                        </span>
                      </td>
                      <td className="py-3 px-4 align-top font-mono text-slate-800 dark:text-[#F4F6FA]">
                        <OutputDisplayCell
                          value={tc.input}
                          placeholder="(empty input)"
                          variant="neutral"
                          label="Input"
                        />
                        {tc.validation_status === 'INVALID_INPUT' && (
                          <div className="mt-1 text-[10px] text-rose-600 dark:text-rose-400 font-sans font-medium flex items-center gap-1">
                            <span className="material-symbols-outlined text-xs">gpp_bad</span>
                            <span>{tc.validation_message || 'Structural input rejected'}</span>
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 align-top font-mono">
                        <OutputDisplayCell
                          value={tc.validation_status === 'INVALID_INPUT' ? '(Invalid input rejected)' : tc.expected_output}
                          placeholder="(empty output)"
                          variant={tc.validation_status === 'INVALID_INPUT' ? 'error' : isUnverified ? 'warning' : 'success'}
                          label="Expected Output"
                        />
                      </td>
                      <td className="py-3 px-4">
                        {tc.validation_status === 'INVALID_INPUT' ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-rose-100 dark:bg-rose-900/40 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-700/60 inline-flex items-center gap-1" title={tc.validation_message || 'Input failed structural validation.'}>
                            <span className="material-symbols-outlined text-[12px]">gpp_bad</span>
                            <span>Invalid Input</span>
                          </span>
                        ) : isUnverified ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700/60 inline-flex items-center gap-1">
                            <span className="material-symbols-outlined text-[12px]">help_outline</span>
                            <span>Unverified</span>
                          </span>
                        ) : tc.reference_verified ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-blue-50 dark:bg-[#1A2030] text-[#004AC6] dark:text-[#8A6BFF] border border-blue-200 dark:border-[#292E3A] inline-flex items-center gap-1" title={`Verified via trusted ${tc.verified_by_language || 'custom'} reference solution`}>
                            <span className="material-symbols-outlined text-[12px]">verified</span>
                            <span>Verified (Ref)</span>
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-emerald-50 dark:bg-[#0E1E17] text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 inline-flex items-center gap-1">
                            <span className="material-symbols-outlined text-[12px]">check_circle</span>
                            <span>Verified</span>
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right space-x-1 whitespace-nowrap">
                        <button
                          onClick={() => handleCopyCase(tc)}
                          title="Copy test case"
                          className="p-1 text-slate-400 hover:text-slate-800 dark:hover:text-[#F4F6FA] rounded hover:bg-slate-100 dark:hover:bg-[#292E3A] cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-sm">content_copy</span>
                        </button>
                        <button
                          onClick={() => setEditingCase({ ...tc })}
                          title="Edit test case"
                          className="p-1 text-slate-400 hover:text-blue-600 dark:hover:text-[#8A6BFF] rounded hover:bg-blue-50 dark:hover:bg-[#1A2030] cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-sm">edit</span>
                        </button>
                        <button
                          onClick={() => deleteTestCase(tc.id)}
                          title="Delete test case"
                          className="p-1 text-slate-400 hover:text-rose-600 rounded hover:bg-rose-50 dark:hover:bg-rose-950 cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-sm">delete</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          </>
        )}

        {/* Footer info bar */}
        <div className="px-4 py-2.5 bg-slate-50 dark:bg-[#151923] border-t border-slate-200 dark:border-[#292E3A] text-[11px] font-mono text-slate-500 dark:text-[#C9D2DC] flex items-center justify-between">
          <span>{displayCases.length} test vectors displayed</span>
          <span>Encoding: UTF-8 • RFC 4180 Compliant</span>
        </div>
      </div>

      {/* Export Test Results Section (Step 7) */}
      <ExportTestResults />

      {/* Edit Test Case Modal */}
      {editingCase && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <form
            onSubmit={handleSaveEdit}
            className="bg-white dark:bg-[#11141D] rounded-xl shadow-xl max-w-lg w-full border border-slate-200 dark:border-[#292E3A] overflow-hidden flex flex-col"
          >
            <div className="px-5 py-3.5 bg-slate-50 dark:bg-[#151923] border-b border-slate-200 dark:border-[#292E3A] flex items-center justify-between">
              <span className="font-bold text-xs font-mono text-slate-800 dark:text-[#F4F6FA]">
                Edit Test Case: {editingCase.id}
              </span>
              <button
                type="button"
                onClick={() => setEditingCase(null)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-[#F4F6FA]"
              >
                <span className="material-symbols-outlined text-lg">close</span>
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div>
                <label className="font-bold text-slate-700 dark:text-[#C9D2DC] block mb-1 font-mono uppercase text-[10px]">
                  Input Vector
                </label>
                <textarea
                  rows={3}
                  value={editingCase.input}
                  onChange={(e) =>
                    setEditingCase({ ...editingCase, input: e.target.value })
                  }
                  required
                  className="w-full p-2 font-mono text-xs border border-slate-300 dark:border-[#292E3A] bg-white dark:bg-[#171B25] text-slate-900 dark:text-[#F4F6FA] rounded-lg focus:border-[#004AC6]"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-[#C9D2DC] block mb-1 font-mono uppercase text-[10px]">
                  Expected Output
                </label>
                <textarea
                  rows={4}
                  value={editingCase.expected_output}
                  onChange={(e) =>
                    setEditingCase({
                      ...editingCase,
                      expected_output: e.target.value
                    })
                  }
                  required
                  className="w-full p-2 font-mono text-xs border border-slate-300 dark:border-[#292E3A] bg-white dark:bg-[#171B25] text-slate-900 dark:text-[#F4F6FA] rounded-lg focus:border-[#004AC6]"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 dark:text-[#C9D2DC] block mb-1 font-mono uppercase text-[10px]">
                  Explanation / Invariant
                </label>
                <textarea
                  rows={2}
                  value={editingCase.explanation}
                  onChange={(e) =>
                    setEditingCase({
                      ...editingCase,
                      explanation: e.target.value
                    })
                  }
                  className="w-full p-2 text-xs border border-slate-300 dark:border-[#292E3A] bg-white dark:bg-[#171B25] text-slate-900 dark:text-[#F4F6FA] rounded-lg focus:border-[#004AC6]"
                />
              </div>
            </div>

            <div className="px-5 py-3 bg-slate-50 dark:bg-[#151923] border-t border-slate-200 dark:border-[#292E3A] flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditingCase(null)}
                className="px-3 py-1.5 text-xs text-slate-600 dark:text-[#C9D2DC] hover:bg-slate-200 dark:hover:bg-[#292E3A] rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 text-xs font-semibold bg-[#004AC6] dark:bg-[#8A6BFF] text-white rounded-lg hover:bg-blue-700 dark:hover:bg-[#7857e6] cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default TestCaseViewer;
