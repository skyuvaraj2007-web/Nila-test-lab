import React, { useMemo, useRef } from 'react';
import { useApp } from '../context/AppContext';

export const CodePlayground = () => {
  const {
    code,
    setCode,
    stdin,
    setStdin,
    stdout,
    setStdout,
    selectedLanguage,
    setSelectedLanguage,
    languages,
    executionDetails,
    isExecutingCode,
    runPlaygroundCode,
    navigate,
    addToast,
    currentQuestionKey,
    getApprovedReferenceSolution,
    syncApprovedReferenceSolution,
    activeSolutionMode,
    setActiveSolutionMode,
    switchToStudentSubmission
  } = useApp();

  const textareaRef = useRef(null);

  const currentLangObj = useMemo(
    () => languages.find((l) => l.id === selectedLanguage) || { name: 'Python 3', extension: '.py' },
    [languages, selectedLanguage]
  );

  const approvedSolution = getApprovedReferenceSolution(currentQuestionKey, selectedLanguage);

  // Check runtime availability dynamically from registry
  const isRuntimeAvailable = useMemo(() => {
    return currentLangObj?.status === 'AVAILABLE';
  }, [currentLangObj]);

  // Compute line numbers gutter
  const lineNumbers = useMemo(() => {
    const lines = (code || '').split('\n').length;
    return Array.from({ length: Math.max(1, lines) }, (_, i) => i + 1);
  }, [code]);

  // Support Tab key indentation inside textarea
  const handleKeyDown = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = e.target.selectionStart;
      const end = e.target.selectionEnd;
      const newCode = code.substring(0, start) + '    ' + code.substring(end);
      handleCodeChange(newCode);
      setTimeout(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = textareaRef.current.selectionEnd = start + 4;
        }
      }, 0);
    }
  };

  const handleCodeChange = (newCode) => {
    if (activeSolutionMode === 'reference' && approvedSolution && newCode !== approvedSolution.code) {
      setActiveSolutionMode('student');
      addToast('Switched to Student Submission mode (approved reference solution preserved).', 'info');
    }
    setCode(newCode);
  };

  const handleResetToTemplate = () => {
    const tmpl = currentLangObj?.template || currentLangObj?.default_template;
    if (tmpl) {
      setActiveSolutionMode('student');
      setCode(tmpl);
      addToast(`Reset code to ${currentLangObj.name} template.`, 'info');
    }
  };

  const handleClear = () => {
    setActiveSolutionMode('student');
    setCode('');
    setStdin('');
    setStdout('');
    addToast('Cleared code playground.', 'info');
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(code);
    addToast('Code copied to clipboard.', 'info');
  };

  const handleRunCode = async () => {
    await runPlaygroundCode(stdin);
  };

  const handleRunTestHarness = () => {
    if (approvedSolution && activeSolutionMode === 'reference') {
      syncApprovedReferenceSolution(selectedLanguage);
    }
    navigate('test-execution');
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 text-xs font-mono font-bold bg-slate-100 text-slate-700 rounded">
              Workspace / Runner
            </span>
            <span className="text-slate-400">|</span>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Code Playground</h1>
          </div>
          <p className="text-sm text-slate-500">
            Algorithmic scratchpad and solution authoring with multi-language compiler syntax.
          </p>
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Language Selector */}
          <select
            id="playground-language-select"
            value={selectedLanguage}
            onChange={(e) => setSelectedLanguage(e.target.value)}
            className="px-3 py-1.5 text-xs font-mono font-medium rounded-lg border border-slate-300 bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#004AC6]"
          >
            {languages.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name} {l.status === 'AVAILABLE' ? '✓ [AVAILABLE]' : '✗ [MISSING]'}
              </option>
            ))}
          </select>

          <button
            onClick={handleResetToTemplate}
            title="Reset to boilerplate template"
            className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors flex items-center gap-1"
          >
            <span className="material-symbols-outlined text-sm">restart_alt</span>
            <span>Reset</span>
          </button>

          <button
            onClick={handleClear}
            title="Clear editor and terminal"
            className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 bg-white text-slate-700 hover:text-rose-600 hover:bg-rose-50 transition-colors flex items-center gap-1"
          >
            <span className="material-symbols-outlined text-sm">delete_outline</span>
            <span>Clear</span>
          </button>

          <button
            id="btn-playground-run-harness"
            onClick={handleRunTestHarness}
            className="px-4 py-1.5 text-xs font-semibold bg-[#004AC6] text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <span>Run Test Harness</span>
            <span className="material-symbols-outlined text-sm">play_circle</span>
          </button>
        </div>
      </div>

      {/* Synchronization & Solution Source Selector Banner */}
      {approvedSolution && (
        <div id="reference-sync-banner" className="p-3.5 rounded-xl border bg-emerald-50/90 dark:bg-[#0D1F17] border-emerald-300 dark:border-emerald-700/60 text-emerald-950 dark:text-emerald-200 flex flex-wrap items-center justify-between gap-3 text-xs shadow-xs">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-lg text-emerald-600 dark:text-emerald-400">verified</span>
            <div>
              <span className="font-bold">Approved Reference Solution Synchronized:</span>{' '}
              <span className="font-mono uppercase">{approvedSolution.language}</span> ({approvedSolution.testCaseCount || approvedSolution.approvedTestCaseIds?.length || 0} test cases verified)
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold text-slate-600 dark:text-[#C9D2DC]">Active Solution in Editor:</span>
            <div className="inline-flex rounded-lg p-0.5 bg-emerald-200/50 dark:bg-[#152E23] border border-emerald-300/80 dark:border-emerald-600/40">
              <button
                id="btn-switch-to-reference"
                type="button"
                onClick={() => syncApprovedReferenceSolution(selectedLanguage)}
                className={`px-2.5 py-1 text-xs rounded-md font-medium transition-colors cursor-pointer ${
                  activeSolutionMode === 'reference'
                    ? 'bg-emerald-600 text-white font-bold shadow-xs'
                    : 'text-emerald-900 dark:text-emerald-300 hover:bg-emerald-300/40'
                }`}
              >
                ★ Approved Reference Solution
              </button>
              <button
                id="btn-switch-to-student"
                type="button"
                onClick={switchToStudentSubmission}
                className={`px-2.5 py-1 text-xs rounded-md font-medium transition-colors cursor-pointer ${
                  activeSolutionMode === 'student'
                    ? 'bg-[#004AC6] text-white font-bold shadow-xs'
                    : 'text-emerald-900 dark:text-emerald-300 hover:bg-emerald-300/40'
                }`}
              >
                ✏️ Student Submission
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Security Advisory / Compiler Availability Callout */}
      <div className={`p-3.5 rounded-xl border text-xs flex items-start gap-3 ${
        isRuntimeAvailable
          ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
          : 'bg-amber-50/80 border-amber-200 text-amber-950'
      }`}>
        <span className={`material-symbols-outlined text-lg shrink-0 mt-0.5 ${
          isRuntimeAvailable ? 'text-emerald-600' : 'text-amber-600'
        }`}>
          {isRuntimeAvailable ? 'verified_user' : 'warning'}
        </span>
        <div className="flex-1 leading-relaxed">
          <div className="font-bold flex items-center gap-2 mb-0.5">
            <span>Browser WebAssembly Sandbox:</span>
            <span className={`px-2 py-0.2 font-mono text-[11px] rounded ${
              isRuntimeAvailable ? 'bg-emerald-200 text-emerald-800' : 'bg-amber-200 text-amber-900'
            }`}>
              {isRuntimeAvailable ? 'Browser WASM Active' : 'Browser WASM Unavailable'}
            </span>
          </div>
          {isRuntimeAvailable ? (
            <span>
              Direct code execution runs client-side inside the browser sandbox using genuine WebAssembly / isolated Web Worker.
              Zero backend host subprocesses • Zero external paid APIs.
              Runtime: <strong>{currentLangObj.compiler_version || currentLangObj.version || currentLangObj.engine}</strong>.
            </span>
          ) : (
            <div className="space-y-1">
              <div>
                A client-side WebAssembly runtime is not available for <strong>{currentLangObj.name}</strong> in this browser.
                Local compiler installation and external API execution are disabled per security policy.
                Submitting code in this language will report accurate notices and will <strong>never fake a PASS</strong>.
              </div>
              {currentLangObj.install_guide && (
                <div className="font-mono text-[11px] text-amber-800 bg-amber-100/60 p-1.5 rounded mt-1">
                  Notice: {currentLangObj.install_guide}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Split Editor & Terminal Layout (7-col / 5-col) */}
      <div className="grid grid-cols-12 gap-5">
        {/* Left: Code Editor (7-col) */}
        <div className="col-span-12 lg:col-span-7 bg-[#0f172a] dark:bg-[#0B0D13] rounded-xl border border-slate-800 dark:border-[#292E3A] shadow-sm overflow-hidden flex flex-col min-h-[340px] sm:min-h-[440px] lg:min-h-[500px] min-w-0">
          {/* Chrome Top Bar */}
          <div className="px-4 py-2 bg-slate-900 dark:bg-[#11141D] border-b border-slate-800 dark:border-[#292E3A] flex items-center justify-between">
            <div className="flex items-center gap-3">
              {/* Mock Window Dots */}
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80"></span>
              </div>
              {/* File Tab */}
              <span className="px-2.5 py-1 text-xs font-mono font-medium bg-slate-800 dark:bg-[#151923] text-slate-200 dark:text-[#F4F6FA] border border-transparent dark:border-[#292E3A] rounded flex items-center gap-1.5">
                <span className="material-symbols-outlined text-xs text-blue-400 dark:text-[#8A6BFF]">code</span>
                <span>solution{currentLangObj.extension ? `.${currentLangObj.extension}` : '.py'}</span>
              </span>
            </div>

            <div className="flex items-center gap-3 text-[11px] font-mono text-slate-400 dark:text-[#C9D2DC]">
              <button
                onClick={handleCopyCode}
                className="hover:text-slate-200 dark:hover:text-[#F4F6FA] flex items-center gap-1"
                title="Copy code"
              >
                <span className="material-symbols-outlined text-xs">content_copy</span>
                <span>Copy</span>
              </button>
              <span>UTF-8</span>
            </div>
          </div>

          {/* Editor Body with Gutter */}
          <div className="flex-1 flex overflow-hidden font-mono text-xs leading-relaxed">
            {/* Line Numbers Gutter */}
            <div className="w-12 py-3 bg-slate-900/60 dark:bg-[#0B0D13] select-none text-slate-600 dark:text-[#C9D2DC]/40 text-right pr-3 font-mono border-r border-slate-800 dark:border-[#292E3A]">
              {lineNumbers.map((num) => (
                <div key={num} className="leading-6">
                  {num}
                </div>
              ))}
            </div>

            {/* Code Textarea */}
            <textarea
              id="playground-code-textarea"
              ref={textareaRef}
              value={code}
              onChange={(e) => handleCodeChange(e.target.value)}
              onKeyDown={handleKeyDown}
              spellCheck="false"
              wrap="off"
              placeholder="# Write or paste your solution here..."
              className="flex-1 min-w-0 p-3 bg-transparent text-slate-100 dark:text-[#F4F6FA] resize-none focus:outline-none font-mono text-xs leading-6 overflow-x-auto whitespace-pre selection:bg-blue-600/40 dark:selection:bg-[#8A6BFF]/40 dark:caret-[#8A6BFF]"
            />
          </div>

          {/* Editor Status Footer */}
          <div className="px-4 py-1.5 bg-slate-900/80 dark:bg-[#11141D] border-t border-slate-800 dark:border-[#292E3A] text-[10px] font-mono text-slate-400 dark:text-[#C9D2DC] flex items-center justify-between">
            <span>{code.length} characters • {lineNumbers.length} lines</span>
            <span>Spaces: 4</span>
          </div>
        </div>

        {/* Right: STDIN & Runner Terminal (5-col) */}
        <div className="col-span-12 lg:col-span-5 flex flex-col gap-4">
          {/* STDIN Input Panel */}
          <div className="bg-white dark:bg-[#11141D] rounded-xl border border-slate-200 dark:border-[#292E3A] p-4 shadow-xs flex flex-col">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-[#C9D2DC] font-mono flex items-center gap-1.5">
                <span className="material-symbols-outlined text-sm text-slate-500 dark:text-[#C9D2DC]">input</span>
                <span>Standard Input (STDIN)</span>
              </label>
              <button
                onClick={() => setStdin('')}
                className="text-[11px] text-slate-400 dark:text-[#C9D2DC]/60 hover:text-slate-700 dark:hover:text-[#F4F6FA]"
              >
                Clear
              </button>
            </div>
            <textarea
              rows={4}
              value={stdin}
              onChange={(e) => setStdin(e.target.value)}
              placeholder="Provide standard input lines for manual testing..."
              className="w-full p-2.5 font-mono text-xs text-slate-800 dark:text-[#F4F6FA] bg-slate-50 dark:bg-[#171B25] rounded-lg border border-slate-300 dark:border-[#292E3A] focus:outline-none focus:border-[#004AC6] dark:focus:border-[#8A6BFF]"
            />
          </div>

          {/* STDOUT Terminal Display */}
          <div className="bg-slate-950 dark:bg-[#06070B] rounded-xl border border-slate-800 dark:border-[#292E3A] p-4 shadow-xs flex-1 flex flex-col text-slate-100 dark:text-[#F4F6FA] min-h-[220px]">
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800 dark:border-[#292E3A] text-xs font-mono">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-sm text-emerald-400">terminal</span>
                <span className="text-slate-300 dark:text-[#C9D2DC]">Console Output</span>
                {executionDetails && (
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    executionDetails.status === 'SUCCESS'
                      ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                      : executionDetails.status === 'COMPILATION_ERROR'
                      ? 'bg-rose-950 text-rose-300 border border-rose-800'
                      : executionDetails.status === 'RUNTIME_ERROR'
                      ? 'bg-purple-950 text-purple-300 border border-purple-800'
                      : executionDetails.status === 'TIME_LIMIT_EXCEEDED'
                      ? 'bg-amber-950 text-amber-300 border border-amber-800'
                      : 'bg-slate-800 text-slate-300'
                  }`}>
                    {executionDetails.status}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3">
                {executionDetails && executionDetails.execution_time_ms > 0 && (
                  <span className="text-[10px] text-slate-500 font-mono">
                    {executionDetails.execution_time_ms}ms
                  </span>
                )}
                <button
                  onClick={() => setStdout('')}
                  className="text-[10px] text-slate-500 dark:text-[#C9D2DC]/60 hover:text-slate-300 dark:hover:text-[#F4F6FA]"
                >
                  Clear
                </button>
              </div>
            </div>

            <div className="flex-1 font-mono text-xs text-slate-300 overflow-y-auto whitespace-pre-wrap leading-relaxed">
              {stdout ? (
                <div className={`${
                  executionDetails?.status === 'COMPILATION_ERROR' || executionDetails?.status === 'RUNTIME_ERROR'
                    ? 'text-rose-400'
                    : 'text-slate-200'
                }`}>
                  {stdout}
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-600 text-center py-6">
                  <span className="material-symbols-outlined text-2xl mb-1 text-slate-700">
                    terminal
                  </span>
                  <span>Click "Run Code" below to compile and execute in the sandbox.</span>
                  <span className="text-[10px] text-slate-600 mt-1">
                    Outputs from STDOUT, STDERR, and exit code will appear here.
                  </span>
                </div>
              )}
            </div>

            {/* Runner Action Strip */}
            <div className="pt-3 mt-2 border-t border-slate-800 flex items-center justify-between">
              <span className="text-[10px] font-mono text-slate-500">
                Sandbox: Browser WebAssembly / Worker (5s limit)
              </span>
              <button
                onClick={handleRunCode}
                disabled={isExecutingCode}
                className={`px-4 py-1.5 text-xs font-semibold rounded-lg text-white flex items-center gap-1.5 transition-colors ${
                  isExecutingCode
                    ? 'bg-blue-800 cursor-wait'
                    : 'bg-[#004AC6] hover:bg-blue-700 shadow-xs'
                }`}
              >
                {isExecutingCode ? (
                  <>
                    <span className="inline-block w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                    <span>Running...</span>
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-sm">play_arrow</span>
                    <span>Run Code</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CodePlayground;
