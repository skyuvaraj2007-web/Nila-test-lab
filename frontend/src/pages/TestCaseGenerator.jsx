import React from 'react';
import { useApp } from '../context/AppContext';

const CATEGORY_METADATA = [
  {
    key: 'basic',
    name: 'Basic Test Cases',
    rule: 'rule: nominal_eval',
    description: 'Standard inputs testing typical values within nominal problem bounds.'
  },
  {
    key: 'boundary',
    name: 'Boundary Test Cases',
    rule: 'rule: limit_constraints',
    description: 'Extreme bounds (N = 1, N = max, minimum and maximum variable constraints).'
  },
  {
    key: 'edge',
    name: 'Edge Test Cases',
    rule: 'rule: singularity_check',
    description: 'Singularities, all identical elements, negative values, sorted and reverse-sorted.'
  },
  {
    key: 'invalid',
    name: 'Invalid Input Test Cases',
    rule: 'rule: defensive_guard',
    description: 'Defensive validation vectors testing bounds violations (when rules defined).'
  },
  {
    key: 'random',
    name: 'Random Test Cases',
    rule: 'rule: pseudo_vector',
    description: 'Deterministic pseudo-random vectors seeded with custom PRNG state.'
  }
];

export const TestCaseGenerator = () => {
  const {
    analysis,
    categoryCounts,
    setCategoryCounts,
    categoriesEnabled,
    setCategoriesEnabled,
    prngSeed,
    setPrngSeed,
    avoidDuplicates,
    setAvoidDuplicates,
    generateTests,
    targetCount,
    setTargetCount,
    isGenerating,
    navigate,
    setIsReferenceModalOpen
  } = useApp();

  const handleStepperChange = (key, delta) => {
    setCategoryCounts((prev) => {
      const current = prev[key] || 0;
      const next = Math.max(0, Math.min(50, current + delta));
      return { ...prev, [key]: next };
    });
  };

  const handleToggleCategory = (key) => {
    setCategoriesEnabled((prev) => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handleToggleAll = (enable) => {
    const updated = {};
    CATEGORY_METADATA.forEach((c) => {
      updated[c.key] = enable;
    });
    setCategoriesEnabled(updated);
  };

  const handleRandomizeSeed = () => {
    const hex = '0x' + Math.floor(Math.random() * 0xffffff).toString(16).toUpperCase().padStart(6, '0');
    setPrngSeed(hex);
  };

  // Compute total enabled vectors
  const totalVectors = CATEGORY_METADATA.reduce((sum, cat) => {
    if (categoriesEnabled[cat.key]) {
      return sum + (categoryCounts[cat.key] || 0);
    }
    return sum;
  }, 0);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200 dark:border-[#292E3A]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 text-xs font-mono font-bold bg-blue-100 dark:bg-[#1A2030] text-[#004AC6] dark:text-[#8A6BFF] rounded">
              Step 3 • Suite Orchestration
            </span>
            <span className="text-slate-400 dark:text-[#292E3A]">|</span>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-[#F4F6FA]">
              Test Case Generator
            </h1>
          </div>
          <p className="text-sm text-slate-500 dark:text-[#C9D2DC]">
            Configure rule-based generation categories, vector limits, and PRNG seeds for Normal Mode synthesis.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Permanent Normal Mode Badge */}
          <div className="px-3 py-1.5 rounded-lg text-xs font-mono border border-blue-200 dark:border-[#292E3A] bg-blue-50 dark:bg-[#1A2030] text-[#004AC6] dark:text-[#8A6BFF] font-semibold flex items-center gap-1.5">
            <span className="material-symbols-outlined text-sm">integration_instructions</span>
            <span>Normal Mode (Reference Verified)</span>
          </div>

          {analysis && (
            <div className="px-3 py-1.5 bg-slate-100 dark:bg-[#171B25] rounded-lg text-xs font-mono text-slate-700 dark:text-[#C9D2DC] border border-slate-200 dark:border-[#292E3A] flex items-center gap-1.5">
              <span className="material-symbols-outlined text-sm text-slate-500 dark:text-[#C9D2DC]/60">tune</span>
              <span>Target: {analysis.problem_type}</span>
            </div>
          )}
        </div>
      </div>

      {/* Advisory if no analysis */}
      {!analysis && (
        <div className="p-4 bg-amber-50 dark:bg-[#1D1711] border border-amber-200 dark:border-amber-700/50 rounded-xl text-xs text-amber-900 dark:text-amber-200 flex items-start gap-3">
          <span className="material-symbols-outlined text-lg text-amber-600 dark:text-amber-400 shrink-0">info</span>
          <div className="flex-1">
            <span className="font-bold block mb-0.5">Analysis Required First</span>
            Please analyze your problem statement before generating test cases so the rule engine can extract variables and bounds.
            <button
              onClick={() => navigate('lab-exercise')}
              className="text-[#004AC6] dark:text-[#8A6BFF] font-semibold underline block mt-1 cursor-pointer"
            >
              Go to Question Entry &rarr;
            </button>
          </div>
        </div>
      )}

      {/* Normal Mode Step 3 Synthesis Advisory */}
      <div className="p-4 bg-blue-50/70 dark:bg-[#111827] border border-blue-200 dark:border-[#292E3A] rounded-xl text-xs text-blue-950 dark:text-[#C9D2DC] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
        <div className="flex items-start gap-3 flex-1 leading-relaxed">
          <span className="material-symbols-outlined text-xl text-[#004AC6] dark:text-[#8A6BFF] shrink-0 mt-0.5">dataset</span>
          <div>
            <span className="font-bold text-sm text-[#004AC6] dark:text-[#8A6BFF] block mb-0.5">
              Step 3: Test Vector Synthesis &amp; Bounds Distribution
            </span>
            <span>
              All input vectors are generated from analyzed variable constraints and grammar rules. In Normal Mode, outputs start as{' '}
              <strong className="font-mono bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300 px-1 py-0.5 rounded">
                UNVERIFIED
              </strong>
              . In Step 4, your Trusted Reference Solution executes in the browser WebAssembly runtime to compute and mark outputs verified.
            </span>
          </div>
        </div>
        <button
          id="btn-open-ref-generator"
          onClick={() => setIsReferenceModalOpen(true)}
          className="px-3.5 py-2 text-xs font-semibold bg-[#004AC6] hover:bg-blue-700 dark:bg-[#8A6BFF] dark:hover:bg-[#7857e6] text-white rounded-lg transition-colors flex items-center gap-1.5 shadow-xs shrink-0 self-end sm:self-center cursor-pointer"
        >
          <span className="material-symbols-outlined text-sm">terminal</span>
          <span>Configure Reference Solution</span>
        </button>
      </div>

      {/* Quick Test Case Count Selector */}
      <div className="bg-white dark:bg-[#11141D] rounded-xl border border-slate-200 dark:border-[#292E3A] p-4 shadow-xs flex flex-wrap items-center justify-between gap-4 transition-colors">
        <div>
          <span className="text-xs font-bold text-slate-800 dark:text-[#F4F6FA] uppercase tracking-wider font-mono block">
            Test Case Count Selection
          </span>
          <span className="text-[11px] text-slate-500 dark:text-[#C9D2DC]">
            Choose the number of meaningful, problem-specific test cases to generate (default: 10).
          </span>
        </div>

        <div className="flex items-center gap-2">
          {[5, 10, 15, 20].map((num) => (
            <button
              key={num}
              onClick={() => {
                setTargetCount(num);
                if (num === 5) {
                  setCategoryCounts({ basic: 2, boundary: 1, edge: 1, invalid: 0, random: 1 });
                } else if (num === 10) {
                  setCategoryCounts({ basic: 3, boundary: 2, edge: 2, invalid: 1, random: 2 });
                } else if (num === 15) {
                  setCategoryCounts({ basic: 4, boundary: 3, edge: 3, invalid: 2, random: 3 });
                } else {
                  setCategoryCounts({ basic: 5, boundary: 4, edge: 4, invalid: 2, random: 5 });
                }
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all cursor-pointer ${
                targetCount === num
                  ? 'bg-[#004AC6] dark:bg-[#8A6BFF] text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-[#171B25] text-slate-700 dark:text-[#C9D2DC] hover:bg-slate-200 dark:hover:bg-[#292E3A]'
              }`}
            >
              {num} Test Cases
            </button>
          ))}
        </div>
      </div>

      {/* Categories Card */}
      <div className="bg-white dark:bg-[#11141D] rounded-xl border border-slate-200 dark:border-[#292E3A] shadow-xs overflow-hidden transition-colors">
        {/* Category Header */}
        <div className="px-5 py-3.5 bg-slate-50 dark:bg-[#151923] border-b border-slate-200 dark:border-[#292E3A] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-[#F4F6FA] font-mono">
              Generation Rulesets
            </h2>
            <span className="text-[11px] font-mono text-slate-400 dark:text-[#C9D2DC]/60">(5 categories available)</span>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <button
              onClick={() => handleToggleAll(true)}
              className="text-[#004AC6] dark:text-[#8A6BFF] hover:underline font-medium cursor-pointer"
            >
              Select All
            </button>
            <span className="text-slate-300 dark:text-[#292E3A]">|</span>
            <button
              onClick={() => handleToggleAll(false)}
              className="text-slate-500 hover:text-slate-800 dark:text-[#C9D2DC] dark:hover:text-[#F4F6FA] font-medium cursor-pointer"
            >
              Deselect All
            </button>
          </div>
        </div>

        {/* Category Rows */}
        <div className="divide-y divide-slate-100 dark:divide-[#292E3A]">
          {CATEGORY_METADATA.map((cat) => {
            const isEnabled = categoriesEnabled[cat.key];
            const count = categoryCounts[cat.key] || 0;

            return (
              <div
                key={cat.key}
                className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                  isEnabled
                    ? 'bg-white dark:bg-[#11141D] hover:bg-slate-50/60 dark:hover:bg-[#151923]'
                    : 'bg-slate-50/40 dark:bg-[#0E1017] opacity-60'
                }`}
              >
                {/* Left: Checkbox & Info */}
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={isEnabled}
                    onChange={() => handleToggleCategory(cat.key)}
                    className="mt-1 rounded text-[#004AC6] focus:ring-[#004AC6] w-4 h-4 cursor-pointer"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-800 dark:text-[#F4F6FA]">{cat.name}</span>
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-slate-100 dark:bg-[#171B25] text-slate-600 dark:text-[#C9D2DC] border border-slate-200 dark:border-[#292E3A]">
                        {cat.rule}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-[#C9D2DC]/80 mt-0.5 leading-relaxed">
                      {cat.description}
                    </p>
                  </div>
                </div>

                {/* Right: Stepper Controls */}
                <div className="flex items-center gap-2 self-end sm:self-center">
                  <span className="text-[11px] font-mono text-slate-400 dark:text-[#C9D2DC]/60">Count:</span>
                  <div className="flex items-center border border-slate-300 dark:border-[#292E3A] rounded-lg overflow-hidden bg-white dark:bg-[#171B25] shadow-2xs">
                    <button
                      type="button"
                      disabled={!isEnabled || count <= 0}
                      onClick={() => handleStepperChange(cat.key, -1)}
                      className="px-2.5 py-1 text-slate-600 dark:text-[#C9D2DC] hover:bg-slate-100 dark:hover:bg-[#292E3A] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                      aria-label="Decrease count"
                    >
                      <span className="material-symbols-outlined text-sm">remove</span>
                    </button>
                    <span className="px-3 py-1 font-mono text-xs font-bold text-slate-800 dark:text-[#F4F6FA] min-w-8 text-center bg-slate-50 dark:bg-[#151923]">
                      {count}
                    </span>
                    <button
                      type="button"
                      disabled={!isEnabled || count >= 50}
                      onClick={() => handleStepperChange(cat.key, 1)}
                      className="px-2.5 py-1 text-slate-600 dark:text-[#C9D2DC] hover:bg-slate-100 dark:hover:bg-[#292E3A] disabled:opacity-30 disabled:pointer-events-none transition-colors cursor-pointer"
                      aria-label="Increase count"
                    >
                      <span className="material-symbols-outlined text-sm">add</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Generation Parameters & Total Counter Card */}
      <div className="bg-white dark:bg-[#11141D] rounded-xl border border-slate-200 dark:border-[#292E3A] p-5 shadow-xs grid grid-cols-1 md:grid-cols-3 gap-5 items-center transition-colors">
        {/* Total Vectors Count */}
        <div className="p-3 bg-blue-50/70 dark:bg-[#151923] rounded-xl border border-blue-200 dark:border-[#292E3A] flex items-center justify-between">
          <div>
            <div className="text-[11px] font-mono uppercase text-blue-700 dark:text-[#8A6BFF] font-bold">Total Vectors</div>
            <div className="text-2xl font-bold font-mono text-[#004AC6] dark:text-[#F4F6FA]">{totalVectors}</div>
          </div>
          <span className="material-symbols-outlined text-2xl text-blue-400 dark:text-[#8A6BFF]/70">dataset</span>
        </div>

        {/* Avoid Duplicates Switch */}
        <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-[#151923] rounded-xl border border-slate-200 dark:border-[#292E3A]">
          <div>
            <span className="text-xs font-bold text-slate-800 dark:text-[#F4F6FA] block">Avoid Duplicate Cases</span>
            <span className="text-[10px] text-slate-500 dark:text-[#C9D2DC]/70">Hash-based collision guard</span>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={avoidDuplicates}
              onChange={(e) => setAvoidDuplicates(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-9 h-5 bg-slate-300 dark:bg-[#292E3A] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#004AC6] dark:peer-checked:bg-[#8A6BFF]"></div>
          </label>
        </div>

        {/* PRNG Seed */}
        <div className="p-3 bg-slate-50 dark:bg-[#151923] rounded-xl border border-slate-200 dark:border-[#292E3A]">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-bold text-slate-800 dark:text-[#F4F6FA]">PRNG Seed</span>
            <span className="text-[10px] font-mono text-slate-400 dark:text-[#C9D2DC]/60">LCG Deterministic</span>
          </div>
          <div className="flex items-center gap-1.5">
            <input
              type="text"
              value={prngSeed}
              onChange={(e) => setPrngSeed(e.target.value)}
              className="px-2 py-1 text-xs font-mono font-bold bg-white dark:bg-[#11141D] border border-slate-300 dark:border-[#292E3A] rounded-md text-slate-800 dark:text-[#F4F6FA] focus:outline-none focus:ring-1 focus:ring-[#004AC6] dark:focus:ring-[#8A6BFF] flex-1"
            />
            <button
              onClick={handleRandomizeSeed}
              title="Generate new random hex seed"
              className="p-1 rounded bg-white dark:bg-[#11141D] border border-slate-300 dark:border-[#292E3A] text-slate-600 dark:text-[#C9D2DC] hover:text-[#004AC6] dark:hover:text-[#8A6BFF] hover:bg-slate-100 dark:hover:bg-[#292E3A] cursor-pointer"
            >
              <span className="material-symbols-outlined text-sm">refresh</span>
            </button>
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="p-4 bg-white dark:bg-[#11141D] rounded-xl border border-slate-200 dark:border-[#292E3A] shadow-xs flex flex-wrap items-center justify-between gap-4 transition-colors">
        <div className="flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-[#C9D2DC]">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          <span>Normal Mode Workflow • Reference Solution Verification Required</span>
        </div>

        <button
          id="btn-generate-test-cases"
          onClick={() => generateTests()}
          disabled={isGenerating || totalVectors <= 0 || !analysis}
          className="px-6 py-2.5 text-xs font-bold uppercase tracking-wider bg-[#004AC6] dark:bg-[#8A6BFF] text-white rounded-lg hover:bg-blue-700 dark:hover:bg-[#7857e6] active:scale-[0.98] transition-all flex items-center gap-2 shadow-xs disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
        >
          {isGenerating ? (
            <>
              <span className="material-symbols-outlined text-sm animate-spin">progress_activity</span>
              <span>Synthesizing Vectors...</span>
            </>
          ) : (
            <>
              <span className="material-symbols-outlined text-base">bolt</span>
              <span>Generate Test Cases ({totalVectors})</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default TestCaseGenerator;
