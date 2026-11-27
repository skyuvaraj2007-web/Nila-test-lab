import React, { useRef, useState } from 'react';
import { useApp } from '../context/AppContext';

export const LabExercise = () => {
  const {
    title,
    setTitle,
    statement,
    setStatement,
    selectedLanguage,
    setSelectedLanguage,
    languages,
    constraints,
    setConstraints,
    inputFormat,
    setInputFormat,
    outputFormat,
    setOutputFormat,
    analyzeProblem,
    uploadDocument,
    resetProblemState,
    isAnalyzing,
    isUploading,
    saveCurrentToHistory,
    addToast
  } = useApp();

  const fileInputRef = useRef(null);
  const [extractionNote, setExtractionNote] = useState(null);

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (file) {
      await uploadDocument(file);
      e.target.value = '';
    }
  };

  const handleClear = () => {
    if (resetProblemState) resetProblemState();
    setTitle('');
    setStatement('');
    setConstraints('');
    setInputFormat('');
    setOutputFormat('');
    setExtractionNote(null);
  };

  // Helper: Auto-extract format and constraint sections from statement
  const handleAutoExtract = () => {
    if (!statement.trim()) {
      addToast('Please enter a problem statement to extract fields from.', 'warning');
      return;
    }

    let foundAny = false;
    const text = statement;

    // Extract Input Format
    const inputMatch = text.match(/Input Format\s*:\s*([\s\S]*?)(?=(?:Output Format|Constraints|\n\n[A-Z]|$))/i);
    if (inputMatch && inputMatch[1].trim()) {
      setInputFormat(inputMatch[1].trim());
      foundAny = true;
    }

    // Extract Output Format
    const outputMatch = text.match(/Output Format\s*:\s*([\s\S]*?)(?=(?:Input Format|Constraints|\n\n[A-Z]|$))/i);
    if (outputMatch && outputMatch[1].trim()) {
      setOutputFormat(outputMatch[1].trim());
      foundAny = true;
    }

    // Extract Constraints
    const constraintsMatch = text.match(/Constraints\s*:\s*([\s\S]*?)(?=(?:Input Format|Output Format|\n\n[A-Z]|$))/i);
    if (constraintsMatch && constraintsMatch[1].trim()) {
      setConstraints(constraintsMatch[1].trim());
      foundAny = true;
    }

    if (foundAny) {
      setExtractionNote('Fields extracted from statement. You can refine or edit them below.');
      addToast('Extracted format sections from problem text.', 'success');
    } else {
      setExtractionNote('No explicit "Input Format:" or "Output Format:" headers detected. Please specify them manually below.');
      addToast('No standard format headers found. Please specify manually.', 'info');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Combine structured input into statement cleanly
    const fullStatement = [
      statement.trim(),
      inputFormat.trim() ? `\nInput Format:\n${inputFormat.trim()}` : '',
      outputFormat.trim() ? `\nOutput Format:\n${outputFormat.trim()}` : '',
      constraints.trim() ? `\nConstraints:\n${constraints.trim()}` : ''
    ]
      .filter(Boolean)
      .join('\n');

    analyzeProblem({
      statement: fullStatement,
      title,
      constraints,
      language: selectedLanguage
    });
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-[#292E3A]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 text-xs font-mono font-bold bg-blue-100 dark:bg-[#171B25] text-[#004AC6] dark:text-[#8A6BFF] border border-blue-200 dark:border-[#292E3A] rounded">
              Step 1 of 7
            </span>
            <span className="text-slate-300 dark:text-[#292E3A]">|</span>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-[#F4F6FA]">
              Question Entry
            </h1>
            <span className="px-2 py-0.5 text-[10px] font-mono font-semibold bg-emerald-50 dark:bg-[#171B25] text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-[#292E3A] rounded">
              Normal Mode
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-[#C9D2DC]">
            Provide problem specification, input/output contracts, and mathematical constraints.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {statement && (
            <button
              onClick={saveCurrentToHistory}
              type="button"
              className="px-3.5 py-1.5 text-xs font-medium bg-white dark:bg-[#171B25] border border-slate-200 dark:border-[#292E3A] text-slate-700 dark:text-[#C9D2DC] rounded-lg hover:bg-slate-50 dark:hover:bg-[#1F2536] transition-colors flex items-center gap-1.5 shadow-xs"
            >
              <span className="material-symbols-outlined text-sm text-[#004AC6] dark:text-[#8A6BFF]">bookmark_add</span>
              <span>Save Draft</span>
            </button>
          )}
        </div>
      </div>

      {/* Main 12-Column Form */}
      <form onSubmit={handleSubmit} className="bg-white dark:bg-[#11141D] rounded-xl border border-slate-200 dark:border-[#292E3A] shadow-xs p-6 space-y-6">
        <div className="grid grid-cols-12 gap-5">
          {/* 8-col: Exercise Title */}
          <div className="col-span-12 md:col-span-8 space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-[#C9D2DC] font-mono">
              Exercise Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Factorial of a Number, Two Sum, Sliding Window Maximum..."
              className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-[#292E3A] bg-white dark:bg-[#171B25] text-slate-800 dark:text-[#F4F6FA] focus:border-[#004AC6] dark:focus:border-[#8A6BFF] focus:ring-1 focus:ring-[#004AC6] dark:focus:ring-[#8A6BFF] font-medium"
            />
          </div>

          {/* 4-col: Target Language */}
          <div className="col-span-12 md:col-span-4 space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-[#C9D2DC] font-mono">
              Programming Language <span className="text-rose-500">*</span>
            </label>
            <select
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              className="w-full px-3 py-2 text-xs font-mono rounded-lg border border-slate-300 dark:border-[#292E3A] bg-white dark:bg-[#171B25] text-slate-800 dark:text-[#F4F6FA] focus:border-[#004AC6] dark:focus:border-[#8A6BFF] focus:ring-1 focus:ring-[#004AC6] dark:focus:ring-[#8A6BFF]"
            >
              {languages.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name} ({l.version || l.compiler})
                </option>
              ))}
            </select>
          </div>

          {/* 12-col: Problem Statement */}
          <div className="col-span-12 space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-[#C9D2DC] font-mono">
                Problem Statement <span className="text-rose-500">*</span>
              </label>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleAutoExtract}
                  className="text-xs text-[#004AC6] dark:text-[#8A6BFF] hover:underline flex items-center gap-1 font-semibold"
                  title="Extract Input Format, Output Format, and Constraints from statement text"
                >
                  <span className="material-symbols-outlined text-sm">auto_fix_high</span>
                  <span>Auto-Extract Format Fields</span>
                </button>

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
                  className="text-xs text-slate-600 dark:text-[#C9D2DC] hover:text-[#004AC6] dark:hover:text-[#8A6BFF] flex items-center gap-1"
                >
                  <span className="material-symbols-outlined text-sm">
                    {isUploading ? 'progress_activity' : 'attachment'}
                  </span>
                  <span>{isUploading ? 'Extracting...' : 'Attach PDF/Code'}</span>
                </button>
              </div>
            </div>

            <textarea
              id="dashboard-statement-textarea"
              rows={8}
              value={statement}
              onChange={(e) => setStatement(e.target.value)}
              placeholder="Enter or paste the complete problem statement description here..."
              required
              className="w-full p-3 font-mono text-xs text-slate-800 dark:text-[#F4F6FA] bg-slate-50/60 dark:bg-[#171B25] rounded-lg border border-slate-300 dark:border-[#292E3A] focus:border-[#004AC6] dark:focus:border-[#8A6BFF] focus:bg-white dark:focus:bg-[#0B0D13] focus:ring-1 focus:ring-[#004AC6] dark:focus:ring-[#8A6BFF] leading-relaxed resize-y"
            />
          </div>

          {/* Extraction notice */}
          {extractionNote && (
            <div className="col-span-12 p-3 rounded-lg bg-blue-50/80 dark:bg-[#171B25] border border-blue-200 dark:border-[#292E3A] text-xs text-blue-900 dark:text-[#C9D2DC] flex items-center gap-2">
              <span className="material-symbols-outlined text-sm text-[#004AC6] dark:text-[#8A6BFF]">info</span>
              <span>{extractionNote}</span>
            </div>
          )}

          {/* 4-col: Input Format (stdin) */}
          <div className="col-span-12 md:col-span-4 space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-[#C9D2DC] font-mono">
              Input Format (STDIN)
            </label>
            <textarea
              rows={4}
              value={inputFormat}
              onChange={(e) => setInputFormat(e.target.value)}
              placeholder="e.g. Line 1: An integer N&#10;Line 2: N space-separated integers"
              className="w-full p-2.5 font-mono text-xs text-slate-800 dark:text-[#F4F6FA] bg-slate-50/60 dark:bg-[#171B25] rounded-lg border border-slate-300 dark:border-[#292E3A] focus:border-[#004AC6] dark:focus:border-[#8A6BFF] focus:bg-white dark:focus:bg-[#0B0D13] focus:ring-1 focus:ring-[#004AC6] dark:focus:ring-[#8A6BFF] resize-y"
            />
          </div>

          {/* 4-col: Output Format (stdout) */}
          <div className="col-span-12 md:col-span-4 space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-[#C9D2DC] font-mono">
              Output Format (STDOUT)
            </label>
            <textarea
              rows={4}
              value={outputFormat}
              onChange={(e) => setOutputFormat(e.target.value)}
              placeholder="e.g. An integer representing the computed result"
              className="w-full p-2.5 font-mono text-xs text-slate-800 dark:text-[#F4F6FA] bg-slate-50/60 dark:bg-[#171B25] rounded-lg border border-slate-300 dark:border-[#292E3A] focus:border-[#004AC6] dark:focus:border-[#8A6BFF] focus:bg-white dark:focus:bg-[#0B0D13] focus:ring-1 focus:ring-[#004AC6] dark:focus:ring-[#8A6BFF] resize-y"
            />
          </div>

          {/* 4-col: Constraints */}
          <div className="col-span-12 md:col-span-4 space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-[#C9D2DC] font-mono">
              Mathematical Constraints
            </label>
            <textarea
              rows={4}
              value={constraints}
              onChange={(e) => setConstraints(e.target.value)}
              placeholder="e.g. 0 <= N <= 20&#10;-10^9 <= nums[i] <= 10^9"
              className="w-full p-2.5 font-mono text-xs text-slate-800 dark:text-[#F4F6FA] bg-slate-50/60 dark:bg-[#171B25] rounded-lg border border-slate-300 dark:border-[#292E3A] focus:border-[#004AC6] dark:focus:border-[#8A6BFF] focus:bg-white dark:focus:bg-[#0B0D13] focus:ring-1 focus:ring-[#004AC6] dark:focus:ring-[#8A6BFF] resize-y"
            />
          </div>
        </div>

        {/* Footer Actions */}
        <div className="pt-4 border-t border-slate-200 dark:border-[#292E3A] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-[#C9D2DC]">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>Rule-Based AST Parser • Normal Mode Active</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleClear}
              className="px-4 py-2 text-xs font-medium text-slate-600 dark:text-[#C9D2DC] hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg transition-colors cursor-pointer"
            >
              Clear Form
            </button>

            <button
              id="btn-analyze-question"
              type="submit"
              disabled={isAnalyzing || !statement.trim()}
              className="px-6 py-2.5 text-xs font-semibold bg-[#004AC6] dark:bg-[#8A6BFF] text-white rounded-lg hover:bg-blue-700 dark:hover:bg-[#A18BFF] active:scale-[0.98] transition-all flex items-center gap-2 shadow-xs disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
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
      </form>
    </div>
  );
};

export default LabExercise;
