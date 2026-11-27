import React, { useState } from 'react';

/**
 * Reusable, multiline-safe output/input display cell for TestCaseViewer & TestExecution.
 * - Preserves exact newlines and leading/trailing spaces via <pre className="whitespace-pre">.
 * - Automatically sizes height to content, with vertical & horizontal scrolling for large outputs.
 * - Provides inline Copy and Expand-to-Modal controls without truncating or mutating underlying data.
 */
const OutputDisplayCell = ({
  value = '',
  placeholder = '(empty)',
  variant = 'neutral', // 'neutral' | 'success' | 'warning' | 'error'
  showExpandThresholdLines = 5,
  showExpandThresholdChars = 140,
  label = 'Output'
}) => {
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const text = value === null || value === undefined ? '' : String(value);
  const isEmpty = text.length === 0;
  const lineCount = isEmpty ? 1 : text.split('\n').length;
  const isLong = lineCount > showExpandThresholdLines || text.length > showExpandThresholdChars;

  const variantClasses = {
    neutral:
      'bg-slate-50 dark:bg-[#171B25] border-slate-200 dark:border-[#292E3A] text-slate-800 dark:text-[#F4F6FA]',
    success:
      'bg-emerald-50/50 dark:bg-[#0E1E17] border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 font-semibold',
    warning:
      'bg-amber-50 dark:bg-[#1D1711] border-amber-300 dark:border-amber-700/60 text-amber-800 dark:text-amber-300 font-medium',
    error:
      'bg-rose-50 dark:bg-[#1E0F12] border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 font-medium'
  };

  const handleCopy = (e) => {
    e.stopPropagation();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <>
      <div
        className={`group relative rounded border p-2 font-mono text-[11px] leading-relaxed w-full md:min-w-[140px] md:max-w-[340px] ${
          variantClasses[variant] || variantClasses.neutral
        }`}
      >
        <div className="max-h-44 overflow-y-auto overflow-x-auto pr-10">
          {isEmpty ? (
            <span className="italic opacity-70 font-sans text-[11px]">{placeholder}</span>
          ) : (
            <pre className="whitespace-pre font-mono text-[11px] leading-relaxed m-0 select-text">
              {text}
            </pre>
          )}
        </div>

        {/* Inline Copy & Expand Controls */}
        {!isEmpty && (
          <div className="absolute top-1 right-1 flex items-center gap-0.5 bg-white/90 dark:bg-[#11141D]/90 rounded border border-slate-200/80 dark:border-[#292E3A] px-0.5 py-0.5 shadow-2xs opacity-80 group-hover:opacity-100 transition-opacity">
            <button
              type="button"
              onClick={handleCopy}
              title={`Copy full ${label.toLowerCase()}`}
              className="p-0.5 text-slate-500 hover:text-slate-900 dark:text-[#C9D2DC] dark:hover:text-white rounded cursor-pointer"
            >
              <span className="material-symbols-outlined text-[13px] block">
                {copied ? 'check' : 'content_copy'}
              </span>
            </button>
            {isLong && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setExpanded(true);
                }}
                title={`Expand full ${label.toLowerCase()} (${lineCount} lines, ${text.length} chars)`}
                className="p-0.5 text-slate-500 hover:text-[#004AC6] dark:text-[#C9D2DC] dark:hover:text-[#8A6BFF] rounded cursor-pointer"
              >
                <span className="material-symbols-outlined text-[13px] block">open_in_full</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Full Output Preview Modal */}
      {expanded && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setExpanded(false)}
        >
          <div
            className="bg-white dark:bg-[#11141D] rounded-xl border border-slate-200 dark:border-[#292E3A] shadow-2xl max-w-3xl w-full max-h-[85vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-3 bg-slate-50 dark:bg-[#151923] border-b border-slate-200 dark:border-[#292E3A] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-bold text-xs font-mono text-slate-800 dark:text-[#F4F6FA]">
                  Full {label} Preview
                </span>
                <span className="text-[11px] font-mono text-slate-500 dark:text-[#C9D2DC]">
                  ({lineCount} lines • {text.length} chars)
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="px-2.5 py-1 text-xs font-medium bg-white dark:bg-[#171B25] border border-slate-200 dark:border-[#292E3A] text-slate-700 dark:text-[#F4F6FA] rounded-lg hover:bg-slate-100 dark:hover:bg-[#292E3A] flex items-center gap-1 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm">
                    {copied ? 'check' : 'content_copy'}
                  </span>
                  <span>{copied ? 'Copied' : 'Copy Full Output'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setExpanded(false)}
                  className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-[#F4F6FA] cursor-pointer"
                >
                  <span className="material-symbols-outlined text-lg">close</span>
                </button>
              </div>
            </div>
            <div className="p-4 overflow-auto flex-1 bg-slate-50/50 dark:bg-[#0B0D14]">
              <pre className="whitespace-pre font-mono text-xs leading-relaxed text-slate-900 dark:text-[#F4F6FA] m-0 select-all">
                {text}
              </pre>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default OutputDisplayCell;
