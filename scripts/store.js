/**
 * Nila TestLab — State Management & Client-Side IndexedDB Storage
 * Zero server telemetry, 100% browser-sandboxed persistence.
 */

class NilaStore {
  constructor() {
    this.DB_NAME = 'NilaTestLabDB';
    this.DB_VERSION = 1;
    this.STORE_NAME = 'saved_exercises';
    this.db = null;
    this.subscribers = [];

    // In-memory active session state
    this.state = {
      title: 'Dynamic Range Minimum Query with Updates',
      language: 'python',
      problemStatement: `Given an integer array nums and an integer k, return the maximum average value of a contiguous subarray whose length is equal to k. Any calculated answer with a calculation discrepancy less than 10⁻⁵ will be accepted as valid.`,
      inputFormat: 'First line contains integer N and K. Second line contains N space-separated integers.',
      outputFormat: 'A floating point number representing maximum average value.',
      constraints: '1 <= k <= nums.length <= 10^5\n-10^4 <= nums[i] <= 10^4\nTime Limit: 2.0s',
      files: [],
      // Analysis AST
      analysis: {
        summary: 'Given an integer array nums and an integer k, return the maximum average value of a contiguous subarray whose length is equal to k. Any calculated answer with a calculation discrepancy less than 10⁻⁵ will be accepted as valid.',
        variables: [
          { name: 'nums', type: 'List[int]', domain: 'len ∈ [1, 10⁵], elem ∈ [-10⁴, 10⁴]' },
          { name: 'k', type: 'int', domain: 'k ∈ [1, len(nums)]' },
          { name: 'tolerance', type: 'float', domain: 'ε = 10⁻⁵ (Evaluation Threshold)' }
        ],
        inputSignature: 'maxAverageSubarray(nums: List[int], k: int)',
        outputSignature: 'double precision float',
        pattern: 'Array Iteration / Sliding Window',
        patternDesc: 'Structural analysis detected continuous subarray boundary tracking over fixed window size k.',
        constraints: [
          { text: '1 <= k <= nums.length <= 10⁵', note: 'Fixed index non-empty guarantee' },
          { text: '-10⁴ <= nums[i] <= 10⁴', note: 'Signed integers, zero included' },
          { text: 'Max accumulator sum: 10⁹', note: 'Fits 32-bit signed int overflow envelope' }
        ],
        assumptions: [
          { id: 'asm_neg', title: 'Negative Sum Windows Allowed', desc: 'Array may evaluate to strictly negative optimal average.', checked: true },
          { id: 'asm_cont', title: 'Strict Contiguity', desc: 'Elements must be adjacent in original sequence order.', checked: true },
          { id: 'asm_single', title: 'Single Element Boundary when k = 1', desc: 'Subarray length can degrade to single unit evaluation.', checked: true }
        ]
      },
      // Generator configuration
      generatorConfig: {
        basicCount: 5,
        boundaryCount: 4,
        edgeCount: 3,
        invalidCount: 2,
        randomCount: 6,
        categoriesEnabled: {
          basic: true,
          boundary: true,
          edge: true,
          invalid: true,
          random: true
        },
        avoidDuplicates: true,
        seed: '0x7E3F1A'
      },
      // Generated test vectors
      testCases: [],
      // Code Playground
      playground: {
        language: 'cpp',
        code: `// Write or paste your solution here\n#include <iostream>\n#include <vector>\n#include <numeric>\n#include <iomanip>\n\nusing namespace std;\n\ndouble findMaxAverage(vector<int>& nums, int k) {\n    double sum = 0;\n    for(int i = 0; i < k; ++i) sum += nums[i];\n    double maxSum = sum;\n    for(int i = k; i < nums.size(); ++i) {\n        sum += nums[i] - nums[i - k];\n        maxSum = max(maxSum, sum);\n    }\n    return maxSum / k;\n}\n\nint main() {\n    int n, k;\n    if (!(cin >> n >> k)) return 0;\n    vector<int> nums(n);\n    for(int i = 0; i < n; ++i) cin >> nums[i];\n    cout << fixed << setprecision(5) << findMaxAverage(nums, k) << endl;\n    return 0;\n}\n`,
        stdin: '6 4\n1 12 -5 -6 50 3',
        stdout: '',
        duration: ''
      },
      // Execution evaluation
      execution: {
        language: 'python',
        code: `def find_equilibrium_index(arr: list[int]) -> int:\n    """Finds lowest index i such that sum(arr[:i]) == sum(arr[i+1:])."""\n    total_sum = sum(arr)\n    left_sum = 0\n    for idx, val in enumerate(arr):\n        total_sum -= val\n        if left_sum == total_sum:\n            return idx\n        left_sum += val\n    return -1\n`,
        selectedTestIds: ['TC-001', 'TC-002', 'TC-003', 'TC-004', 'TC-005'],
        results: [],
        metrics: {
          total: 5,
          passed: 0,
          failed: 0,
          wallTime: '0ms'
        }
      }
    };

    this.initIndexedDB();
    this.loadFromLocalStorage();
  }

  // Subscribe to state changes
  subscribe(fn) {
    this.subscribers.push(fn);
  }

  notify(event, payload) {
    this.subscribers.forEach(fn => fn(event, payload));
  }

  // IndexedDB Setup
  initIndexedDB() {
    if (!('indexedDB' in window)) {
      console.warn('IndexedDB is not available in this environment.');
      return;
    }

    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.DB_NAME, this.DB_VERSION);

      request.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(this.STORE_NAME)) {
          const store = db.createObjectStore(this.STORE_NAME, { keyPath: 'id', autoIncrement: true });
          store.createIndex('language', 'language', { unique: false });
          store.createIndex('createdAt', 'createdAt', { unique: false });
        }
      };

      request.onsuccess = (e) => {
        this.db = e.target.result;
        this.notify('db_ready');
        resolve(this.db);
      };

      request.onerror = (e) => {
        console.error('IndexedDB open error:', e);
        reject(e);
      };
    });
  }

  // IndexedDB Operations
  async getAllExercises() {
    if (!this.db) await this.initIndexedDB();
    if (!this.db) return [];

    return new Promise((resolve) => {
      try {
        const transaction = this.db.transaction([this.STORE_NAME], 'readonly');
        const store = transaction.objectStore(this.STORE_NAME);
        const req = store.getAll();
        req.onsuccess = () => resolve(req.result || []);
        req.onerror = () => resolve([]);
      } catch (err) {
        resolve([]);
      }
    });
  }

  async saveExercise(exerciseData) {
    if (!this.db) await this.initIndexedDB();
    if (!this.db) return null;

    const record = {
      title: exerciseData.title || this.state.title || 'Untitled Lab Exercise',
      language: exerciseData.language || this.state.language,
      problemStatement: exerciseData.problemStatement || this.state.problemStatement,
      inputFormat: exerciseData.inputFormat || this.state.inputFormat,
      outputFormat: exerciseData.outputFormat || this.state.outputFormat,
      constraints: exerciseData.constraints || this.state.constraints,
      testCaseCount: (exerciseData.testCases && exerciseData.testCases.length) || this.state.testCases.length || 20,
      testCases: exerciseData.testCases || this.state.testCases,
      createdAt: new Date().toISOString()
    };

    return new Promise((resolve, reject) => {
      try {
        const transaction = this.db.transaction([this.STORE_NAME], 'readwrite');
        const store = transaction.objectStore(this.STORE_NAME);
        const req = store.add(record);
        req.onsuccess = () => {
          this.notify('exercise_saved', { id: req.result, record });
          resolve(req.result);
        };
        req.onerror = (e) => reject(e);
      } catch (err) {
        reject(err);
      }
    });
  }

  async deleteExercise(id) {
    if (!this.db) await this.initIndexedDB();
    if (!this.db) return;

    return new Promise((resolve, reject) => {
      try {
        const transaction = this.db.transaction([this.STORE_NAME], 'readwrite');
        const store = transaction.objectStore(this.STORE_NAME);
        const req = store.delete(Number(id));
        req.onsuccess = () => {
          this.notify('exercise_deleted', id);
          resolve(true);
        };
        req.onerror = (e) => reject(e);
      } catch (err) {
        reject(err);
      }
    });
  }

  async clearAllExercises() {
    if (!this.db) await this.initIndexedDB();
    if (!this.db) return;

    return new Promise((resolve, reject) => {
      try {
        const transaction = this.db.transaction([this.STORE_NAME], 'readwrite');
        const store = transaction.objectStore(this.STORE_NAME);
        const req = store.clear();
        req.onsuccess = () => {
          this.notify('all_exercises_cleared');
          resolve(true);
        };
        req.onerror = (e) => reject(e);
      } catch (err) {
        reject(err);
      }
    });
  }

  async countExercises() {
    if (!this.db) await this.initIndexedDB();
    if (!this.db) return 0;

    return new Promise((resolve) => {
      try {
        const transaction = this.db.transaction([this.STORE_NAME], 'readonly');
        const store = transaction.objectStore(this.STORE_NAME);
        const req = store.count();
        req.onsuccess = () => resolve(req.result || 0);
        req.onerror = () => resolve(0);
      } catch (err) {
        resolve(0);
      }
    });
  }

  // Local Storage
  saveToLocalStorage() {
    try {
      localStorage.setItem('nila_testlab_state', JSON.stringify({
        title: this.state.title,
        language: this.state.language,
        problemStatement: this.state.problemStatement,
        inputFormat: this.state.inputFormat,
        outputFormat: this.state.outputFormat,
        constraints: this.state.constraints,
        generatorConfig: this.state.generatorConfig
      }));
    } catch (e) {}
  }

  loadFromLocalStorage() {
    try {
      const saved = localStorage.getItem('nila_testlab_state');
      if (saved) {
        const parsed = JSON.parse(saved);
        Object.assign(this.state, parsed);
      }
    } catch (e) {}
  }
}

// Global singleton instance
window.store = new NilaStore();

