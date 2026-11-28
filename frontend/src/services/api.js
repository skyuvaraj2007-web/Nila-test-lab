import axios from 'axios';

// Base API URL configured via environment variable (fallback to relative /api using Vite proxy)
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');

export function getBackendTargetLabel() {
  if (!API_BASE_URL) return 'Port 8000';
  try {
    const parsed = new URL(API_BASE_URL);
    return parsed.hostname === '127.0.0.1' || parsed.hostname === 'localhost'
      ? `Port ${parsed.port || 8000}`
      : parsed.hostname;
  } catch (_) {
    return API_BASE_URL;
  }
}

const client = axios.create({
  baseURL: API_BASE_URL,
  timeout: 45000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Attach optional API token from build env or localStorage when configured
client.interceptors.request.use((config) => {
  const token =
    import.meta.env.VITE_API_TOKEN ||
    (typeof window !== 'undefined' && window.localStorage ? window.localStorage.getItem('nila_api_token') : null);
  if (token && String(token).trim()) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${String(token).trim()}`;
  }
  return config;
});

// Interceptor for standard error formatting
client.interceptors.response.use(
  (response) => response.data,
  (error) => {
    let message = 'An unexpected error occurred.';
    if (error.response) {
      // Backend returned error status
      message = error.response.data?.detail || error.response.data?.message || `Server Error (${error.response.status})`;
    } else if (error.request) {
      // Request sent but no response (backend down or CORS blocked)
      message = API_BASE_URL
        ? `Cannot connect to Nila TestLab backend at ${API_BASE_URL}.`
        : 'Cannot connect to Nila TestLab backend. Please ensure the FastAPI server is running on port 8000.';
    } else {
      message = error.message;
    }
    return Promise.reject(new Error(message));
  }
);

export const apiService = {
  /**
   * GET /api/health
   */
  async checkHealth() {
    return client.get('/api/health');
  },

  /**
   * GET /api/languages
   */
  async getLanguages() {
    return client.get('/api/languages');
  },

  /**
   * POST /api/analyze
   * @param {Object} data { statement, language, constraints, title }
   */
  async analyzeQuestion(data) {
    if (!data.statement || !data.statement.trim()) {
      throw new Error('Problem statement cannot be empty.');
    }
    return client.post('/api/analyze', {
      statement: data.statement.trim(),
      language: data.language || 'python',
      constraints: data.constraints || '',
      title: data.title || '',
      mode: data.mode || 'manual'
    });
  },

  /**
   * POST /api/generate
   * @param {Object} data { statement, language, analysis, test_case_count, categories, categories_enabled, avoid_duplicates, seed }
   */
  async generateTestCases(data) {
    return client.post('/api/generate', {
      statement: data.statement || '',
      language: data.language || 'python',
      analysis: data.analysis || {},
      test_case_count: data.test_case_count || 10,
      categories: data.categories || { basic: 5, boundary: 4, edge: 3, invalid: 2, random: 6 },
      categories_enabled: data.categories_enabled || { basic: true, boundary: true, edge: true, invalid: true, random: true },
      avoid_duplicates: data.avoid_duplicates !== false,
      seed: data.seed || '0x7E3F1A',
      mode: data.mode || 'manual'
    });
  },

  /**
   * POST /api/upload
   * @param {File} file
   */
  async uploadDocument(file) {
    if (!file) {
      throw new Error('Please select a file to upload.');
    }
    if (file.size > 5 * 1024 * 1024) {
      throw new Error(`File "${file.name}" exceeds the 5MB size limit.`);
    }

    const formData = new FormData();
    formData.append('file', file);

    return client.post('/api/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  },

  /**
   * Legacy POST /api/execute — disabled in Normal Mode
   */
  async executeCode() {
    throw new Error('Server-side code execution is disabled in Normal Mode. Use browserExecutionService.');
  },

  /**
   * Legacy POST /api/execute-tests — disabled in Normal Mode
   */
  async executeTests() {
    throw new Error('Server-side test execution is disabled in Normal Mode. Use browserExecutionService.');
  }
};

export default apiService;

