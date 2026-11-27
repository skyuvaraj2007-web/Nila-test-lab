import React, { createContext, useContext, useState, useEffect, useCallback, useRef, useMemo } from 'react';
import apiService from '../services/api';
import dbService from '../services/db';
import browserExecutionService, { BROWSER_LANGUAGES } from '../services/browserExecutionService';
import { hasUnintendedUndefinedOrNaN } from '../services/outputCaptureEngine';
import { reEvaluateTestCases } from '../services/verificationManager';

export const AppContext = createContext(null);

export function computeQuestionKey(exerciseId, title, statement, constraints) {
  if (exerciseId) return `q_${exerciseId}`;
  const raw = `${(title || '').trim()}::${(statement || '').trim()}::${(constraints || '').trim()}`;
  if (!raw || raw === '::::') return 'default_question';
  let hash = 0;
  for (let i = 0; i < raw.length; i++) {
    hash = ((hash << 5) - hash) + raw.charCodeAt(i);
    hash |= 0;
  }
  return `q_${Math.abs(hash).toString(36)}`;
}

export const AppProvider = ({ children }) => {
  // Working Session Cache for Student Persistence across page reloads
  const SESSION_KEY = 'nila_student_session_v1';
  const getCachedSession = () => {
    try {
      if (typeof window === 'undefined') return null;
      const s = window.sessionStorage.getItem(SESSION_KEY) || window.sessionStorage.getItem('nila_active_session');
      return s ? JSON.parse(s) : null;
    } catch (_) {
      return null;
    }
  };
  const cachedSession = getCachedSession();

  // Navigation & View State
  const [currentView, setCurrentView] = useState(() => {
    const hash = window.location.hash.replace('#', '');
    const validViews = [
      'dashboard',
      'lab-exercise',
      'question-analysis',
      'test-case-generator',
      'test-case-viewer',
      'code-playground',
      'test-execution',
      'history',
      'about'
    ];
    return validViews.includes(hash) ? hash : 'dashboard';
  });

  // Backend Health
  const [isBackendHealthy, setIsBackendHealthy] = useState(null);
  const [healthInfo, setHealthInfo] = useState(null);

  // Languages Registry (Initialized with Browser WebAssembly runtimes)
  const [languages, setLanguages] = useState(BROWSER_LANGUAGES);
  const [selectedLanguage, setSelectedLanguage] = useState(() => cachedSession?.selectedLanguage || 'python');

  // Single Unified Workflow Mode: Normal Mode (Reference Solution Verified)
  const [workflowMode, setWorkflowMode] = useState('manual');

  // Theme State ('light' vs 'dark')
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('nila_theme') || cachedSession?.theme || 'light';
    } catch (e) {
      return 'light';
    }
  });

  useEffect(() => {
    try {
      if (theme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
      localStorage.setItem('nila_theme', theme);
    } catch (e) {}
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  // Exercise / Question State & Persistent 5-Field Date Tracking
  const [exerciseId, _setExerciseId] = useState(() => cachedSession?.exerciseId || null);
  const [exerciseCreatedAt, setExerciseCreatedAt] = useState(() => cachedSession?.exerciseCreatedAt || null);
  const [exerciseFirstVerifiedAt, setExerciseFirstVerifiedAt] = useState(() => cachedSession?.exerciseFirstVerifiedAt || null);
  const [exerciseUpdatedAt, setExerciseUpdatedAt] = useState(() => cachedSession?.exerciseUpdatedAt || null);
  const [exerciseLastModifiedAt, setExerciseLastModifiedAt] = useState(() => cachedSession?.exerciseLastModifiedAt || null);
  const [exerciseLastExecutedAt, setExerciseLastExecutedAt] = useState(() => cachedSession?.exerciseLastExecutedAt || null);
  const [exerciseVersion, setExerciseVersion] = useState(() => cachedSession?.exerciseVersion || 1);
  const [title, _setTitle] = useState(() => cachedSession?.title || '');
  const [statement, _setStatement] = useState(() => cachedSession?.statement || '');
  const [constraints, _setConstraints] = useState(() => cachedSession?.constraints || '');
  const [inputFormat, setInputFormat] = useState(() => cachedSession?.inputFormat || '');
  const [outputFormat, setOutputFormat] = useState(() => cachedSession?.outputFormat || '');

  const exerciseIdRef = useRef(cachedSession?.exerciseId || null);
  const titleRef = useRef(cachedSession?.title || '');
  const statementRef = useRef(cachedSession?.statement || '');
  const constraintsRef = useRef(cachedSession?.constraints || '');

  const setExerciseId = useCallback((val) => {
    exerciseIdRef.current = typeof val === 'function' ? val(exerciseIdRef.current) : val;
    _setExerciseId(val);
  }, []);

  const setTitle = useCallback((val) => {
    const nextVal = typeof val === 'function' ? val(titleRef.current) : val;
    titleRef.current = nextVal;
    _setTitle(val);
    try {
      if (typeof window !== 'undefined') {
        const s = window.sessionStorage.getItem(SESSION_KEY);
        const obj = s ? JSON.parse(s) : {};
        obj.title = nextVal;
        window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(obj));
        window.sessionStorage.setItem('nila_active_session', JSON.stringify(obj));
      }
    } catch (_) {}
  }, []);

  const setStatement = useCallback((val) => {
    const nextVal = typeof val === 'function' ? val(statementRef.current) : val;
    const prevVal = statementRef.current;
    statementRef.current = nextVal;
    _setStatement(val);
    if (prevVal && nextVal !== prevVal && exerciseCreatedAt) {
      const nowIso = new Date().toISOString();
      setExerciseLastModifiedAt(nowIso);
      setExerciseUpdatedAt(nowIso);
      setExerciseVersion((v) => (v || 1) + 1);
    }
    try {
      if (typeof window !== 'undefined') {
        const s = window.sessionStorage.getItem(SESSION_KEY);
        const obj = s ? JSON.parse(s) : {};
        obj.statement = nextVal;
        window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(obj));
        window.sessionStorage.setItem('nila_active_session', JSON.stringify(obj));
      }
    } catch (_) {}
  }, [exerciseCreatedAt]);

  const setConstraints = useCallback((val) => {
    const nextVal = typeof val === 'function' ? val(constraintsRef.current) : val;
    const prevVal = constraintsRef.current;
    constraintsRef.current = nextVal;
    _setConstraints(val);
    if (prevVal !== undefined && nextVal !== prevVal && exerciseCreatedAt) {
      const nowIso = new Date().toISOString();
      setExerciseLastModifiedAt(nowIso);
      setExerciseUpdatedAt(nowIso);
      setExerciseVersion((v) => (v || 1) + 1);
    }
  }, [exerciseCreatedAt]);

  const getActiveQuestionKey = useCallback(() => {
    return computeQuestionKey(exerciseIdRef.current, titleRef.current, statementRef.current, constraintsRef.current);
  }, []);

  // Analysis Result
  const [analysis, setAnalysis] = useState(() => cachedSession?.analysis || null);

  // Generated Test Cases
  const [testCases, setTestCases] = useState(() => {
    const raw = cachedSession?.testCases || [];
    return reEvaluateTestCases(raw, cachedSession?.statement || '');
  });

  // Generator Config
  const [categoryCounts, setCategoryCounts] = useState({
    basic: 5,
    boundary: 4,
    edge: 3,
    invalid: 2,
    random: 6
  });
  const [categoriesEnabled, setCategoriesEnabled] = useState({
    basic: true,
    boundary: true,
    edge: true,
    invalid: true,
    random: true
  });
  const [prngSeed, setPrngSeed] = useState('0x7E3F1A');
  const [avoidDuplicates, setAvoidDuplicates] = useState(true);
  const [targetCount, setTargetCount] = useState(() => cachedSession?.targetCount || 10);

  // Playground & Execution State
  const [code, _setCode] = useState(() => cachedSession?.code || '');
  const hasInitializedCodeRef = useRef(Boolean(cachedSession?.code));
  const setCode = useCallback((newCode) => {
    hasInitializedCodeRef.current = true;
    _setCode(newCode);
  }, []);
  const [stdin, setStdin] = useState(() => cachedSession?.stdin || '');
  const [stdout, setStdout] = useState(() => cachedSession?.stdout || '');
  const [executionResults, setExecutionResults] = useState(() => cachedSession?.executionResults || null);
  const [studentExecutionResults, setStudentExecutionResults] = useState(() => cachedSession?.studentExecutionResults || null);
  const [executionDetails, setExecutionDetails] = useState(() => cachedSession?.executionDetails || null);
  const [isExecutingCode, setIsExecutingCode] = useState(false);
  const [isExecutingTests, setIsExecutingTests] = useState(false);

  // UI / Async Loaders
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [toasts, setToasts] = useState([]);

  // Custom Reference Solution Engine State (Strictly isolated from student playground code)
  const [referenceLanguage, setReferenceLanguage] = useState('python');
  const [referenceCode, setReferenceCode] = useState('');
  const [referenceResults, setReferenceResults] = useState(null);
  const [isExecutingReference, setIsExecutingReference] = useState(false);
  const [isReferenceModalOpen, setIsReferenceModalOpen] = useState(false);

  // Universal Approved Reference Solutions Store (Source of Truth)
  // Maps `${questionKey}::${language}` => { questionKey, language, code, status: 'APPROVED', approvedAt, approvedTestCaseIds, testCaseCount }
  const [approvedReferenceSolutions, setApprovedReferenceSolutions] = useState(() => {
    try {
      if (typeof window !== 'undefined') {
        const saved = window.sessionStorage.getItem('nila_approved_reference_solutions');
        return saved ? JSON.parse(saved) : (cachedSession?.approvedReferenceSolutions || {});
      }
    } catch (_) {}
    return {};
  });

  // Student Submissions Store (Preserved separately per question + language)
  // Maps `${questionKey}::${language}` => studentSourceCode
  const [studentSubmissions, setStudentSubmissions] = useState(() => {
    try {
      if (typeof window !== 'undefined') {
        const saved = window.sessionStorage.getItem('nila_student_submissions');
        return saved ? JSON.parse(saved) : (cachedSession?.studentSubmissions || {});
      }
    } catch (_) {}
    return {};
  });

  // Active Solution Mode: 'reference' (Approved Reference Solution) vs 'student' (Student Submission)
  const [activeSolutionMode, setActiveSolutionMode] = useState(() => cachedSession?.activeSolutionMode || 'student');

  // Computed Question Key for deterministic question-level association
  const currentQuestionKey = useMemo(() => {
    return computeQuestionKey(exerciseId, title, statement, constraints);
  }, [exerciseId, title, statement, constraints]);

  // Persist approved solutions and student submissions to sessionStorage
  useEffect(() => {
    try {
      if (typeof window !== 'undefined') {
        window.sessionStorage.setItem('nila_approved_reference_solutions', JSON.stringify(approvedReferenceSolutions));
        window.sessionStorage.setItem('nila_student_submissions', JSON.stringify(studentSubmissions));
      }
    } catch (_) {}
  }, [approvedReferenceSolutions, studentSubmissions]);

  // Helper: Retrieve approved reference solution matching both Question ID and Language
  const getApprovedReferenceSolution = useCallback((qKey, langId) => {
    const targetQKey = qKey || getActiveQuestionKey() || currentQuestionKey;
    const targetLang = (langId || selectedLanguage || '').toLowerCase().trim();
    const lookupKey = `${targetQKey}::${targetLang}`;
    const entry = approvedReferenceSolutions[lookupKey];
    if (!entry) return null;
    if (entry.status !== 'APPROVED') return null;
    if (!entry.code || !entry.code.trim()) return null;
    if (entry.language !== targetLang) return null;
    return entry;
  }, [getActiveQuestionKey, currentQuestionKey, selectedLanguage, approvedReferenceSolutions]);

  // Helper: Synchronize approved reference solution into active editor and Test Harness
  const syncApprovedReferenceSolution = useCallback((langId) => {
    const targetLang = (langId || selectedLanguage || '').toLowerCase().trim();
    const approved = getApprovedReferenceSolution(currentQuestionKey, targetLang);
    if (approved) {
      // Preserve current student code if in student mode
      if (activeSolutionMode === 'student' && code && code.trim()) {
        const subKey = `${currentQuestionKey}::${selectedLanguage.toLowerCase().trim()}`;
        setStudentSubmissions((prev) => ({ ...prev, [subKey]: code }));
      }
      setActiveSolutionMode('reference');
      setCode(approved.code);
      if (selectedLanguage !== targetLang) {
        setSelectedLanguage(targetLang);
      }
      return approved;
    }
    return null;
  }, [currentQuestionKey, selectedLanguage, getApprovedReferenceSolution, activeSolutionMode, code]);

  // Helper: Switch active editor back to student submission
  const switchToStudentSubmission = useCallback(() => {
    const targetLang = selectedLanguage.toLowerCase().trim();
    const studentKey = `${currentQuestionKey}::${targetLang}`;
    const savedStudentCode = studentSubmissions[studentKey];
    setActiveSolutionMode('student');
    if (savedStudentCode !== undefined && savedStudentCode !== null) {
      setCode(savedStudentCode);
    } else {
      const langObj = languages.find((l) => l.id === selectedLanguage);
      const tmpl = langObj?.template || langObj?.default_template || '';
      setCode(tmpl);
    }
  }, [currentQuestionKey, selectedLanguage, studentSubmissions, languages]);

  // Toast Notification System
  const addToast = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random().toString(36).substring(2, 6);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Sync hash routing
  const navigate = useCallback((view) => {
    window.location.hash = view;
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      if (hash) {
        setCurrentView(hash);
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Fetch Health & Languages on Init
  const checkHealth = useCallback(async () => {
    try {
      const data = await apiService.checkHealth();
      setIsBackendHealthy(true);
      setHealthInfo(data);
    } catch (err) {
      setIsBackendHealthy(false);
      setHealthInfo(null);
    }
  }, []);

  const loadLanguages = useCallback(async () => {
    try {
      const data = await apiService.getLanguages();
      if (data && data.languages) {
        // Merge backend languages with browser WebAssembly runner capabilities
        const merged = data.languages.map((bl) => {
          const browserMeta = BROWSER_LANGUAGES.find((wl) => wl.id === bl.id);
          if (browserMeta) {
            return {
              ...bl,
              status: browserMeta.status,
              compiler_version: browserMeta.version,
              engine: browserMeta.engine,
              install_guide: browserMeta.install_guide,
              template: bl.template || bl.default_template || browserMeta.default_template
            };
          }
          return {
            ...bl,
            status: 'NOT AVAILABLE',
            install_guide: 'Browser WebAssembly runner not available. Host execution disabled.'
          };
        });
        setLanguages(merged);
        const py = merged.find((l) => l.id === 'python');
        const pyTmpl = py ? (py.template || py.default_template) : '';
        if (pyTmpl && !hasInitializedCodeRef.current) {
          _setCode((prev) => {
            if (prev && prev.trim().length > 0) return prev;
            hasInitializedCodeRef.current = true;
            return pyTmpl;
          });
        }
      }
    } catch (err) {
      console.warn('Could not load backend language registry, using browser WASM registry:', err.message);
      setLanguages(BROWSER_LANGUAGES);
      const py = BROWSER_LANGUAGES.find((l) => l.id === 'python');
      if (py && !hasInitializedCodeRef.current) {
        _setCode((prev) => {
          if (prev && prev.trim().length > 0) return prev;
          hasInitializedCodeRef.current = true;
          return py.default_template;
        });
      }
    }
  }, []);

  useEffect(() => {
    checkHealth();
    loadLanguages();
    const interval = setInterval(checkHealth, 30000); // 30s heartbeat
    return () => clearInterval(interval);
  }, [checkHealth, loadLanguages]);

  // Synchronize active session state to sessionStorage for browser refresh persistence
  useEffect(() => {
    try {
      if (typeof window !== 'undefined') {
        const payload = {
          exerciseId,
          exerciseCreatedAt,
          exerciseFirstVerifiedAt,
          exerciseUpdatedAt,
          exerciseLastModifiedAt,
          exerciseLastExecutedAt,
          exerciseVersion,
          title,
          statement,
          constraints,
          inputFormat,
          outputFormat,
          analysis,
          testCases,
          targetCount,
          selectedLanguage,
          workflowMode,
          theme,
          code,
          stdin,
          stdout,
          executionResults,
          studentExecutionResults,
          executionDetails
        };
        window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(payload));
        window.sessionStorage.setItem('nila_active_session', JSON.stringify(payload));
      }
    } catch (_) {}
  }, [
    exerciseId,
    exerciseCreatedAt,
    exerciseFirstVerifiedAt,
    exerciseUpdatedAt,
    exerciseLastModifiedAt,
    exerciseLastExecutedAt,
    exerciseVersion,
    title,
    statement,
    constraints,
    inputFormat,
    outputFormat,
    analysis,
    testCases,
    targetCount,
    selectedLanguage,
    workflowMode,
    theme,
    code,
    stdin,
    stdout,
    executionResults,
    studentExecutionResults,
    executionDetails
  ]);

  // Update code template when language changes if code is blank or matches a template
  const handleLanguageChange = (newLangId) => {
    if (newLangId === selectedLanguage) return;

    // Preserve current student submission if in student mode and code has content
    if (activeSolutionMode === 'student' && code && code.trim()) {
      const prevStudentKey = `${currentQuestionKey}::${selectedLanguage.toLowerCase().trim()}`;
      setStudentSubmissions((prev) => ({ ...prev, [prevStudentKey]: code }));
    }

    setSelectedLanguage(newLangId);
    const targetLang = newLangId.toLowerCase().trim();

    // Check if an approved reference solution exists for this question & new language
    const approvedForNewLang = getApprovedReferenceSolution(currentQuestionKey, targetLang);
    if (approvedForNewLang && activeSolutionMode === 'reference') {
      setCode(approvedForNewLang.code);
      return;
    }

    // Otherwise check if a preserved student submission exists for the new language
    const studentKey = `${currentQuestionKey}::${targetLang}`;
    if (studentSubmissions[studentKey] !== undefined && studentSubmissions[studentKey] !== null) {
      setCode(studentSubmissions[studentKey]);
      setActiveSolutionMode('student');
      return;
    }

    // Fallback to boilerplate template
    const langObj = languages.find((l) => l.id === newLangId);
    if (langObj) {
      const newTmpl = langObj.template || langObj.default_template || '';
      setCode(newTmpl);
      setActiveSolutionMode('student');
    }
  };

  // Action: Reset problem state for strict session isolation
  const resetProblemState = useCallback(() => {
    setTestCases([]);
    setAnalysis(null);
    setExecutionResults(null);
    setStudentExecutionResults(null);
    setExecutionDetails(null);
    setStdout('');
    setReferenceResults(null);
    setExerciseCreatedAt(null);
    setExerciseFirstVerifiedAt(null);
    setExerciseUpdatedAt(null);
    setExerciseLastModifiedAt(null);
    setExerciseLastExecutedAt(null);
    setExerciseVersion(1);
    setActiveSolutionMode('student');
  }, []);

  // Action: Analyze Problem Statement
  const analyzeProblem = async (customParams = {}) => {
    const payload = {
      statement: customParams.statement !== undefined ? customParams.statement : statement,
      language: customParams.language || selectedLanguage,
      constraints: customParams.constraints !== undefined ? customParams.constraints : constraints,
      title: customParams.title !== undefined ? customParams.title : title,
      mode: customParams.mode || workflowMode
    };

    if (!payload.statement || !payload.statement.trim()) {
      addToast('Please enter a problem statement before analyzing.', 'warning');
      return null;
    }

    setIsAnalyzing(true);
    try {
      const result = await apiService.analyzeQuestion(payload);
      setAnalysis(result);
      // Strict session isolation: invalidate previous question's test cases & execution results
      setTestCases([]);
      setExecutionResults(null);
      setExecutionDetails(null);
      setStdout('');
      setReferenceResults(null);

      if (customParams.statement) setStatement(customParams.statement);
      if (customParams.title) setTitle(customParams.title);
      if (customParams.constraints) setConstraints(customParams.constraints);
      addToast('Problem analyzed successfully using rule-based AST engine.', 'success');
      navigate('question-analysis');
      return result;
    } catch (err) {
      addToast(err.message || 'Analysis failed. Check backend connection.', 'error');
      return null;
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Action: Generate Test Cases
  const generateTests = async (customConfig = {}) => {
    let activeAnalysis = customConfig.analysis || analysis;
    const currentStmt = (customConfig.statement !== undefined ? customConfig.statement : statement || '').trim();

    // Guard against stale analysis: re-analyze on demand if missing or unattached
    if (!activeAnalysis && currentStmt) {
      try {
        activeAnalysis = await apiService.analyzeQuestion({
          statement: currentStmt,
          language: customConfig.language || selectedLanguage,
          constraints: customConfig.constraints !== undefined ? customConfig.constraints : constraints,
          title: customConfig.title !== undefined ? customConfig.title : title,
          mode: customConfig.mode || workflowMode
        });
        setAnalysis(activeAnalysis);
      } catch (_) {}
    }

    if (!activeAnalysis) {
      addToast('Please analyze the problem statement first.', 'warning');
      navigate('dashboard');
      return null;
    }

    const countToUse = customConfig.test_case_count || targetCount || 10;
    const payload = {
      statement: customConfig.statement !== undefined ? customConfig.statement : statement,
      language: customConfig.language || selectedLanguage,
      analysis: activeAnalysis,
      input_schema: activeAnalysis?.input_schema || null,
      test_case_count: countToUse,
      categories: customConfig.categories || categoryCounts,
      categories_enabled: customConfig.categories_enabled || categoriesEnabled,
      avoid_duplicates: customConfig.avoid_duplicates !== undefined ? customConfig.avoid_duplicates : avoidDuplicates,
      seed: customConfig.seed || prngSeed,
      mode: customConfig.mode || workflowMode
    };

    setIsGenerating(true);
    try {
      const result = await apiService.generateTestCases(payload);
      if (result && result.test_cases) {
        setTestCases(result.test_cases);
        addToast(`Generated ${result.total_count} deterministic test cases.`, 'success');
        navigate('test-case-viewer');
        return result;
      }
    } catch (err) {
      addToast(err.message || 'Test case generation failed.', 'error');
      return null;
    } finally {
      setIsGenerating(false);
    }
  };

  // Action: Regenerate Test Cases with New PRNG Seed
  const regenerateTests = async (customCount) => {
    const newSeed = '0x' + Math.floor(Math.random() * 0xffffff).toString(16).toUpperCase().padStart(6, '0');
    setPrngSeed(newSeed);
    const countToUse = customCount || targetCount || 10;
    if (customCount) setTargetCount(customCount);
    return await generateTests({ seed: newSeed, test_case_count: countToUse });
  };

  // Action: Upload Document File
  const uploadDocument = async (file) => {
    setIsUploading(true);
    try {
      const result = await apiService.uploadDocument(file);
      if (result.extracted_text) {
        setStatement((prev) => (prev ? `${prev}\n\n${result.extracted_text}` : result.extracted_text));
      }
      if (result.detected_language) {
        setSelectedLanguage(result.detected_language);
      }
      addToast(`Uploaded "${result.filename}" (${result.file_type}).`, 'success');
      return result;
    } catch (err) {
      addToast(err.message || 'File upload failed.', 'error');
      return null;
    } finally {
      setIsUploading(false);
    }
  };

  // Action: Save to IndexedDB History
  const saveCurrentToHistory = async () => {
    if (!statement.trim()) {
      addToast('Cannot save an empty exercise.', 'warning');
      return;
    }

    try {
      const record = await dbService.saveExercise({
        id: exerciseId || undefined,
        title: title.trim() || (statement.trim().split('\n')[0].substring(0, 50) + '...'),
        language: selectedLanguage,
        statement,
        constraints,
        input_format: inputFormat,
        output_format: outputFormat,
        analysis,
        test_cases: testCases,
        reference_code: referenceCode || '',
        reference_language: referenceLanguage || selectedLanguage,
        created_at: exerciseCreatedAt || null,
        first_verified_at: exerciseFirstVerifiedAt || null,
        updated_at: exerciseUpdatedAt || new Date().toISOString(),
        last_modified_at: exerciseLastModifiedAt || null,
        last_executed_at: exerciseLastExecutedAt || null,
        version: exerciseVersion || 1
      });
      setExerciseId(record.id);
      setExerciseCreatedAt(record.created_at || null);
      setExerciseFirstVerifiedAt(record.first_verified_at || null);
      setExerciseUpdatedAt(record.updated_at || null);
      setExerciseLastModifiedAt(record.last_modified_at || null);
      setExerciseLastExecutedAt(record.last_executed_at || null);
      setExerciseVersion(record.version || 1);
      addToast('Exercise saved to browser IndexedDB.', 'success');
    } catch (err) {
      addToast(err.message || 'Failed to save to IndexedDB.', 'error');
    }
  };

  // Action: Load from History
  const loadExerciseFromHistory = (exercise) => {
    if (!exercise) return;
    setExerciseId(exercise.id);
    setExerciseCreatedAt(exercise.created_at || null);
    setExerciseFirstVerifiedAt(exercise.first_verified_at || exercise.created_at || null);
    setExerciseUpdatedAt(exercise.updated_at || null);
    setExerciseLastModifiedAt(exercise.last_modified_at || null);
    setExerciseLastExecutedAt(exercise.last_executed_at || null);
    setExerciseVersion(exercise.version || 1);
    if (exercise.reference_code) setReferenceCode(exercise.reference_code);
    if (exercise.reference_language) setReferenceLanguage(exercise.reference_language);
    setTitle(exercise.title || '');
    setSelectedLanguage(exercise.language || 'python');
    setStatement(exercise.statement || '');
    setConstraints(exercise.constraints || '');
    setInputFormat(exercise.input_format || '');
    setOutputFormat(exercise.output_format || '');
    setAnalysis(exercise.analysis || null);
    setTestCases(exercise.test_cases || []);
    addToast(`Loaded "${exercise.title}".`, 'info');
    if (exercise.test_cases && exercise.test_cases.length > 0) {
      navigate('test-case-viewer');
    } else if (exercise.analysis) {
      navigate('question-analysis');
    } else {
      navigate('dashboard');
    }
  };

  // Action: Edit / Delete single test case (updates Modified Date if already verified)
  const updateTestCase = (id, updatedFields) => {
    setTestCases((prev) => prev.map((tc) => (tc.id === id ? { ...tc, ...updatedFields } : tc)));
    if (exerciseCreatedAt) {
      const nowIso = new Date().toISOString();
      setExerciseLastModifiedAt(nowIso);
      setExerciseUpdatedAt(nowIso);
      setExerciseVersion((v) => (v || 1) + 1);
    }
    addToast(`Updated test case ${id}`, 'info');
  };

  const deleteTestCase = (id) => {
    setTestCases((prev) => prev.filter((tc) => tc.id !== id));
    if (exerciseCreatedAt) {
      const nowIso = new Date().toISOString();
      setExerciseLastModifiedAt(nowIso);
      setExerciseUpdatedAt(nowIso);
      setExerciseVersion((v) => (v || 1) + 1);
    }
    addToast(`Deleted test case ${id}`, 'info');
  };

  // Action: Run Code in Playground (Browser-Based WebAssembly & Worker Sandbox)
  const runPlaygroundCode = async (customStdin) => {
    if (!code || !code.trim()) {
      addToast('Please enter source code to run.', 'warning');
      return null;
    }

    setIsExecutingCode(true);
    try {
      const isCpp = selectedLanguage === 'cpp' || selectedLanguage === 'c++';
      const result = await browserExecutionService.executeInBrowser({
        language: selectedLanguage,
        source_code: code,
        stdin: customStdin !== undefined ? customStdin : stdin,
        timeout_ms: isCpp ? 35000 : 15000
      });

      setExecutionDetails(result);
      if (result.stdout) {
        setStdout(result.stdout);
      } else if (result.stderr) {
        setStdout(`[Error / Output]\n${result.stderr}`);
      } else {
        setStdout(`(Program completed with exit code ${result.exit_code} - no output printed)`);
      }

      if (result.status === 'SUCCESS') {
        addToast(`Execution successful (${result.execution_time_ms}ms) via ${selectedLanguage.toUpperCase()} browser runtime`, 'success');
      } else if (result.status === 'COMPILATION_ERROR') {
        addToast(`Language / Compilation Error`, 'error');
      } else if (result.status === 'RUNTIME_ERROR') {
        addToast(`Runtime Error (exit code ${result.exit_code})`, 'error');
      } else if (result.status === 'TIME_LIMIT_EXCEEDED') {
        addToast('Time Limit Exceeded (5.0s limit)', 'error');
      } else if (result.status === 'UNSUPPORTED_LANGUAGE') {
        addToast(`Browser runtime for ${selectedLanguage.toUpperCase()} is not available.`, 'warning');
      } else {
        addToast(result.message || 'Execution status: ' + result.status, 'warning');
      }

      return result;
    } catch (err) {
      addToast(err.message || 'Code execution failed in browser sandbox.', 'error');
      return null;
    } finally {
      setIsExecutingCode(false);
    }
  };

  // Action: Run Test Suite (Client-Side Evaluation against Test Vectors)
  const runTestSuite = async (casesToRun, sourceCodeOverride) => {
    const suite = casesToRun || testCases;
    if (!suite || suite.length === 0) {
      addToast('No test cases available to execute.', 'warning');
      return null;
    }

    setIsExecutingTests(true);
    try {
      const approved = getApprovedReferenceSolution(currentQuestionKey, selectedLanguage);
      let activeCode = (sourceCodeOverride !== undefined && sourceCodeOverride !== null) ? sourceCodeOverride : code;
      if (!sourceCodeOverride && activeSolutionMode === 'reference' && approved?.code) {
        activeCode = approved.code;
      }
      const result = await browserExecutionService.executeTestSuiteInBrowser({
        language: selectedLanguage,
        source_code: activeCode,
        test_cases: suite.map((tc) => ({
          id: tc.id,
          category: tc.category,
          input: tc.input,
          expected_output: tc.expected_output || tc.expected,
          explanation: tc.explanation,
          is_valid: tc.is_valid
        })),
        timeout_per_case_ms: 3000
      });

      setExecutionResults(result);
      if (activeSolutionMode === 'student' || (!sourceCodeOverride && activeSolutionMode !== 'reference')) {
        setStudentExecutionResults(result);
      }
      const execIso = new Date().toISOString();
      setExerciseLastExecutedAt(execIso);
      if (exerciseId) {
        dbService.touchLastExecuted(exerciseId, execIso).catch(() => {});
      }

      if (result.overall_status === 'UNSUPPORTED_LANGUAGE') {
        addToast(`Browser runtime unavailable for ${selectedLanguage.toUpperCase()}. Execution halted.`, 'warning');
      } else if (result.overall_status === 'COMPILATION_ERROR' || result.overall_status === 'COMPILE_ERROR') {
        addToast(`Language / Compilation Error: Code does not compile as ${selectedLanguage.toUpperCase()}`, 'error');
      } else if (result.overall_status === 'PASS' || result.overall_status === 'PASSED') {
        addToast(`Execution Successful! Passed ${result.passed}/${result.total} test cases.`, 'success');
      } else {
        addToast(`Test execution completed: Passed ${result.passed}/${result.total} test cases.`, 'warning');
      }

      return result;
    } catch (err) {
      addToast(err.message || 'Test suite evaluation failed.', 'error');
      return null;
    } finally {
      setIsExecutingTests(false);
    }
  };


  // Action: Execute Trusted Custom Reference Solution (Isolated from student playground code)
  const executeCustomReferenceSolution = async (customLang, customCode, customCases) => {
    const langToUse = customLang || referenceLanguage || 'python';
    const codeToUse = customCode !== undefined ? customCode : referenceCode;
    const casesToUse = customCases || testCases;

    if (!codeToUse || !codeToUse.trim()) {
      addToast('Please enter reference solution code.', 'warning');
      return null;
    }

    if (!casesToUse || casesToUse.length === 0) {
      addToast('No test case inputs available. Please synthesize test cases first.', 'warning');
      return null;
    }

    setReferenceResults(null);
    setIsExecutingReference(true);
    try {
      const res = await browserExecutionService.executeReferenceSolution({
        language: langToUse,
        source_code: codeToUse,
        test_cases: casesToUse,
        timeout_per_case_ms: 4000,
        problemStatement: statement || ''
      });

      setReferenceResults(res);
      const execIso = new Date().toISOString();
      setExerciseLastExecutedAt(execIso);
      if (exerciseId) {
        dbService.touchLastExecuted(exerciseId, execIso).catch(() => {});
      }

      if (res.overall_status === 'COMPILATION_ERROR') {
        addToast(`Reference solution compilation error (${langToUse.toUpperCase()})`, 'error');
      } else if (res.overall_status === 'HAS_ERRORS') {
        addToast('Reference solution executed with errors on some inputs.', 'warning');
      } else {
        addToast(`Reference solution executed successfully on ${res.results.length} test vectors!`, 'success');
      }

      return res;
    } catch (err) {
      addToast(err.message || 'Reference solution execution failed in browser sandbox.', 'error');
      return null;
    } finally {
      setIsExecutingReference(false);
    }
  };

  // Action: Approve Reference Outputs (Marks matching test cases as VERIFIED)
  const approveReferenceOutputs = (approvedMap, baseCases) => {
    if (!approvedMap || Object.keys(approvedMap).length === 0) {
      addToast('No test cases were selected for approval.', 'warning');
      return;
    }

    const currentStmt = statement || '';
    const source = (testCases && testCases.length > 0) ? testCases : (baseCases || []);
    const validApprovedIds = [];

    if (source.length > 0) {
      source.forEach((tc) => {
        if (tc.id in approvedMap) {
          if (tc.validation_status !== 'INVALID_INPUT') {
            const approvedVal = String(approvedMap[tc.id]).trim();
            if (approvedVal && !approvedVal.startsWith('UNVERIFIED') && !hasUnintendedUndefinedOrNaN(approvedVal, currentStmt)) {
              validApprovedIds.push(tc.id);
            }
          }
        }
      });
    } else {
      Object.keys(approvedMap).forEach((id) => {
        const approvedVal = String(approvedMap[id]).trim();
        if (approvedVal && !approvedVal.startsWith('UNVERIFIED') && !hasUnintendedUndefinedOrNaN(approvedVal, currentStmt)) {
          validApprovedIds.push(id);
        }
      });
    }

    const approvedCount = validApprovedIds.length;

    if (approvedCount > 0) {
      const normalizedLang = (referenceLanguage || selectedLanguage || 'python').toLowerCase().trim();

      setTestCases((prev) => {
        const list = (prev && prev.length > 0) ? prev : source;
        return list.map((tc) => {
          if (validApprovedIds.includes(tc.id)) {
            const approvedVal = String(approvedMap[tc.id]).trim();
            return {
              ...tc,
              expected: approvedVal,
              expected_output: approvedVal,
              captured_output: approvedVal,
              is_valid: true,
              rule: 'rule: custom_reference_solution_verified',
              reference_verified: true,
              verification_status: 'VERIFIED',
              verified_by_language: normalizedLang
            };
          }
          return tc;
        });
      });

      // 1. Preserve current student code if any
      const activeQKey = getActiveQuestionKey() || currentQuestionKey;
      if (activeSolutionMode === 'student' && code && code.trim()) {
        const studentKey = `${activeQKey}::${selectedLanguage.toLowerCase().trim()}`;
        setStudentSubmissions((prev) => ({ ...prev, [studentKey]: code }));
      }

      // 2. Save approved reference solution uniquely associated with (activeQKey, referenceLanguage)
      const solutionKey = `${activeQKey}::${normalizedLang}`;
      const codeToSave = referenceCode || code || '';
      const approvedRecord = {
        questionKey: activeQKey,
        language: normalizedLang,
        code: codeToSave,
        status: 'APPROVED',
        approvedAt: Date.now(),
        approvedTestCaseIds: validApprovedIds,
        testCaseCount: approvedCount
      };

      setApprovedReferenceSolutions((prev) => {
        const next = { ...prev, [solutionKey]: approvedRecord };
        try {
          if (typeof window !== 'undefined') {
            window.sessionStorage.setItem('nila_approved_reference_solutions', JSON.stringify(next));
          }
        } catch (_) {}
        return next;
      });

      // 3. Synchronize to editor and active solution
      setActiveSolutionMode('reference');
      if (codeToSave && codeToSave.trim()) {
        setCode(codeToSave);
      }
      if (selectedLanguage !== normalizedLang) {
        setSelectedLanguage(normalizedLang);
      }

      // 4. Persistent Exercise Date Tracking:
      // Record created_at & first_verified_at ONCE on first verification; never overwrite on re-verification.
      // On subsequent re-verification, preserve created_at & first_verified_at and update last_modified_at.
      const verIso = new Date().toISOString();
      if (!exerciseCreatedAt) {
        setExerciseCreatedAt(verIso);
        setExerciseFirstVerifiedAt(verIso);
        setExerciseUpdatedAt(verIso);
        setExerciseLastExecutedAt(verIso);
        setExerciseLastModifiedAt(null);
        setExerciseVersion(1);
      } else {
        setExerciseLastModifiedAt(verIso);
        setExerciseUpdatedAt(verIso);
        setExerciseLastExecutedAt(verIso);
        setExerciseVersion((v) => (v || 1) + 1);
      }

      addToast(`Approved & synchronized ${normalizedLang.toUpperCase()} reference solution (${approvedCount} test cases verified)!`, 'success');
      setReferenceResults(null);
      setIsReferenceModalOpen(false);
    } else {
      addToast('No test cases were approved. Outputs cannot be empty or unverified.', 'warning');
    }
  };

  const contextValue = {
    currentView,
    navigate,
    isBackendHealthy,
    healthInfo,
    checkHealth,
    languages,
    selectedLanguage,
    setSelectedLanguage: handleLanguageChange,
    workflowMode,
    setWorkflowMode,
    exerciseId,
    exerciseCreatedAt,
    exerciseFirstVerifiedAt,
    exerciseUpdatedAt,
    exerciseLastModifiedAt,
    exerciseLastExecutedAt,
    exerciseVersion,
    title,
    setTitle,
    statement,
    setStatement,
    constraints,
    setConstraints,
    inputFormat,
    setInputFormat,
    outputFormat,
    setOutputFormat,
    analysis,
    setAnalysis,
    testCases,
    setTestCases,
    categoryCounts,
    setCategoryCounts,
    categoriesEnabled,
    setCategoriesEnabled,
    prngSeed,
    setPrngSeed,
    avoidDuplicates,
    setAvoidDuplicates,
    code,
    setCode,
    stdin,
    setStdin,
    stdout,
    setStdout,
    executionResults,
    setExecutionResults,
    studentExecutionResults,
    setStudentExecutionResults,
    executionDetails,
    setExecutionDetails,
    isExecutingCode,
    isExecutingTests,
    runPlaygroundCode,
    runTestSuite,
    isAnalyzing,
    isGenerating,
    isUploading,
    toasts,
    addToast,
    removeToast,
    analyzeProblem,
    generateTests,
    regenerateTests,
    targetCount,
    setTargetCount,
    uploadDocument,
    saveCurrentToHistory,
    loadExerciseFromHistory,
    updateTestCase,
    deleteTestCase,
    resetProblemState,
    // Theme State
    theme,
    setTheme,
    toggleTheme,
    // Custom Reference Solution Engine
    referenceLanguage,
    setReferenceLanguage,
    referenceCode,
    setReferenceCode,
    referenceResults,
    setReferenceResults,
    isExecutingReference,
    setIsExecutingReference,
    isReferenceModalOpen,
    setIsReferenceModalOpen,
    executeCustomReferenceSolution,
    approveReferenceOutputs,
    // Universal Reference Solution Synchronization
    currentQuestionKey,
    approvedReferenceSolutions,
    setApprovedReferenceSolutions,
    getApprovedReferenceSolution,
    syncApprovedReferenceSolution,
    studentSubmissions,
    setStudentSubmissions,
    activeSolutionMode,
    setActiveSolutionMode,
    switchToStudentSubmission
  };

  if (typeof window !== 'undefined') {
    window.__nila_app_context__ = contextValue;
    window.__nila_browser_exec__ = browserExecutionService;
  }

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

export default AppContext;

