import React from 'react';
import { useApp } from '../context/AppContext';

const STEPS = [
  { id: 1, key: 'question', label: 'Question Entry', view: 'lab-exercise', icon: 'edit_document' },
  { id: 2, key: 'analysis', label: 'Question Analysis', view: 'question-analysis', icon: 'analytics' },
  { id: 3, key: 'generator', label: 'Generate Test Cases', view: 'test-case-generator', icon: 'dataset' },
  { id: 4, key: 'reference', label: 'Reference Solution', view: 'test-case-viewer', icon: 'verified_user' },
  { id: 5, key: 'review', label: 'Review & Approve', view: 'test-case-viewer', icon: 'rule' },
  { id: 6, key: 'execute', label: 'Student Execution', view: 'test-execution', icon: 'play_circle' },
  { id: 7, key: 'export', label: 'Export Results', view: 'test-case-viewer', icon: 'download_for_offline' }
];

export const WorkflowProgressBar = () => {
  const { currentView, navigate, testCases, analysis, statement } = useApp();

  // Determine active step index (1-based)
  const getActiveStep = () => {
    if (currentView === 'dashboard' || currentView === 'lab-exercise') return 1;
    if (currentView === 'question-analysis') return 2;
    if (currentView === 'test-case-generator') return 3;
    if (currentView === 'test-case-viewer') {
      const hasVerified = testCases.some((tc) => tc.reference_verified || tc.is_valid);
      return hasVerified ? 5 : 4;
    }
    if (currentView === 'code-playground' || currentView === 'test-execution') return 6;
    return 1;
  };

  const activeStep = getActiveStep();

  // Enable navigation to previously unlocked steps
  const canNavigateTo = (stepId) => {
    if (stepId === 1) return true;
    if (stepId === 2) return Boolean(analysis || statement.trim());
    if (stepId === 3) return Boolean(analysis);
    if (stepId === 4 || stepId === 5) return Boolean(testCases && testCases.length > 0);
    if (stepId === 6) return Boolean(testCases && testCases.length > 0);
    if (stepId === 7) return Boolean(testCases && testCases.length > 0);
    return false;
  };

  const handleStepClick = (step) => {
    if (canNavigateTo(step.id)) {
      navigate(step.view);
    }
  };

  const activeStepObj = STEPS.find((s) => s.id === activeStep) || STEPS[0];
  const progressPct = Math.round((activeStep / STEPS.length) * 100);

  return (
    <div className="w-full bg-white dark:bg-[#11141D] border border-slate-200 dark:border-[#292E3A] rounded-xl px-3 sm:px-4 py-2.5 sm:py-3 shadow-xs mb-4 sm:mb-6 transition-colors">
      {/* Compact Mobile & Tablet Stepper (< 1024px) */}
      <div className="lg:hidden space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="px-2 py-0.5 rounded-md bg-[#004AC6] dark:bg-[#8A6BFF] text-white font-mono text-[11px] font-bold shrink-0">
              Step {activeStep}/{STEPS.length}
            </span>
            <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-[#F4F6FA] truncate">
              {activeStepObj.label}
            </span>
          </div>
          <span className="text-[11px] font-mono font-semibold text-slate-500 dark:text-[#C9D2DC] shrink-0">
            {progressPct}%
          </span>
        </div>

        <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-[#292E3A] overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#004AC6] to-[#087BFF] dark:from-[#8A6BFF] dark:to-[#00D9FF] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="grid grid-cols-7 gap-1">
          {STEPS.map((step) => {
            const isCompleted = activeStep > step.id;
            const isCurrent = activeStep === step.id;
            const isAccessible = canNavigateTo(step.id);
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => handleStepClick(step)}
                disabled={!isAccessible}
                aria-label={`Step ${step.id}: ${step.label}`}
                title={`Step ${step.id}: ${step.label}`}
                className={`h-7 rounded-md font-mono text-[11px] font-bold flex items-center justify-center transition-all ${
                  isCompleted
                    ? 'bg-emerald-600 text-white'
                    : isCurrent
                    ? 'bg-[#004AC6] dark:bg-[#8A6BFF] text-white ring-2 ring-blue-200 dark:ring-[#8A6BFF]/30'
                    : 'bg-slate-100 dark:bg-[#171B25] text-slate-500 dark:text-[#C9D2DC] border border-slate-200 dark:border-[#292E3A]'
                } ${isAccessible ? 'cursor-pointer' : 'cursor-not-allowed opacity-45'}`}
              >
                {isCompleted ? (
                  <span className="material-symbols-outlined text-xs">check</span>
                ) : (
                  step.id
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Desktop Stepper (>= 1024px) — Unchanged */}
      <div className="hidden lg:block overflow-x-auto">
        <div className="flex items-center justify-between min-w-[680px]">
        {STEPS.map((step, idx) => {
          const isCompleted = activeStep > step.id;
          const isCurrent = activeStep === step.id;
          const isAccessible = canNavigateTo(step.id);

          return (
            <React.Fragment key={step.id}>
              {/* Step Item */}
              <button
                type="button"
                onClick={() => handleStepClick(step)}
                disabled={!isAccessible}
                className={`flex items-center gap-2 text-left group transition-all ${
                  isAccessible ? 'cursor-pointer' : 'cursor-not-allowed opacity-45'
                }`}
                title={isAccessible ? `Go to Step ${step.id}: ${step.label}` : `Complete previous steps to unlock ${step.label}`}
              >
                {/* Circle Icon Badge */}
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center font-mono text-xs font-bold transition-all shrink-0 ${
                    isCompleted
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : isCurrent
                      ? 'bg-[#004AC6] dark:bg-[#8A6BFF] text-white shadow-xs ring-2 ring-blue-200 dark:ring-[#8A6BFF]/30'
                      : 'bg-slate-100 dark:bg-[#171B25] text-slate-500 dark:text-[#C9D2DC] border border-slate-200 dark:border-[#292E3A]'
                  }`}
                >
                  {isCompleted ? (
                    <span className="material-symbols-outlined text-sm">check</span>
                  ) : (
                    <span>{step.id}</span>
                  )}
                </div>

                {/* Step Text */}
                <div className="min-w-0">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 dark:text-[#C9D2DC]/60 font-semibold">
                    Step {step.id}
                  </div>
                  <div
                    className={`text-xs font-semibold whitespace-nowrap ${
                      isCurrent
                        ? 'text-[#004AC6] dark:text-[#8A6BFF]'
                        : isCompleted
                        ? 'text-slate-800 dark:text-[#F4F6FA]'
                        : 'text-slate-500 dark:text-[#C9D2DC]/70'
                    }`}
                  >
                    {step.label}
                  </div>
                </div>
              </button>

              {/* Connector line between steps */}
              {idx < STEPS.length - 1 && (
                <div className="flex-1 mx-2.5 h-0.5 bg-slate-200 dark:bg-[#292E3A] relative">
                  <div
                    className="h-full bg-emerald-500 transition-all duration-300"
                    style={{ width: isCompleted ? '100%' : '0%' }}
                  />
                </div>
              )}
            </React.Fragment>
          );
        })}
        </div>
      </div>
    </div>
  );
};

export default WorkflowProgressBar;
