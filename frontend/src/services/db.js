/**
 * Nila TestLab — Browser-Local IndexedDB Storage Service
 * Pure client-side persistence with safe schema migration and 5-field UTC date tracking.
 */

const DB_NAME = 'NilaTestLabDB';
const DB_VERSION = 2;
const STORE_NAME = 'saved_exercises';

function openDatabase() {
  return new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) {
      reject(new Error('IndexedDB is not supported by your browser.'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      const tx = event.target.transaction;
      let store;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('created_at', 'created_at', { unique: false });
        store.createIndex('language', 'language', { unique: false });
      } else {
        store = tx.objectStore(STORE_NAME);
      }
      // Safe backward-compatible v2 index additions (preserves all existing records)
      if (!store.indexNames.contains('first_verified_at')) {
        store.createIndex('first_verified_at', 'first_verified_at', { unique: false });
      }
      if (!store.indexNames.contains('last_modified_at')) {
        store.createIndex('last_modified_at', 'last_modified_at', { unique: false });
      }
      if (!store.indexNames.contains('last_executed_at')) {
        store.createIndex('last_executed_at', 'last_executed_at', { unique: false });
      }
    };

    request.onsuccess = (event) => resolve(event.target.result);
    request.onerror = (event) => {
      reject(new Error(`Failed to open IndexedDB: ${event.target.error?.message || 'Unknown error'}`));
    };
  });
}

export const dbService = {
  async getAllExercises() {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.getAll();

      request.onsuccess = () => {
        const items = request.result || [];
        items.sort((a, b) => new Date(b.updated_at || b.created_at || 0) - new Date(a.updated_at || a.created_at || 0));
        resolve(items);
      };

      request.onerror = (event) => {
        reject(new Error(`Failed to retrieve history: ${event.target.error?.message}`));
      };
    });
  },

  async getExerciseById(id) {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get(id);

      request.onsuccess = () => resolve(request.result || null);
      request.onerror = (event) => reject(new Error(`Failed to retrieve exercise: ${event.target.error?.message}`));
    });
  },

  async saveExercise(exercise) {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);

      const nowIso = new Date().toISOString();
      const record = {
        ...exercise,
        id: exercise.id || `ex_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        title: exercise.title || 'Untitled Exercise',
        created_at: exercise.created_at !== undefined ? exercise.created_at : null,
        first_verified_at: exercise.first_verified_at !== undefined ? exercise.first_verified_at : null,
        updated_at: exercise.updated_at || nowIso,
        last_modified_at: exercise.last_modified_at !== undefined ? exercise.last_modified_at : null,
        last_executed_at: exercise.last_executed_at !== undefined ? exercise.last_executed_at : null,
        version: exercise.version || 1
      };

      const request = store.put(record);
      request.onsuccess = () => resolve(record);
      request.onerror = (event) => reject(new Error(`Failed to save exercise: ${event.target.error?.message}`));
    });
  },

  /**
   * Updates ONLY last_executed_at for an existing saved exercise without altering created_at or last_modified_at.
   */
  async touchLastExecuted(id, executedAtIso = new Date().toISOString()) {
    if (!id) return null;
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const getReq = store.get(id);

      getReq.onsuccess = () => {
        const existing = getReq.result;
        if (!existing) {
          resolve(null);
          return;
        }
        const updated = { ...existing, last_executed_at: executedAtIso };
        const putReq = store.put(updated);
        putReq.onsuccess = () => resolve(updated);
        putReq.onerror = (event) => reject(new Error(`Failed to update last_executed_at: ${event.target.error?.message}`));
      };
      getReq.onerror = (event) => reject(new Error(`Failed to read exercise: ${event.target.error?.message}`));
    });
  },

  async deleteExercise(id) {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.delete(id);

      request.onsuccess = () => resolve(true);
      request.onerror = (event) => reject(new Error(`Failed to delete exercise: ${event.target.error?.message}`));
    });
  },

  async clearAllExercises() {
    const db = await openDatabase();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.clear();

      request.onsuccess = () => resolve(true);
      request.onerror = (event) => reject(new Error(`Failed to clear history: ${event.target.error?.message}`));
    });
  }
};

export default dbService;
