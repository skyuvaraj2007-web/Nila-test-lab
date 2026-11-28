import React from 'react';
import { useApp } from '../context/AppContext';
import { getBackendTargetLabel } from '../services/api';

const navItems = [
  { id: 'dashboard', label: 'Dashboard', icon: 'space_dashboard' },
  { id: 'lab-exercise', label: '1. Question Entry', icon: 'edit_document' },
  { id: 'question-analysis', label: '2. Analysis', icon: 'analytics' },
  { id: 'test-case-generator', label: '3. Test Cases', icon: 'dataset' },
  { id: 'test-case-viewer', label: '4. Reference & Review', icon: 'rule' },
  { id: 'test-execution', label: '5. Student Execution', icon: 'play_circle' },
  { id: 'code-playground', label: 'Playground', icon: 'code' },
  { id: 'history', label: 'History', icon: 'history' },
  { id: 'about', label: 'About', icon: 'info' }
];

export const Sidebar = ({ mobileOpen, setMobileOpen }) => {
  const { currentView, navigate, isBackendHealthy, testCases, analysis } = useApp();

  const handleNavClick = (id) => {
    navigate(id);
    if (setMobileOpen) setMobileOpen(false);
  };

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-40 lg:hidden backdrop-blur-xs"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-60 bg-white dark:bg-[#11141D] border-r border-[#E2E8F0] dark:border-[#292E3A] flex flex-col transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="h-14 flex items-center justify-between px-4 border-b border-[#E2E8F0] dark:border-[#292E3A]">
          <div className="flex items-center gap-2.5">
            <div className="logo-badge-container w-8 h-8 rounded-lg bg-white p-0.5 border border-slate-200/80 dark:border-[#292E3A] flex items-center justify-center shrink-0 shadow-xs overflow-hidden">
              <img
                src="/nila_logo.jpg"
                alt="Nila TestLab AI Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-sm tracking-tight text-[#121C26] dark:text-[#F4F6FA]">Nila TestLab</span>
              <span className="text-[10px] font-mono text-slate-500 dark:text-[#C9D2DC] -mt-0.5">v2.4.0 Engine</span>
            </div>
          </div>
          <button
            className="lg:hidden p-1 text-slate-500 hover:text-slate-800 dark:text-[#C9D2DC] dark:hover:text-[#F4F6FA]"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
          >
            <span className="material-symbols-outlined text-xl">close</span>
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#E4EFFD] dark:bg-[#1A2030] text-[#004AC6] dark:text-[#8A6BFF] font-semibold shadow-xs'
                    : 'text-[#434655] dark:text-[#C9D2DC] hover:bg-[#F1F5F9] dark:hover:bg-[#171B25] hover:text-[#121C26] dark:hover:text-[#F4F6FA]'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`material-symbols-outlined text-[19px] ${
                      isActive ? 'text-[#004AC6] dark:text-[#8A6BFF]' : 'text-slate-400 dark:text-[#C9D2DC]/60'
                    }`}
                  >
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </div>

                {/* Badges for active data */}
                {item.id === 'test-case-viewer' && testCases.length > 0 && (
                  <span className="px-1.5 py-0.5 text-[10px] font-mono font-semibold rounded bg-[#004AC6] dark:bg-[#8A6BFF] text-white">
                    {testCases.length}
                  </span>
                )}
                {item.id === 'question-analysis' && analysis && (
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Status Panel */}
        <div className="p-3 border-t border-[#E2E8F0] dark:border-[#292E3A] bg-slate-50/70 dark:bg-[#151923]">
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-600 dark:text-[#C9D2DC] mb-1.5">
            <span className="flex items-center gap-1.5">
              <span
                className={`w-2 h-2 rounded-full ${
                  isBackendHealthy === true
                    ? 'bg-emerald-500 animate-pulse'
                    : isBackendHealthy === false
                    ? 'bg-rose-500'
                    : 'bg-amber-400 animate-pulse'
                }`}
              />
              {isBackendHealthy === true ? 'FastAPI Active' : isBackendHealthy === false ? 'Backend Offline' : 'Connecting...'}
            </span>
            <span className="text-slate-400 dark:text-[#C9D2DC]/60 truncate max-w-[115px]" title={getBackendTargetLabel()}>
              {getBackendTargetLabel()}
            </span>
          </div>

          <div className="text-[10px] text-slate-400 dark:text-[#C9D2DC]/60 leading-tight">
            Client-Side Sandbox • Pure Rule-Based Engine
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
