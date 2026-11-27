import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { BROWSER_LANGUAGES } from '../services/browserExecutionService';
import { hasUnintendedUndefinedOrNaN } from '../services/outputCaptureEngine';

const STARTER_TEMPLATES = {
  python: `import sys

def solve():
    # Read standard input
    raw_input = sys.stdin.read().strip()
    if not raw_input:
        return
    
    # Example: process lines or space-separated tokens
    lines = [line.strip() for line in raw_input.split('\\n') if line.strip()]
    tokens = raw_input.split()
    
    # Print verified expected output to stdout
    print(" ".join(tokens))

if __name__ == '__main__':
    solve()
`,
  javascript: `const fs = require('fs');
// Or read from global stdin variable in Web Worker
const inputData = typeof stdin !== 'undefined' && stdin ? stdin.trim().split(/\\s+/) : [];

function solve() {
    if (inputData.length === 0) return;
    // Implement your custom logic here
    console.log(inputData.join(' '));
}

solve();
`,
  typescript: `// AST Transpiled client-side in browser Web Worker
const inputData: string[] = typeof stdin !== 'undefined' && stdin ? stdin.trim().split(/\\s+/) : [];

function solve(): void {
    if (inputData.length === 0) return;
    // Implement your custom logic here
    console.log(inputData.join(' '));
}

solve();
`,
  c: `#include <stdio.h>
#include <stdlib.h>

int main() {
    int a, b;
    // Read standard input
    if (scanf("%d %d", &a, &b) == 2) {
        printf("%d\\n", a + b);
    }
    return 0;
}
`,
  cpp: `#include <iostream>
#include <vector>
#include <string>
using namespace std;

int main() {
    // Read standard input
    string token;
    while (cin >> token) {
        // Implement your custom logic
    }
    return 0;
}
`,
  java: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextInt()) {
            int a = sc.nextInt();
            // Implement your custom logic
            System.out.println(a);
        }
        sc.close();
    }
}
`
};

export const ReferenceSolutionModal = ({
  testCases: propTestCases,
  isOpen: propIsOpen,
  onClose: propOnClose
} = {}) => {
  const appContext = useApp();
  const isReferenceModalOpen = propIsOpen !== undefined ? propIsOpen : appContext.isReferenceModalOpen;
  const setIsReferenceModalOpen = propOnClose || appContext.setIsReferenceModalOpen;

  // Real generated test cases array passed via prop or fallback to context
  const testCases = (propTestCases !== undefined && propTestCases !== null)
    ? propTestCases
    : (appContext.testCases || []);

  const {
    referenceLanguage,
    setReferenceLanguage,
    referenceCode,
    setReferenceCode,
    referenceResults,
    setReferenceResults,
    isExecutingReference,
    executeCustomReferenceSolution,
    approveReferenceOutputs,
    navigate
  } = appContext;

  const [selectedOutputs, setSelectedOutputs] = useState({});
  const [editedOutputs, setEditedOutputs] = useState({});

  // Dynamic test count tracking actual test cases array
  const totalCount = Array.isArray(testCases) ? testCases.length : 0;

  // Language runtime availability check
  const langKey = (referenceLanguage || '').toLowerCase().trim();
  const langConfig = BROWSER_LANGUAGES.find((l) => l.id === langKey);
  const isRuntimeReady = langConfig?.status === 'AVAILABLE';
  const hasCode = Boolean(referenceCode && referenceCode.trim().length > 0);
  const canExecute = !isExecutingReference && hasCode && totalCount > 0 && isRuntimeReady;

  // Sync edited outputs whenever execution results change
  useEffect(() => {
    if (referenceResults?.results) {
      const initialMap = {};
      const initialSelected = {};
      referenceResults.results.forEach((r) => {
        initialMap[r.id] = r.proposed_output;
        if (r.status === 'SUCCESS' && r.validation_status !== 'INVALID_INPUT' && r.proposed_output) {
          initialSelected[r.id] = true;
        } else {
          initialSelected[r.id] = false;
        }
      });
      setEditedOutputs(initialMap);
      setSelectedOutputs(initialSelected);
    }
  }, [referenceResults]);

  // Load starter template if empty when opening modal
  useEffect(() => {
    if (isReferenceModalOpen && (!referenceCode || !referenceCode.trim())) {
      setReferenceCode(STARTER_TEMPLATES[referenceLanguage] || '');
    }
  }, [isReferenceModalOpen, referenceLanguage]);

  // Invalidate previous reference results if testCases count changes
  useEffect(() => {
    if (referenceResults?.results && totalCount !== referenceResults.results.length) {
      setReferenceResults(null);
    }
  }, [totalCount]);

  if (!isReferenceModalOpen) return null;

  const handleLanguageChange = (e) => {
    const newLang = e.target.value;
    setReferenceLanguage(newLang);
    setReferenceResults(null);
    if (!referenceCode.trim() || Object.values(STARTER_TEMPLATES).includes(referenceCode)) {
      setReferenceCode(STARTER_TEMPLATES[newLang] || '');
    }
  };

  const handleLoadTemplate = () => {
    setReferenceCode(STARTER_TEMPLATES[referenceLanguage] || '');
  };

  const statement = appContext.statement || '';
  const addToast = appContext.addToast || (() => {});

  const handleToggleSelectAll = (checked) => {
    const updated = {};
    if (referenceResults?.results) {
      referenceResults.results.forEach((r) => {
        if (r.status === 'INVALID_INPUT' || r.validation_status === 'INVALID_INPUT' || r.status === 'EXECUTION_FAILED') {
          updated[r.id] = false;
          return;
        }
        const val = editedOutputs[r.id] !== undefined ? editedOutputs[r.id] : r.proposed_output;
        const hasBadNaN = hasUnintendedUndefinedOrNaN(val, statement);
        const hasValidOutput = !hasBadNaN && !!(val && String(val).trim() && !String(val).trim().startsWith('UNVERIFIED'));
        if (checked && r.status === 'SUCCESS' && hasValidOutput) {
          updated[r.id] = true;
        } else {
          updated[r.id] = false;
        }
      });
    }
    setSelectedOutputs(updated);
  };

  const handleToggleSingle = (id) => {
    const targetCase = referenceResults?.results?.find(r => r.id === id);
    if (!targetCase) return;
    if (targetCase.status === 'INVALID_INPUT' || targetCase.validation_status === 'INVALID_INPUT' || targetCase.status === 'EXECUTION_FAILED') {
      return; // Cannot toggle selection for invalid or failed inputs
    }
    const val = editedOutputs[id] !== undefined ? editedOutputs[id] : targetCase.proposed_output;
    if (hasUnintendedUndefinedOrNaN(val, statement)) {
      return; // Cannot toggle selection for unintended undefined or NaN
    }
    setSelectedOutputs((prev) => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const handleOutputChange = (id, val) => {
    const targetCase = referenceResults?.results?.find(r => r.id === id);
    if (targetCase?.status === 'INVALID_INPUT' || targetCase?.validation_status === 'INVALID_INPUT') {
      return; // Cannot edit output for structurally invalid inputs
    }
    setEditedOutputs((prev) => ({
      ...prev,
      [id]: val
    }));
    // If user manually inputs a non-empty string that has no unintended undefined/NaN, auto-select it
    if (val && val.trim() && !val.trim().startsWith('UNVERIFIED') && !hasUnintendedUndefinedOrNaN(val.trim(), statement)) {
      setSelectedOutputs((prev) => ({ ...prev, [id]: true }));
    } else {
      setSelectedOutputs((prev) => ({ ...prev, [id]: false }));
    }
  };

  const handleApprove = () => {
    const toApprove = {};
    Object.keys(selectedOutputs).forEach((id) => {
      if (selectedOutputs[id]) {
        const r = referenceResults?.results?.find(x => x.id === id);
        if (!r || r.status === 'INVALID_INPUT' || r.validation_status === 'INVALID_INPUT' || r.status === 'EXECUTION_FAILED') {
          return;
        }
        const val = editedOutputs[id] !== undefined ? editedOutputs[id] : r.proposed_output;
        if (val && String(val).trim() && !String(val).trim().startsWith('UNVERIFIED')) {
          if (!hasUnintendedUndefinedOrNaN(String(val).trim(), statement)) {
            toApprove[id] = String(val).trim();
          }
        }
      }
    });
    if (Object.keys(toApprove).length === 0) {
      addToast('No valid test cases were approved. Failed or invalid cases cannot be approved.', 'warning');
      return;
    }
    approveReferenceOutputs(toApprove, testCases);
    setIsReferenceModalOpen(false);
  };

  const selectedCount = Object.values(selectedOutputs).filter(Boolean).length;

  return (
    <div id="reference-solution-modal" className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6 animate-fadeIn">
      <div className="bg-white dark:bg-[#11141D] rounded-2xl border border-slate-200 dark:border-[#292E3A] shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-[#151923] border-b border-slate-200 dark:border-[#292E3A] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-[#8A6BFF]/20 text-[#004AC6] dark:text-[#A18BFF] flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-2xl">verified_user</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900 dark:text-[#F4F6FA]">Custom Reference Solution Engine</h2>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-100 dark:bg-[#8A6BFF]/20 text-[#004AC6] dark:text-[#A18BFF] uppercase">
                  WASM Isolated
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-[#C9D2DC]">
                Execute trusted code client-side to generate verified expected outputs for custom questions.
              </p>
            </div>
          </div>

          <button
            id="btn-close-reference-x"
            onClick={() => setIsReferenceModalOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 dark:text-[#C9D2DC]/60 hover:text-slate-600 dark:hover:text-[#F4F6FA] hover:bg-slate-200/60 dark:hover:bg-[#171B25] transition-colors"
            title="Close dialog"
          >
            <span className="material-symbols-outlined text-xl">close</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {/* Security & Sandbox Callout */}
          <div className="p-3 bg-blue-50/70 dark:bg-[#171B25] border border-blue-200/80 dark:border-[#292E3A] rounded-xl text-xs text-blue-900 dark:text-[#C9D2DC] flex items-start gap-2.5">
            <span className="material-symbols-outlined text-base text-[#004AC6] dark:text-[#8A6BFF] shrink-0 mt-0.5">security</span>
            <div className="leading-relaxed">
              <strong>Strict Sandbox Isolation:</strong> The reference solution is executed client-side inside a browser WebAssembly / Web Worker sandbox with a 4.0s watchdog limit. It is completely isolated and <strong>never uses student playground code</strong>.
            </div>
          </div>

          {/* Clear Notice when No Test Cases Exist (Requirement 5) */}
          {totalCount === 0 && (
            <div id="no-test-cases-banner" className="p-4 bg-amber-50 dark:bg-[#1C1710] border border-amber-300 dark:border-amber-600/50 rounded-xl text-xs text-amber-950 dark:text-amber-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
              <div className="flex items-start gap-3">
                <span className="material-symbols-outlined text-xl text-amber-600 dark:text-amber-400 shrink-0 mt-0.5">warning</span>
                <div>
                  <strong className="block text-sm font-bold text-amber-900 dark:text-amber-300 mb-0.5">
                    Please generate test cases first.
                  </strong>
                  <span>
                    No test case vectors are currently loaded in the workbench. Please synthesize test cases before executing your reference solution to calculate verified expected outputs.
                  </span>
                </div>
              </div>
              <button
                id="btn-modal-goto-generator"
                type="button"
                onClick={() => {
                  setIsReferenceModalOpen(false);
                  if (navigate) navigate('test-case-generator');
                }}
                className="px-3.5 py-1.5 text-xs font-semibold bg-amber-600 hover:bg-amber-700 text-white rounded-lg transition-colors flex items-center gap-1.5 shadow-xs shrink-0 self-end sm:self-center cursor-pointer"
              >
                <span className="material-symbols-outlined text-sm">tune</span>
                <span>Go to Test Case Generator</span>
              </button>
            </div>
          )}

          {/* Configuration Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 dark:bg-[#151923] p-3 rounded-xl border border-slate-200 dark:border-[#292E3A]">
            <div className="flex items-center gap-2.5">
              <label className="text-xs font-semibold text-slate-700 dark:text-[#C9D2DC]">Reference Language:</label>
              <select
                id="reference-solution-language"
                value={referenceLanguage}
                onChange={handleLanguageChange}
                disabled={isExecutingReference}
                className="px-3 py-1.5 text-xs font-medium bg-white dark:bg-[#171B25] border border-slate-300 dark:border-[#292E3A] rounded-lg text-slate-800 dark:text-[#F4F6FA] focus:outline-none focus:ring-1 focus:ring-[#004AC6] dark:focus:ring-[#8A6BFF]"
              >
                <option value="python">Python 3 (Pyodide WASM)</option>
                <option value="javascript">JavaScript (Web Worker)</option>
                <option value="typescript">TypeScript (Sucrase + Worker)</option>
                <option value="c">C (YoWASP Clang 22 WASM)</option>
                <option value="cpp">C++ (YoWASP Clang++ 22 WASM)</option>
                <option value="java">Java (OpenJDK javac + TeaVM)</option>
              </select>
            </div>

            <button
              onClick={handleLoadTemplate}
              disabled={isExecutingReference}
              className="px-2.5 py-1 text-xs font-semibold bg-white dark:bg-[#171B25] border border-slate-200 dark:border-[#292E3A] text-slate-700 dark:text-[#C9D2DC] rounded-lg hover:bg-slate-100 dark:hover:bg-[#292E3A] transition-colors flex items-center gap-1 shadow-xs"
            >
              <span className="material-symbols-outlined text-sm">integration_instructions</span>
              <span>Load Starter Template</span>
            </button>
          </div>

          {/* Reference Code Editor */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-slate-800 dark:text-[#F4F6FA] uppercase tracking-wider font-mono flex items-center gap-1.5">
                <span className="material-symbols-outlined text-sm text-[#004AC6] dark:text-[#8A6BFF]">code</span>
                <span>Trusted Reference Solution Code</span>
              </label>
              <span className="text-[11px] font-mono text-slate-400 dark:text-[#C9D2DC]/60">
                {referenceCode.length} characters • UTF-8
              </span>
            </div>
            <textarea
              id="reference-solution-code"
              value={referenceCode}
              onChange={(e) => setReferenceCode(e.target.value)}
              disabled={isExecutingReference}
              placeholder={`Paste your trusted ${referenceLanguage.toUpperCase()} reference solution here...`}
              rows={9}
              className="w-full font-mono text-xs bg-slate-900 dark:bg-[#0B0D13] text-slate-100 dark:text-[#F4F6FA] p-4 rounded-xl border border-slate-800 dark:border-[#292E3A] focus:outline-none focus:ring-2 focus:ring-[#004AC6] dark:focus:ring-[#8A6BFF] leading-relaxed resize-y"
              spellCheck={false}
            />
          </div>

          {/* Compilation Error Display */}
          {referenceResults?.compilation_error && (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-950">
              <div className="flex items-center gap-1.5 font-bold text-rose-800 mb-1">
                <span className="material-symbols-outlined text-base">error</span>
                <span>Reference Solution Compilation / Syntax Error</span>
              </div>
              <pre className="font-mono text-[11px] bg-white p-3 rounded-lg border border-rose-200 text-rose-900 whitespace-pre-wrap overflow-x-auto max-h-36">
                {referenceResults.compilation_error}
              </pre>
              <p className="mt-1.5 text-[11px] text-rose-700">
                Please correct the syntax errors above before proceeding with output verification.
              </p>
            </div>
          )}

          {/* Execute Action */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 dark:text-[#C9D2DC] font-mono">
                Target: {totalCount} generated test vectors
              </span>
              {totalCount === 0 && (
                <span className="text-xs text-amber-600 dark:text-amber-400 font-semibold font-mono">
                  (0 available)
                </span>
              )}
            </div>

            <button
              id="btn-execute-reference"
              type="button"
              onClick={() => executeCustomReferenceSolution(referenceLanguage, referenceCode, testCases)}
              disabled={!canExecute}
              title={
                totalCount === 0
                  ? 'Please generate test cases first.'
                  : !hasCode
                  ? 'Please enter reference solution code.'
                  : !isRuntimeReady
                  ? `Browser runtime for ${referenceLanguage.toUpperCase()} is not available.`
                  : `Execute reference solution against ${totalCount} test vectors`
              }
              className={`px-5 py-2 text-xs font-semibold rounded-xl transition-all flex items-center justify-center gap-2 shadow-xs ${
                canExecute
                  ? 'bg-[#004AC6] text-white hover:bg-blue-700 cursor-pointer active:scale-[0.98]'
                  : 'bg-slate-200 dark:bg-[#1C212E] text-slate-400 dark:text-slate-500 cursor-not-allowed opacity-75'
              }`}
            >
              {isExecutingReference ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                  <span>Executing in WebAssembly Sandbox...</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-base">play_circle</span>
                  <span>Execute Reference Solution ({totalCount} Tests)</span>
                </>
              )}
            </button>
          </div>

          {/* Results Review & Approval Section */}
          {referenceResults?.results && referenceResults.results.length > 0 && (
            <div className="border border-slate-200 dark:border-[#292E3A] rounded-xl overflow-hidden mt-6 bg-white dark:bg-[#11141D] shadow-xs">
              <div className="px-4 py-3 bg-slate-50 dark:bg-[#151923] border-b border-slate-200 dark:border-[#292E3A] flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-800 dark:text-[#F4F6FA] uppercase tracking-wider font-mono">
                    Review Captured Outputs
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-emerald-100 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                    {referenceResults.results.filter(r => r.status === 'SUCCESS').length} / {referenceResults.results.length} Executed Cleanly
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <label className="text-[11px] text-slate-600 dark:text-[#C9D2DC] flex items-center gap-1.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={selectedCount === referenceResults.results.length && referenceResults.results.length > 0}
                      onChange={(e) => handleToggleSelectAll(e.target.checked)}
                      className="rounded text-[#004AC6] focus:ring-[#004AC6]"
                    />
                    <span>Select All</span>
                  </label>
                </div>
              </div>

              <div className="overflow-x-auto max-h-72">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100/70 dark:bg-[#151923] border-b border-slate-200 dark:border-[#292E3A] text-slate-600 dark:text-[#C9D2DC] font-mono text-[10px] uppercase sticky top-0 z-10">
                    <tr>
                      <th className="py-2 px-3 w-10 text-center">Approve</th>
                      <th className="py-2 px-3 w-28">Test ID</th>
                      <th className="py-2 px-3 w-20">Category</th>
                      <th className="py-2 px-3">Input</th>
                      <th className="py-2 px-3">Captured Output (Editable)</th>
                      <th className="py-2 px-3 w-24">Status</th>
                      <th className="py-2 px-3 w-16 text-right">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-[#292E3A] font-mono text-[11px]">
                    {referenceResults.results.map((r) => {
                      const isInvalidInput = r.status === 'INVALID_INPUT' || r.validation_status === 'INVALID_INPUT';
                      const val = editedOutputs[r.id] !== undefined ? editedOutputs[r.id] : r.proposed_output;
                      const hasBadNaN = hasUnintendedUndefinedOrNaN(val, statement);
                      const hasValidOutput = !isInvalidInput && !hasBadNaN && !!(val && String(val).trim() && !String(val).trim().startsWith('UNVERIFIED'));
                      const isOk = !isInvalidInput && !hasBadNaN && r.status === 'SUCCESS' && hasValidOutput;
                      const canApprove = !isInvalidInput && !hasBadNaN && (isOk || (editedOutputs[r.id] !== undefined && hasValidOutput));
                      const isChecked = !isInvalidInput && !hasBadNaN && !!selectedOutputs[r.id];

                      return (
                        <tr key={r.id} className={isInvalidInput ? 'bg-rose-50/20 dark:bg-rose-950/20' : (isChecked ? 'bg-blue-50/30 dark:bg-[#8A6BFF]/10 hover:bg-blue-50/50' : 'hover:bg-slate-50 dark:hover:bg-[#151923]')}>
                          <td className="py-2 px-3 text-center">
                            <input
                              type="checkbox"
                              checked={isChecked}
                              disabled={!canApprove}
                              onChange={() => handleToggleSingle(r.id)}
                              className={`rounded text-[#004AC6] focus:ring-[#004AC6] ${!canApprove ? 'opacity-30 cursor-not-allowed' : 'cursor-pointer'}`}
                              title={
                                isInvalidInput
                                  ? `Approval disabled: Test input rejected by input validator (${r.validation_message || 'Malformed input'}).`
                                  : hasBadNaN
                                  ? 'Approval disabled: Output contains unintended undefined or NaN values.'
                                  : (!canApprove ? 'Cannot approve empty or failed output without entering a valid expected output.' : 'Select for verification')
                              }
                            />
                          </td>
                          <td className="py-2 px-3 font-bold text-slate-800 dark:text-[#F4F6FA]">{r.id}</td>
                          <td className="py-2 px-3">
                            <span className="px-1.5 py-0.5 rounded text-[10px] bg-slate-100 dark:bg-[#171B25] text-slate-700 dark:text-[#C9D2DC] border border-slate-200 dark:border-[#292E3A]">
                              {r.category || 'Basic'}
                            </span>
                          </td>
                          <td className="py-2 px-3 text-slate-700 dark:text-[#C9D2DC] max-w-xs font-mono whitespace-pre-wrap" title={r.input}>
                            {r.input}
                            {isInvalidInput && (
                              <div className="mt-1 text-[10px] text-rose-600 dark:text-rose-400 font-sans font-medium flex items-center gap-1">
                                <span className="material-symbols-outlined text-xs">gpp_bad</span>
                                <span>{r.validation_message || 'Failed structural contract'}</span>
                              </div>
                            )}
                          </td>
                          <td className="py-2 px-3">
                            {isInvalidInput ? (
                              <div className="w-full px-2 py-1 text-xs font-mono rounded border border-rose-300 dark:border-rose-800 bg-rose-50/50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 italic">
                                (Invalid input rejected by validator)
                              </div>
                            ) : (
                              <textarea
                                rows={Math.min(Math.max((val || '').split('\n').length, 1), 6)}
                                value={val}
                                onChange={(e) => handleOutputChange(r.id, e.target.value)}
                                placeholder="(empty output)"
                                className={`w-full px-2 py-1 text-xs font-mono rounded border ${
                                  isOk ? 'border-emerald-300 dark:border-emerald-700/60 bg-emerald-50/30 dark:bg-emerald-950/20 text-emerald-900 dark:text-emerald-300 focus:bg-white dark:focus:bg-[#171B25]' : 'border-rose-300 dark:border-rose-700/60 bg-rose-50/30 dark:bg-rose-950/20 text-rose-900 dark:text-rose-300'
                                } focus:outline-none focus:ring-1 focus:ring-[#004AC6] dark:focus:ring-[#8A6BFF] resize-y`}
                              />
                            )}
                            {r.error_message && !isInvalidInput && (
                              <details className="mt-1.5 text-[11px] text-rose-600 dark:text-rose-400 group">
                                <summary className="cursor-pointer font-bold select-none hover:underline flex items-center gap-1 text-[10px]">
                                  <span className="material-symbols-outlined text-xs">terminal</span>
                                  <span>View Execution Error / Traceback</span>
                                </summary>
                                <pre className="mt-1 p-2 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 rounded font-mono text-[10px] text-rose-900 dark:text-rose-200 whitespace-pre-wrap max-h-36 overflow-y-auto">
                                  {r.error_message}
                                </pre>
                              </details>
                            )}
                          </td>
                          <td className="py-2 px-3">
                            <span
                              className={`px-1.5 py-0.5 rounded text-[10px] font-bold inline-flex items-center gap-1 ${
                                isInvalidInput
                                  ? 'bg-rose-100 dark:bg-rose-950/80 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-700'
                                  : hasBadNaN
                                  ? 'bg-rose-100 dark:bg-rose-950/80 text-rose-800 dark:text-rose-300 border border-rose-300 dark:border-rose-700'
                                  : isOk
                                  ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                                  : r.status === 'EMPTY_OUTPUT'
                                  ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                                  : 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                              }`}
                            >
                              {isInvalidInput ? 'INVALID_INPUT' : (hasBadNaN ? 'EXECUTION_FAILED' : r.status)}
                            </span>
                          </td>
                          <td className="py-2 px-3 text-right text-slate-500 dark:text-[#C9D2DC]">{r.duration_ms}ms</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-[#151923] border-t border-slate-200 dark:border-[#292E3A] flex items-center justify-between gap-3">
          <div className="text-xs text-slate-500 dark:text-[#C9D2DC] font-mono">
            {selectedCount} of {totalCount} test cases selected for approval
          </div>

          <div className="flex items-center gap-2">
            <button
              id="btn-close-reference"
              onClick={() => setIsReferenceModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold bg-white dark:bg-[#171B25] border border-slate-200 dark:border-[#292E3A] text-slate-700 dark:text-[#C9D2DC] rounded-xl hover:bg-slate-100 dark:hover:bg-[#292E3A] transition-colors shadow-xs"
            >
              Cancel
            </button>
            <button
              id="btn-approve-reference"
              onClick={handleApprove}
              disabled={selectedCount === 0}
              className="px-5 py-2 text-xs font-semibold bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors flex items-center gap-1.5 shadow-xs disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-base">task_alt</span>
              <span>Approve &amp; Mark Verified ({selectedCount})</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
