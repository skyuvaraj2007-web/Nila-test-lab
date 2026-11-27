import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import ToastContainer from './components/ToastContainer';
import { ReferenceSolutionModal } from './components/ReferenceSolutionModal';
import SplashScreen from './components/SplashScreen';
import WorkflowProgressBar from './components/WorkflowProgressBar';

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

const MainWorkbench = () => {
  const { currentView, testCases } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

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

      <main className="flex-1 lg:ml-60 pt-20 pb-12 px-3 sm:px-6 lg:px-8 min-w-0 max-w-full overflow-x-hidden">
        <div className="max-w-[1600px] mx-auto w-full">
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
