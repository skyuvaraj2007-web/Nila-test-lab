import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

export const QuestionAnalysis = () => {
  const {
    analysis,
    setAnalysis,
    statement,
    setStatement,
    navigate,
    addToast
  } = useApp();

  const [isEditingSummary, setIsEditingSummary] = useState(false);
  const [editedSummary, setEditedSummary] = useState('');
  const [confirmedAssumptions, setConfirmedAssumptions] = useState({});

  if (!analysis) {
    return (
      <div className="bg-white dark:bg-[#11141D] rounded-xl border border-slate-200 dark:border-[#292E3A] p-12 text-center max-w-2xl mx-auto my-12 shadow-xs">
        <div className="w-12 h-12 rounded-full bg-blue-50 dark:bg-[#171B25] text-[#004AC6] dark:text-[#8A6BFF] flex items-center justify-center mx-auto mb-4">
          <span className="material-symbols-outlined text-2xl">analytics</span>
        </div>
        <h2 className="text-lg font-bold text-slate-800 dark:text-[#F4F6FA] mb-2">No Analysis Available Yet</h2>
        <p className="text-xs text-slate-500 dark:text-[#C9D2DC] mb-6 max-w-md mx-auto">
          Submit a programming question from the Question Entry step first. Our rule-based AST engine will parse its variables, invariants, and patterns.
        </p>
        <button
          onClick={() => navigate('lab-exercise')}
          className="px-4 py-2 bg-[#004AC6] dark:bg-[#8A6BFF] text-white text-xs font-semibold rounded-lg hover:bg-blue-700 dark:hover:bg-[#A18BFF] transition-colors inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
        >
          <span className="material-symbols-outlined text-sm">arrow_back</span>
          <span>Go to Question Entry</span>
        </button>
      </div>
    );
  }

  const handleSaveSummary = () => {
    if (analysis) {
      setAnalysis({ ...analysis, problem_summary: editedSummary, problem_objective: editedSummary });
      setIsEditingSummary(false);
      addToast('Problem summary updated.', 'info');
    }
  };

  const handleToggleAssumption = (idx) => {
    setConfirmedAssumptions((prev) => ({
      ...prev,
      [idx]: !prev[idx]
    }));
  };

  const handleUpdateVariableDomain = (varIdx, newDomain) => {
    if (!analysis?.variables) return;
    const updatedVars = [...analysis.variables];
    updatedVars[varIdx] = { ...updatedVars[varIdx], domain: newDomain };
    setAnalysis({ ...analysis, variables: updatedVars });
    addToast(`Updated domain for ${updatedVars[varIdx].name}`, 'info');
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-[#292E3A]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 text-xs font-mono font-bold bg-blue-100 dark:bg-[#171B25] text-[#004AC6] dark:text-[#8A6BFF] border border-blue-200 dark:border-[#292E3A] rounded">
              Step 2 of 7
            </span>
            <span className="text-slate-300 dark:text-[#292E3A]">|</span>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-[#F4F6FA]">
              Question Analysis
            </h1>
            <span className="px-2 py-0.5 text-[10px] font-mono font-semibold bg-emerald-50 dark:bg-[#171B25] text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-[#292E3A] rounded">
              Normal Mode
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-[#C9D2DC]">
            Review extracted parameters, verified constraints, and inferred invariants from the submitted question.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate('lab-exercise')}
            className="px-3.5 py-1.5 text-xs font-medium bg-white dark:bg-[#171B25] border border-slate-200 dark:border-[#292E3A] text-slate-700 dark:text-[#C9D2DC] rounded-lg hover:bg-slate-50 dark:hover:bg-[#1F2536] transition-colors flex items-center gap-1 shadow-xs cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm">arrow_back</span>
            <span>Back to Question Entry</span>
          </button>
          <button
            id="btn-proceed-to-generator"
            onClick={() => navigate('test-case-generator')}
            className="px-4 py-1.5 text-xs font-semibold bg-[#004AC6] dark:bg-[#8A6BFF] text-white rounded-lg hover:bg-blue-700 dark:hover:bg-[#A18BFF] transition-colors flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            <span>Continue to Test Case Generator</span>
            <span className="material-symbols-outlined text-sm">arrow_forward</span>
          </button>
        </div>
      </div>

      {/* Analysis Status Banner */}
      <div className="p-3.5 bg-blue-50/70 dark:bg-[#171B25] border border-blue-200/80 dark:border-[#292E3A] rounded-xl text-xs text-blue-900 dark:text-[#C9D2DC] flex items-center gap-2.5 shadow-xs">
        <span className="material-symbols-outlined text-base text-[#004AC6] dark:text-[#8A6BFF] shrink-0">verified</span>
        <span>
          <strong>AST Rule Engine Analysis Complete:</strong> Verified input format, output contracts, and variable domains. Review or edit parameters below before synthesizing test cases.
        </span>
      </div>

      {/* Dual Column Grid: 8-col / 4-col */}
      <div className="grid grid-cols-12 gap-6">
        {/* Left Column (8-col) */}
        <div className="col-span-12 lg:col-span-8 space-y-6">
          {/* Problem Summary Card */}
          <div className="bg-white dark:bg-[#11141D] rounded-xl border border-slate-200 dark:border-[#292E3A] p-5 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-[#C9D2DC] font-mono flex items-center gap-2">
                <span className="material-symbols-outlined text-base text-[#004AC6] dark:text-[#8A6BFF]">subject</span>
                <span>{analysis.problem_title || 'Problem Objective'}</span>
              </h2>
              <button
                type="button"
                onClick={() => {
                  if (isEditingSummary) {
                    handleSaveSummary();
                  } else {
                    setEditedSummary(analysis.problem_objective || analysis.problem_summary || '');
                    setIsEditingSummary(true);
                  }
                }}
                className="text-xs text-[#004AC6] dark:text-[#8A6BFF] hover:underline font-medium flex items-center gap-1 cursor-pointer"
              >
                <span className="material-symbols-outlined text-sm">
                  {isEditingSummary ? 'check' : 'edit'}
                </span>
                <span>{isEditingSummary ? 'Save Objective' : 'Edit'}</span>
              </button>
            </div>

            {isEditingSummary ? (
              <textarea
                rows={3}
                value={editedSummary}
                onChange={(e) => setEditedSummary(e.target.value)}
                className="w-full p-2.5 text-xs font-mono border border-blue-300 dark:border-[#8A6BFF] rounded-lg focus:ring-1 focus:ring-[#004AC6] dark:bg-[#171B25] dark:text-[#F4F6FA]"
              />
            ) : (
              <div className="space-y-2">
                <p className="text-xs text-slate-700 dark:text-[#C9D2DC] leading-relaxed bg-slate-50 dark:bg-[#151923] p-3 rounded-lg border border-slate-100 dark:border-[#292E3A]">
                  <strong className="text-slate-900 dark:text-[#F4F6FA] block mb-1">Objective:</strong>
                  {analysis.problem_objective || analysis.problem_summary || 'No objective specified.'}
                </p>
                {analysis.required_behavior && (
                  <p className="text-[11px] text-slate-600 dark:text-[#C9D2DC]/80 bg-blue-50/50 dark:bg-[#171B25] p-2.5 rounded-lg border border-blue-100 dark:border-[#292E3A]">
                    <strong className="text-blue-900 dark:text-[#A18BFF] block mb-0.5">Required Behavior:</strong>
                    {analysis.required_behavior}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Input & Output Format Contracts Card */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white dark:bg-[#11141D] rounded-xl border border-slate-200 dark:border-[#292E3A] p-4 shadow-xs">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-[#C9D2DC] font-mono mb-2">
                <span className="material-symbols-outlined text-sm text-[#004AC6] dark:text-[#8A6BFF]">input</span>
                <span>Input Format</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-[#F4F6FA] bg-slate-50 dark:bg-[#151923] p-2.5 rounded-lg border border-slate-100 dark:border-[#292E3A] font-mono">
                {analysis.input_format_description || 'Space-separated values on standard input.'}
              </p>
            </div>

            <div className="bg-white dark:bg-[#11141D] rounded-xl border border-slate-200 dark:border-[#292E3A] p-4 shadow-xs">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-[#C9D2DC] font-mono mb-2">
                <span className="material-symbols-outlined text-sm text-emerald-600 dark:text-emerald-400">output</span>
                <span>Output Format</span>
              </div>
              <p className="text-xs text-slate-700 dark:text-[#F4F6FA] bg-slate-50 dark:bg-[#151923] p-2.5 rounded-lg border border-slate-100 dark:border-[#292E3A] font-mono">
                {analysis.output_format_description || analysis.return_type || 'Standard formatted output.'}
              </p>
            </div>
          </div>

          {/* Input Variables & Data Types Table */}
          <div className="bg-white dark:bg-[#11141D] rounded-xl border border-slate-200 dark:border-[#292E3A] overflow-hidden shadow-xs">
            <div className="px-5 py-3.5 bg-slate-50 dark:bg-[#151923] border-b border-slate-200 dark:border-[#292E3A] flex items-center justify-between">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-[#C9D2DC] font-mono flex items-center gap-2">
                <span className="material-symbols-outlined text-base text-[#004AC6] dark:text-[#8A6BFF]">data_object</span>
                <span>Input Variables &amp; Data Types</span>
              </h2>
              <span className="text-[11px] font-mono text-slate-500 dark:text-[#C9D2DC]">
                {analysis.variables?.length || 0} extracted parameters
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100/60 dark:bg-[#151923] text-slate-600 dark:text-[#C9D2DC] font-mono text-[11px] uppercase border-b border-slate-200 dark:border-[#292E3A]">
                  <tr>
                    <th className="py-2.5 px-4">Identifier</th>
                    <th className="py-2.5 px-4">Type</th>
                    <th className="py-2.5 px-4">Domain / Invariant</th>
                    <th className="py-2.5 px-4 text-right">Rule Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#292E3A]">
                  {analysis.variables && analysis.variables.length > 0 ? (
                    analysis.variables.map((variable, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/70 dark:hover:bg-[#151923] transition-colors">
                        <td className="py-3 px-4 font-mono font-semibold text-slate-800 dark:text-[#F4F6FA]">
                          {variable.name}
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded font-mono text-[11px] bg-blue-50 dark:bg-[#171B25] text-blue-700 dark:text-[#8A6BFF] border border-blue-200 dark:border-[#292E3A]">
                            {variable.type}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-600 dark:text-[#C9D2DC]">
                          <input
                            type="text"
                            defaultValue={variable.domain}
                            onBlur={(e) => handleUpdateVariableDomain(idx, e.target.value)}
                            className="bg-transparent border-b border-dashed border-slate-300 dark:border-slate-600 focus:border-[#004AC6] dark:focus:border-[#8A6BFF] focus:outline-none px-1 py-0.5 text-xs w-full text-slate-800 dark:text-[#F4F6FA]"
                          />
                        </td>
                        <td className="py-3 px-4 text-right">
                          <span className="text-[10px] font-mono text-slate-400 dark:text-[#C9D2DC]/60">
                            AST: bound
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="py-4 text-center text-slate-400">
                        No variables detected.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Specifications Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Function Signature */}
            <div className="bg-white dark:bg-[#11141D] rounded-xl border border-slate-200 dark:border-[#292E3A] p-4 shadow-xs">
              <div className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-[#C9D2DC] mb-1">
                Function Signature Contract
              </div>
              <div className="p-2.5 bg-slate-900 dark:bg-[#0B0D13] text-emerald-400 font-mono text-xs rounded-lg overflow-x-auto border border-slate-800 dark:border-[#292E3A]">
                <code>{analysis.function_signature || 'solve(input_stream)'}</code>
              </div>
            </div>

            {/* Return Specification */}
            <div className="bg-white dark:bg-[#11141D] rounded-xl border border-slate-200 dark:border-[#292E3A] p-4 shadow-xs">
              <div className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-[#C9D2DC] mb-1">
                Return Value Contract
              </div>
              <div className="p-2.5 bg-slate-50 dark:bg-[#151923] text-slate-800 dark:text-[#F4F6FA] font-mono text-xs rounded-lg border border-slate-200 dark:border-[#292E3A]">
                <code>{analysis.return_type || 'standard output representation'}</code>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column (4-col) */}
        <div className="col-span-12 lg:col-span-4 space-y-6">
          {/* Algorithmic Pattern Card */}
          <div className="bg-white dark:bg-[#11141D] rounded-xl border border-slate-200 dark:border-[#292E3A] p-5 shadow-xs">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-[#C9D2DC] font-mono mb-3 flex items-center gap-1.5">
              <span className="material-symbols-outlined text-base text-[#004AC6] dark:text-[#8A6BFF]">psychology</span>
              <span>Algorithmic Pattern</span>
            </h2>

            <div className="mb-2">
              <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-purple-50 dark:bg-[#8A6BFF]/20 text-purple-700 dark:text-[#A18BFF] border border-purple-200 dark:border-[#292E3A] inline-block font-mono">
                {analysis.problem_type || 'General Algorithmic'}
              </span>
            </div>

            <div className="space-y-1.5 text-xs text-slate-600 dark:text-[#C9D2DC] mt-3 pt-3 border-t border-slate-100 dark:border-[#292E3A] font-mono">
              <div className="flex justify-between">
                <span className="text-slate-400 dark:text-[#C9D2DC]/60">Time Complexity:</span>
                <span className="font-semibold text-slate-800 dark:text-[#F4F6FA]">{analysis.time_complexity || 'O(N)'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 dark:text-[#C9D2DC]/60">Space Complexity:</span>
                <span className="font-semibold text-slate-800 dark:text-[#F4F6FA]">{analysis.space_complexity || 'O(1)'}</span>
              </div>
            </div>
          </div>

          {/* Validated Constraints Card */}
          <div className="bg-white dark:bg-[#11141D] rounded-xl border border-slate-200 dark:border-[#292E3A] p-5 shadow-xs">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-[#C9D2DC] font-mono mb-3 flex items-center gap-1.5">
              <span className="material-symbols-outlined text-base text-emerald-600 dark:text-emerald-400">verified</span>
              <span>Validated Invariants &amp; Bounds</span>
            </h2>

            <ul className="space-y-2 text-xs">
              {analysis.constraints && analysis.constraints.length > 0 ? (
                analysis.constraints.map((constraint, idx) => {
                  const text = typeof constraint === 'object' ? (constraint.text || constraint.note || '') : constraint;
                  const note = typeof constraint === 'object' && constraint.note && constraint.text ? constraint.note : null;
                  return (
                    <li key={idx} className="flex items-start gap-2 text-slate-700 dark:text-[#C9D2DC]">
                      <span className="material-symbols-outlined text-emerald-600 dark:text-emerald-400 text-sm mt-0.5 shrink-0">
                        check_circle
                      </span>
                      <div className="flex flex-col">
                        <span className="font-mono text-[11px] leading-tight text-slate-800 dark:text-[#F4F6FA]">{text}</span>
                        {note && <span className="text-[10px] text-slate-400 dark:text-[#C9D2DC]/60 font-mono mt-0.5">{note}</span>}
                      </div>
                    </li>
                  );
                })
              ) : (
                <li className="text-slate-400 text-xs">No explicit constraints parsed.</li>
              )}
            </ul>
          </div>

          {/* Identified Assumptions Card */}
          <div className="bg-white dark:bg-[#11141D] rounded-xl border border-slate-200 dark:border-[#292E3A] p-5 shadow-xs">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-[#C9D2DC] font-mono mb-2 flex items-center gap-1.5">
              <span className="material-symbols-outlined text-base text-amber-500">rule</span>
              <span>Identified Assumptions</span>
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-[#C9D2DC]/70 mb-3">
              Confirm or toggle problem assumptions before test generation:
            </p>

            <div className="space-y-2">
              {analysis.assumptions && analysis.assumptions.length > 0 ? (
                analysis.assumptions.map((assumption, idx) => {
                  const title = typeof assumption === 'object' ? (assumption.title || '') : '';
                  const desc = typeof assumption === 'object' ? (assumption.desc || '') : assumption;
                  const isChecked = typeof assumption === 'object' && assumption.checked !== undefined ? assumption.checked : true;
                  return (
                    <label
                      key={idx}
                      className="flex items-start gap-2.5 p-2 rounded-lg bg-slate-50 dark:bg-[#151923] hover:bg-slate-100 dark:hover:bg-[#1F2536] transition-colors cursor-pointer text-xs text-slate-700 dark:text-[#C9D2DC]"
                    >
                      <input
                        type="checkbox"
                        checked={confirmedAssumptions[idx] ?? isChecked}
                        onChange={() => handleToggleAssumption(idx)}
                        className="mt-0.5 rounded text-[#004AC6] dark:text-[#8A6BFF] focus:ring-[#004AC6]"
                      />
                      <div className="flex flex-col">
                        {title && <span className="font-semibold text-slate-800 dark:text-[#F4F6FA] text-xs">{title}</span>}
                        <span className="text-slate-600 dark:text-[#C9D2DC]/80 leading-snug text-[11px]">{desc}</span>
                      </div>
                    </label>
                  );
                })
              ) : (
                <p className="text-slate-400 text-xs">Standard algorithmic assumptions applied.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Action Footer */}
      <div className="p-4 bg-white dark:bg-[#11141D] rounded-xl border border-slate-200 dark:border-[#292E3A] shadow-xs flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs text-slate-500 dark:text-[#C9D2DC] font-mono">
          Ready to synthesize vectors across Basic, Boundary, Edge, Invalid, and Random categories.
        </span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate('lab-exercise')}
            className="px-4 py-2 text-xs font-semibold bg-white dark:bg-[#171B25] border border-slate-200 dark:border-[#292E3A] text-slate-700 dark:text-[#C9D2DC] rounded-lg hover:bg-slate-100 dark:hover:bg-[#1F2536] transition-colors cursor-pointer"
          >
            Back
          </button>
          <button
            id="btn-proceed-to-generator-footer"
            onClick={() => navigate('test-case-generator')}
            className="px-5 py-2 text-xs font-semibold bg-[#004AC6] dark:bg-[#8A6BFF] text-white rounded-lg hover:bg-blue-700 dark:hover:bg-[#A18BFF] active:scale-[0.98] transition-all flex items-center gap-2 shadow-xs cursor-pointer"
          >
            <span>Proceed to Test Case Generator</span>
            <span className="material-symbols-outlined text-sm">arrow_forward</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default QuestionAnalysis;
