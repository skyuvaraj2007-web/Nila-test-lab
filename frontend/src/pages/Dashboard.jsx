import React, { useRef, useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import dbService from '../services/db';

const EXAMPLE_PROBLEMS = [
  {
    title: 'Two Sum Problem',
    statement: `Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.
You may assume that each input would have exactly one solution, and you may not use the same element twice.

Input Format:
Line 1: An integer N representing the array size
Line 2: N space-separated integers representing the array
Line 3: An integer target

Output Format:
Two space-separated indices [i, j]

Constraints:
2 <= nums.length <= 10^4
-10^9 <= nums[i] <= 10^9
-10^9 <= target <= 10^9`,
    language: 'python'
  },
  {
    title: 'Sliding Window Maximum',
    statement: `Given an array of integers nums and a sliding window size k, find the maximum average value of any contiguous subarray of length k.

Input Format:
Line 1: Space-separated integers representing array nums
Line 2: An integer k representing window size

Output Format:
A floating point number representing maximum average rounded to 5 decimal places.

Constraints:
1 <= k <= nums.length <= 10^5
-10^4 <= nums[i] <= 10^4`,
    language: 'python'
  },
  {
    title: 'Factorial of a Number',
    statement: `Given a non-negative integer n, compute and return the factorial of n (n!).

Input Format:
A single non-negative integer n

Output Format:
An integer representing n!

Constraints:
0 <= n <= 20`,
    language: 'python'
  },
  {
    title: 'Palindrome Number',
    statement: `Given an integer x, return true if x is a palindrome, and false otherwise.

Input Format:
An integer x

Output Format:
true or false

Constraints:
-2^31 <= x <= 2^31 - 1`,
    language: 'python'
  }
];

export const Dashboard = () => {
  const {
    statement,
    setStatement,
    setTitle,
    selectedLanguage,
    setSelectedLanguage,
    languages,
    analyzeProblem,
    uploadDocument,
    resetProblemState,
    loadExerciseFromHistory,
    isAnalyzing,
    isUploading,
    navigate,
    theme,
    setTheme
  } = useApp();

  const fileInputRef = useRef(null);
  const textareaRef = useRef(null);
  const [recentExercises, setRecentExercises] = useState([]);

  useEffect(() => {
    let mounted = true;
    dbService.getAllExercises().then((list) => {
      if (mounted && Array.isArray(list)) {
        setRecentExercises(list.slice(0, 4));
      }
    }).catch(() => {});
    return () => { mounted = false; };
  }, []);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (file) {
      await uploadDocument(file);
      e.target.value = '';
    }
  };

  const handleClear = () => {
    if (resetProblemState) resetProblemState();
    setStatement('');
    if (setTitle) setTitle('');
    if (textareaRef.current) textareaRef.current.focus();
  };

  const loadExample = (example) => {
    if (resetProblemState) resetProblemState();
    setStatement(example.statement);
    if (setTitle) setTitle(example.title || '');
    if (example.language) setSelectedLanguage(example.language);
  };

  return (
    <div className="space-y-4 sm:space-y-6 max-w-6xl mx-auto">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 sm:pb-4 border-b border-slate-200 dark:border-[#292E3A]">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-white border border-slate-200 dark:border-[#292E3A] p-0.5 flex items-center justify-center shrink-0 shadow-xs overflow-hidden">
            <img
              src="/nila_logo.jpg"
              alt="Nila TestLab AI Logo"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mb-0.5">
              <h1 className="text-lg sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-[#F4F6FA]">
                Nila TestLab AI
              </h1>
              <span className="px-1.5 sm:px-2 py-0.5 text-[10px] sm:text-xs font-mono font-semibold bg-blue-100 dark:bg-[#171B25] text-[#004AC6] dark:text-[#8A6BFF] border border-blue-200 dark:border-[#292E3A] rounded-md">
                v2.4.0
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-slate-500 dark:text-[#C9D2DC] leading-snug">
              Deterministic Academic Testing &amp; Reference-Verified Test Suite Platform
            </p>
          </div>
        </div>

        {/* Dashboard Theme Switcher */}
        <div
          id="dashboard-theme-switcher"
          className="inline-flex items-center p-0.5 rounded-xl bg-slate-100 dark:bg-[#171B25] border border-slate-200 dark:border-[#292E3A] shadow-xs self-start sm:self-auto shrink-0 max-w-full"
          role="group"
          aria-label="Color Theme Selection"
        >
          <button
            id="dashboard-theme-light-btn"
            type="button"
            onClick={() => setTheme('light')}
            className={`flex items-center gap-1 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold whitespace-nowrap transition-all duration-150 ${
              theme === 'light'
                ? 'bg-white text-slate-900 shadow-xs border border-slate-200/80 ring-1 ring-slate-900/5'
                : 'text-slate-500 hover:text-slate-800 dark:text-[#C9D2DC] dark:hover:text-[#F4F6FA]'
            }`}
            aria-pressed={theme === 'light'}
            title="Activate Light Mode"
          >
            <span className="material-symbols-outlined text-sm sm:text-base">light_mode</span>
            <span>Light Mode</span>
          </button>
          <button
            id="dashboard-theme-dark-btn"
            type="button"
            onClick={() => setTheme('dark')}
            className={`flex items-center gap-1 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold whitespace-nowrap transition-all duration-150 ${
              theme === 'dark'
                ? 'bg-[#8A6BFF] text-white shadow-xs font-semibold'
                : 'text-slate-500 hover:text-slate-800 dark:text-[#C9D2DC] dark:hover:text-[#F4F6FA]'
            }`}
            aria-pressed={theme === 'dark'}
            title="Activate Dark Mode"
          >
            <span className="material-symbols-outlined text-sm sm:text-base">dark_mode</span>
            <span>Dark Mode</span>
          </button>
        </div>
      </div>

      {/* Main Welcome Hero Section */}
      <div className="bg-gradient-to-r from-blue-50/70 via-white to-slate-50 dark:from-[#11141D] dark:via-[#151923] dark:to-[#11141D] rounded-2xl border border-slate-200 dark:border-[#292E3A] p-4 sm:p-7 shadow-xs">
        <div className="max-w-3xl space-y-2.5 sm:space-y-3">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-blue-100 dark:bg-[#8A6BFF]/20 text-[#004AC6] dark:text-[#A18BFF] text-[10px] sm:text-xs font-mono font-bold uppercase tracking-wider">
            <span className="material-symbols-outlined text-sm shrink-0">verified</span>
            <span>Normal Mode • Reference Verified</span>
          </div>

          <h2 className="text-lg sm:text-2xl font-bold text-slate-900 dark:text-[#F4F6FA] tracking-tight leading-snug">
            Academic Test Case Synthesis &amp; Code Verification
          </h2>

          <p className="text-xs sm:text-sm text-slate-600 dark:text-[#C9D2DC] leading-relaxed">
            Nila TestLab provides an end-to-end deterministic workflow for computer science students and educators.
            Define your exercise, parse grammar and invariant bounds, synthesize structural test vectors, and establish verified expected outputs using your trusted client-side reference solution in WebAssembly.
          </p>

          <div className="pt-2 sm:pt-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3">
            <button
              id="btn-create-new-exercise"
              type="button"
              onClick={() => navigate('lab-exercise')}
              className="w-full sm:w-auto px-5 py-2.5 text-xs font-bold uppercase tracking-wider bg-[#004AC6] dark:bg-[#8A6BFF] hover:bg-blue-700 dark:hover:bg-[#A18BFF] text-white rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
            >
              <span className="material-symbols-outlined text-base">add_circle</span>
              <span>Create New Lab Exercise</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('history')}
              className="w-full sm:w-auto px-5 py-2.5 text-xs font-semibold bg-white dark:bg-[#171B25] hover:bg-slate-100 dark:hover:bg-[#1F2536] text-slate-700 dark:text-[#C9D2DC] border border-slate-200 dark:border-[#292E3A] rounded-xl shadow-xs transition-all flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-base">history</span>
              <span>View Saved History</span>
            </button>
          </div>
        </div>
      </div>

      {/* Quick Problem Entry Card */}
      <div className="bg-white dark:bg-[#11141D] rounded-xl border border-slate-200 dark:border-[#292E3A] shadow-xs overflow-hidden">
        {/* Card Header Strip */}
        <div className="px-3.5 sm:px-5 py-3 bg-slate-50 dark:bg-[#151923] border-b border-slate-200 dark:border-[#292E3A] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 min-w-0">
            <label className="text-[11px] sm:text-xs font-bold text-slate-700 dark:text-[#C9D2DC] uppercase tracking-wider font-mono flex items-center gap-1.5 shrink-0">
              <span className="material-symbols-outlined text-sm text-[#004AC6] dark:text-[#8A6BFF]">terminal</span>
              <span>Quick Problem Entry</span>
            </label>
            <span className="hidden sm:inline text-slate-300 dark:text-[#292E3A]">|</span>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <label className="text-xs text-slate-500 dark:text-[#C9D2DC] shrink-0">Language:</label>
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className="flex-1 sm:flex-none min-w-0 max-w-full text-xs font-mono font-medium bg-white dark:bg-[#171B25] border border-slate-300 dark:border-[#292E3A] rounded-md px-2.5 py-1 text-slate-800 dark:text-[#F4F6FA] focus:outline-none focus:ring-1 focus:ring-[#004AC6] dark:focus:ring-[#8A6BFF]"
              >
                {languages.map((lang) => (
                  <option key={lang.id} value={lang.id}>
                    {lang.name} ({lang.compiler})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3 text-[11px] sm:text-xs font-mono text-slate-500 dark:text-[#C9D2DC]">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>Normal Mode Active</span>
            </span>
            <span className="text-slate-300 dark:text-[#292E3A]">|</span>
            <span>{statement.length} chars</span>
          </div>
        </div>

        {/* Textarea */}
        <div className="p-3.5 sm:p-5">
          <textarea
            id="dashboard-statement-textarea"
            ref={textareaRef}
            rows={7}
            value={statement}
            onChange={(e) => setStatement(e.target.value)}
            placeholder="Paste your programming problem statement here...

Example:
Given an array of integers nums and an integer k, return the maximum average of any contiguous subarray of size k.

Input Format:
Line 1: Space-separated integers representing nums
Line 2: An integer k representing window size

Constraints:
1 <= k <= nums.length <= 10^5"
            className="w-full p-3 font-mono text-xs text-slate-800 dark:text-[#F4F6FA] placeholder:text-slate-400 dark:placeholder-[#64748B] bg-white dark:bg-[#171B25] rounded-lg border border-slate-200 dark:border-[#292E3A] focus:border-[#004AC6] dark:focus:border-[#8A6BFF] focus:outline-none focus:ring-2 focus:ring-blue-100 dark:focus:ring-[#8A6BFF]/20 transition-all resize-y leading-relaxed"
          />
        </div>

        {/* Toolbar & Action Footer */}
        <div className="px-5 py-3.5 bg-slate-50 dark:bg-[#151923] border-t border-slate-200 dark:border-[#292E3A] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept=".txt,.pdf,.png,.jpg,.jpeg,.py,.cpp,.java,.c,.js,.ts"
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="px-3 py-1.5 text-xs font-medium bg-white dark:bg-[#171B25] border border-slate-200 dark:border-[#292E3A] text-slate-700 dark:text-[#C9D2DC] rounded-md hover:bg-slate-100 dark:hover:bg-[#1C212E] transition-colors flex items-center gap-1.5"
              title="Upload question as PDF, Image or Source file"
            >
              <span className="material-symbols-outlined text-sm text-slate-500 dark:text-[#C9D2DC]">
                {isUploading ? 'progress_activity' : 'upload_file'}
              </span>
              <span>{isUploading ? 'Extracting...' : 'Upload File'}</span>
            </button>

            <button
              type="button"
              onClick={handleClear}
              disabled={!statement}
              className="px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-[#C9D2DC] hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-md transition-colors flex items-center gap-1.5 disabled:opacity-40 disabled:pointer-events-none"
              title="Clear input"
            >
              <span className="material-symbols-outlined text-sm">delete_sweep</span>
              <span>Clear</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate('lab-exercise')}
              className="px-4 py-2 text-xs font-semibold bg-white dark:bg-[#171B25] border border-slate-200 dark:border-[#292E3A] text-slate-700 dark:text-[#C9D2DC] rounded-lg hover:bg-slate-100 dark:hover:bg-[#1F2536] transition-colors"
            >
              Structured Form View
            </button>

            <button
              id="btn-analyze-question"
              type="button"
              onClick={() => analyzeProblem()}
              disabled={isAnalyzing || !statement.trim()}
              className="px-5 py-2 text-xs font-semibold bg-[#004AC6] dark:bg-[#8A6BFF] text-white rounded-lg hover:bg-blue-700 dark:hover:bg-[#A18BFF] active:scale-[0.98] transition-all flex items-center gap-2 shadow-xs disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
            >
              {isAnalyzing ? (
                <>
                  <span className="material-symbols-outlined text-sm animate-spin">progress_activity</span>
                  <span>Parsing AST Invariants...</span>
                </>
              ) : (
                <>
                  <span>Analyze Question</span>
                  <span className="material-symbols-outlined text-sm">arrow_forward</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Supported Programming Languages Grid */}
      <div className="bg-white dark:bg-[#11141D] rounded-xl border border-slate-200 dark:border-[#292E3A] p-5 shadow-xs">
        <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100 dark:border-[#292E3A]">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-base text-[#004AC6] dark:text-[#8A6BFF]">code_blocks</span>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-[#C9D2DC] font-mono">
              Supported Programming Languages &amp; WebAssembly Engines
            </h2>
          </div>
          <span className="text-[11px] font-mono text-slate-400 dark:text-[#C9D2DC]/60">7 Native Runtimes</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
          {languages.map((lang) => (
            <div
              key={lang.id}
              className="p-3 rounded-lg border border-slate-200 dark:border-[#292E3A] bg-slate-50/60 dark:bg-[#151923] flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-slate-800 dark:text-[#F4F6FA]">{lang.name}</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                </div>
                <div className="text-[10px] font-mono text-slate-500 dark:text-[#C9D2DC] truncate" title={lang.version || lang.compiler}>
                  {lang.version || lang.compiler}
                </div>
              </div>
              <div className="mt-2 text-[9px] font-mono font-bold uppercase text-[#004AC6] dark:text-[#8A6BFF]">
                {lang.engine || 'WASM RUNTIME'}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Two Column Section: Recent Exercises + Quick Templates */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Exercises */}
        <div className="bg-white dark:bg-[#11141D] rounded-xl border border-slate-200 dark:border-[#292E3A] p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-100 dark:border-[#292E3A]">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-base text-[#004AC6] dark:text-[#8A6BFF]">history</span>
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-[#C9D2DC] font-mono">
                  Recent Lab Exercises
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('history')}
                className="text-[11px] text-[#004AC6] dark:text-[#8A6BFF] hover:underline font-semibold"
              >
                View All
              </button>
            </div>

            {recentExercises.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-500 dark:text-[#C9D2DC]/60">
                No saved exercises yet in local browser storage.
                <button
                  type="button"
                  onClick={() => navigate('lab-exercise')}
                  className="block mx-auto mt-2 text-[#004AC6] dark:text-[#8A6BFF] font-semibold hover:underline"
                >
                  Create your first exercise
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {recentExercises.map((ex) => (
                  <div
                    key={ex.id}
                    onClick={() => loadExerciseFromHistory(ex)}
                    className="p-3 rounded-lg border border-slate-100 dark:border-[#292E3A] bg-slate-50/50 dark:bg-[#151923] hover:border-blue-300 dark:hover:border-[#8A6BFF] transition-all cursor-pointer flex items-center justify-between"
                  >
                    <div>
                      <div className="text-xs font-bold text-slate-800 dark:text-[#F4F6FA] line-clamp-1">
                        {ex.title || 'Untitled Exercise'}
                      </div>
                      <div className="text-[10px] font-mono text-slate-400 dark:text-[#C9D2DC]/60">
                        {ex.language?.toUpperCase()} • {ex.test_cases?.length || 0} Test Cases
                      </div>
                    </div>
                    <span className="material-symbols-outlined text-sm text-slate-400 dark:text-[#C9D2DC]">
                      arrow_forward
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Quick Test Templates */}
        <div className="bg-white dark:bg-[#11141D] rounded-xl border border-slate-200 dark:border-[#292E3A] p-5 shadow-xs">
          <div className="flex items-center gap-2 mb-3 pb-2 border-b border-slate-100 dark:border-[#292E3A]">
            <span className="material-symbols-outlined text-base text-[#004AC6] dark:text-[#8A6BFF]">lightbulb</span>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-[#C9D2DC] font-mono">
              Quick Test Templates
            </h2>
            <span className="text-[11px] text-slate-400 dark:text-[#C9D2DC]/60">— Click to populate</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {EXAMPLE_PROBLEMS.map((example, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => loadExample(example)}
                className="text-left p-3 rounded-lg border border-slate-200 dark:border-[#292E3A] bg-white dark:bg-[#151923] hover:border-blue-300 dark:hover:border-[#8A6BFF] hover:bg-blue-50/30 dark:hover:bg-[#8A6BFF]/10 transition-all group"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-slate-800 dark:text-[#F4F6FA] group-hover:text-[#004AC6] dark:group-hover:text-[#8A6BFF]">
                    {example.title}
                  </span>
                  <span className="material-symbols-outlined text-xs text-slate-400 group-hover:text-[#004AC6] dark:group-hover:text-[#8A6BFF]">
                    arrow_outward
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-[#C9D2DC] line-clamp-2 leading-relaxed">
                  {example.statement.split('\n')[0]}
                </p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
