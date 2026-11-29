import React, { useEffect, useRef, useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import ToastContainer from './components/ToastContainer';
import { ReferenceSolutionModal } from './components/ReferenceSolutionModal';
import SplashScreen from './components/SplashScreen';
import WorkflowProgressBar from './components/WorkflowProgressBar';
import {
  exitAndroidApp,
  hideNativeSplashSafely,
  isNativeAndroid,
  registerAndroidListeners,
  syncAndroidStatusBar,
} from './services/nativeAndroidService';

// 9 Screen Pages
import Dashboard from './pages/Dashboard';
import LabExercise from './pages/LabExercise';
import QuestionAnalysis from './pages/QuestionAnalysis';
import TestCaseGenerator from './pages/TestCaseGenerator';
import TestCaseViewer from './pages/TestCaseViewer';
import CodePlayground from './pages/CodePlayground';
import TestExecution from './pages/TestExecution';
import History from './pages/History';
import About from './pages/About';

const WORKFLOW_ORDER = [
  'dashboard',
  'lab-exercise',
  'question-analysis',
  'test-case-generator',
  'test-case-viewer',
  'code-playground',
  'test-execution',
];

const MainWorkbench = () => {
  const { currentView, navigate, testCases, theme, addToast } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  const lastBackPressRef = useRef(0);

  useEffect(() => {
    hideNativeSplashSafely();
  }, []);

  useEffect(() => {
    syncAndroidStatusBar(theme);
  }, [theme]);

  useEffect(() => {
    return registerAndroidListeners({
      onNetworkChange: (status) => {
        const offline = status && status.connected === false;
        setIsOffline(Boolean(offline));
        if (offline) {
          addToast('Network offline. Local browser WASM execution remains available; backend analysis requires connectivity.', 'warning');
        }
      },
      onBackPress: () => {
        if (mobileOpen) {
          setMobileOpen(false);
          return;
        }
        const idx = WORKFLOW_ORDER.indexOf(currentView);
        if (idx > 0) {
          navigate(WORKFLOW_ORDER[idx - 1]);
          return;
        }
        if (currentView !== 'dashboard') {
          navigate('dashboard');
          return;
        }
        const now = Date.now();
        if (now - lastBackPressRef.current < 2000) {
          exitAndroidApp();
        } else {
          lastBackPressRef.current = now;
          addToast('Press back again to exit Nila TestLab.', 'info');
        }
      },
    });
  }, [mobileOpen, currentView, navigate, addToast]);

  const renderCurrentView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard />;
      case 'lab-exercise':
        return <LabExercise />;
      case 'question-analysis':
        return <QuestionAnalysis />;
      case 'test-case-generator':
        return <TestCaseGenerator />;
      case 'test-case-viewer':
        return <TestCaseViewer />;
      case 'code-playground':
        return <CodePlayground />;
      case 'test-execution':
        return <TestExecution />;
      case 'history':
        return <History />;
      case 'about':
        return <About />;
      default:
        return <Dashboard />;
    }
  };

  const isWorkflowPage = currentView !== 'about' && currentView !== 'history';

  return (
    <div className="min-h-screen bg-[#f7f9ff] dark:bg-[#06070B] text-[#121c26] dark:text-[#F4F6FA] flex flex-col antialiased transition-colors duration-150">
      <SplashScreen />
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <Header setMobileOpen={setMobileOpen} />

      <main className="flex-1 lg:ml-60 pt-[calc(4.25rem+env(safe-area-inset-top,0px))] pb-[calc(2rem+env(safe-area-inset-bottom,0px))] px-3 sm:px-6 lg:px-8 min-w-0 max-w-full overflow-x-hidden">
        <div className="max-w-[1600px] mx-auto w-full">
          {isOffline && isNativeAndroid() && (
            <div className="mb-4 px-4 py-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200 text-xs font-medium flex items-center justify-between">
              <span>Offline mode: Browser WASM execution works locally; question analysis &amp; test generation need internet.</span>
            </div>
          )}
          {isWorkflowPage && <WorkflowProgressBar />}
          {renderCurrentView()}
        </div>
      </main>

      <ToastContainer />
      <ReferenceSolutionModal testCases={testCases} />
    </div>
  );
};

export const App = () => {
  return (
    <AppProvider>
      <MainWorkbench />
    </AppProvider>
  );
};

export default App;
