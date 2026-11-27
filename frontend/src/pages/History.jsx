import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import dbService from '../services/db';

export const History = () => {
  const { loadExerciseFromHistory, navigate, addToast } = useApp();

  const [savedExercises, setSavedExercises] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('all');

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const items = await dbService.getAllExercises();
      setSavedExercises(items);
    } catch (err) {
      addToast(err.message || 'Failed to load history.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (window.confirm('Delete this saved exercise from local storage?')) {
      try {
        await dbService.deleteExercise(id);
        setSavedExercises((prev) => prev.filter((item) => item.id !== id));
        addToast('Exercise deleted from IndexedDB.', 'info');
      } catch (err) {
        addToast(err.message || 'Failed to delete exercise.', 'error');
      }
    }
  };

  const handleClearAll = async () => {
    if (savedExercises.length === 0) return;
    if (window.confirm('Clear all saved exercises from browser IndexedDB? This action cannot be undone.')) {
      try {
        await dbService.clearAllExercises();
        setSavedExercises([]);
        addToast('Cleared all history from IndexedDB.', 'info');
      } catch (err) {
        addToast(err.message || 'Failed to clear history.', 'error');
      }
    }
  };

  const filteredExercises = useMemo(() => {
    return savedExercises.filter((item) => {
      const matchesSearch =
        item.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.statement?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesLang =
        selectedLanguage === 'all' || item.language === selectedLanguage;
      return matchesSearch && matchesLang;
    });
  }, [savedExercises, searchTerm, selectedLanguage]);

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 text-xs font-mono font-bold bg-slate-100 text-slate-700 rounded">
              INDEXED_DB // CLIENT_STORAGE
            </span>
            <span className="text-slate-400">|</span>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Local History</h1>
          </div>
          <p className="text-sm text-slate-500">
            Saved lab exercises stored locally in your browser IndexedDB. No server login or cloud database required.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 bg-slate-100 rounded-lg text-xs font-mono text-slate-700 border border-slate-200">
            {savedExercises.length} Records
          </span>
          {savedExercises.length > 0 && (
            <button
              onClick={handleClearAll}
              className="px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 border border-rose-200 rounded-lg transition-colors"
            >
              Clear All
            </button>
          )}
        </div>
      </div>

      {/* Persistence Notice Callout */}
      <div className="p-3.5 bg-blue-50/70 border border-blue-200 rounded-xl text-xs text-blue-900 flex items-start gap-3">
        <span className="material-symbols-outlined text-lg text-[#004AC6] shrink-0 mt-0.5">
          database
        </span>
        <div className="flex-1 leading-relaxed">
          <span className="font-bold block mb-0.5">Zero-Server Client-Side Persistence</span>
          Exercises and generated test suites are stored in your browser's private IndexedDB object store (
          <code>NilaTestLabDB</code>). Data persists between reloads, but clearing your browser site cache will
          erase these local records.
        </div>
      </div>

      {/* Toolbar & Filters */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 flex-1">
          {/* Search Input */}
          <div className="relative flex-1 min-w-[200px]">
            <span className="material-symbols-outlined absolute left-2.5 top-2 text-slate-400 text-sm">
              search
            </span>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search saved exercises..."
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-1 focus:ring-[#004AC6]"
            />
          </div>

          {/* Language Filter */}
          <select
            value={selectedLanguage}
            onChange={(e) => setSelectedLanguage(e.target.value)}
            className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-[#004AC6]"
          >
            <option value="all">All Languages</option>
            <option value="python">Python</option>
            <option value="javascript">JavaScript</option>
            <option value="typescript">TypeScript</option>
            <option value="c">C</option>
            <option value="cpp">C++</option>
            <option value="java">Java</option>
          </select>
        </div>

        <button
          onClick={() => navigate('dashboard')}
          className="px-3 py-1.5 text-xs font-semibold bg-[#004AC6] text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-1 shadow-xs"
        >
          <span className="material-symbols-outlined text-sm">add</span>
          <span>New Exercise</span>
        </button>
      </div>

      {/* History Data Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
            <span className="material-symbols-outlined text-base animate-spin">progress_activity</span>
            <span>Querying IndexedDB...</span>
          </div>
        ) : filteredExercises.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
              <span className="material-symbols-outlined text-2xl">folder_off</span>
            </div>
            <h3 className="text-sm font-bold text-slate-800 mb-1">No Saved Exercises Found</h3>
            <p className="text-xs text-slate-500 mb-4 max-w-sm mx-auto">
              Exercises you save from the Dashboard, Lab Exercise, or Top Bar will appear here for one-click restoration.
            </p>
            <button
              onClick={() => navigate('dashboard')}
              className="px-4 py-2 bg-[#004AC6] text-white text-xs font-semibold rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-sm">add</span>
              <span>Start New Lab Exercise</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-mono text-[11px] uppercase">
                <tr>
                  <th className="py-3 px-4">Exercise Title</th>
                  <th className="py-3 px-4 w-28">Language</th>
                  <th className="py-3 px-4 w-36">Saved Date</th>
                  <th className="py-3 px-4 w-32">Test Vectors</th>
                  <th className="py-3 px-4 text-right w-36">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredExercises.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => loadExerciseFromHistory(item)}
                    className="hover:bg-blue-50/40 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-800">{item.title}</div>
                      <div className="text-[11px] text-slate-500 font-mono line-clamp-1 mt-0.5">
                        {item.statement?.substring(0, 80)}...
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-slate-100 text-slate-700 border border-slate-200 uppercase">
                        {item.language}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-500">
                      {new Date(item.created_at).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-700">
                      {item.test_cases?.length || 0} cases
                    </td>
                    <td className="py-3 px-4 text-right space-x-1 whitespace-nowrap">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          loadExerciseFromHistory(item);
                        }}
                        className="px-2.5 py-1 text-[11px] font-medium bg-[#EDF4FF] text-[#004AC6] hover:bg-[#DBE1FF] rounded transition-colors"
                      >
                        Load
                      </button>
                      <button
                        onClick={(e) => handleDelete(item.id, e)}
                        className="p-1 text-slate-400 hover:text-rose-600 rounded hover:bg-rose-50"
                        title="Delete from history"
                      >
                        <span className="material-symbols-outlined text-sm">delete</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Footer info */}
        <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-200 text-[11px] font-mono text-slate-500 flex items-center justify-between">
          <span>Client-side sandboxed: No external synchronization active</span>
          <span>IndexedDB: NilaTestLabDB</span>
        </div>
      </div>
    </div>
  );
};

export default History;

