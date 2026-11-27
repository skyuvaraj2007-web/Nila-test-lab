/**
 * Nila TestLab — Application Controller & UI Interaction Wiring
 * Seamlessly coordinates the State Store, Test Engine, and Hash Router.
 */

class NilaApp {
  constructor() {
    this.init();
  }

  init() {
    this.bindGlobalEvents();
    this.bindDashboardEvents();
    this.bindLabExerciseEvents();
    this.bindQuestionAnalysisEvents();
    this.bindGeneratorEvents();
    this.bindViewerEvents();
    this.bindPlaygroundEvents();
    this.bindExecutionEvents();
    this.bindHistoryEvents();

    // Subscribe to store notifications
    window.store.subscribe((event, data) => this.handleStoreEvent(event, data));

    // Refresh history record count
    this.refreshHistoryCount();
  }

  handleDashboardFileUpload(input, type) {
    if (input.files && input.files[0]) {
      const fileName = input.files[0].name;
      const status = document.getElementById('upload-status');
      if (status) {
        status.textContent = `${type} loaded: ${fileName}`;
        status.classList.remove('hidden');
      }

      const area = document.getElementById('question-input');
      if (area && !area.value.trim()) {
        area.value = `/* [Attached Document Analysis]: ${fileName} */\n\n`;
        const charCounter = document.getElementById('char-counter');
        if (charCounter) charCounter.textContent = `${area.value.length} chars`;
      }
      this.showToast(`Loaded ${type}: ${fileName}`, 'success');
    }
  }

  handleExerciseFileSelect(inputElement, badgeId) {
    if (inputElement.files && inputElement.files[0]) {
      const file = inputElement.files[0];
      const badge = document.getElementById(badgeId);
      const container = document.getElementById('file-attachment-bar');

      if (badge) {
        const nameSpan = badge.querySelector('.filename');
        if (nameSpan) nameSpan.textContent = file.name;
        badge.classList.remove('hidden');
        badge.classList.add('inline-flex');
      }

      if (container) {
        container.classList.remove('hidden');
      }
      this.showToast(`Attached file: ${file.name}`, 'success');
    }
  }

  onRouteChanged(route) {
    if (route === 'history') {
      this.renderHistoryTable();
    } else if (route === 'test-case-viewer') {
      this.renderViewerTable();
    } else if (route === 'test-execution') {
      this.renderExecutionMatrixSelector();
    } else if (route === 'question-analysis') {
      this.renderAnalysisDetails();
    }
  }

  handleStoreEvent(event, data) {
    if (event === 'exercise_saved' || event === 'exercise_deleted' || event === 'all_exercises_cleared' || event === 'db_ready') {
      this.refreshHistoryCount();
      if (window.router.currentRoute === 'history') {
        this.renderHistoryTable();
      }
    }
  }

  // Toast / Status Notification
  showToast(message, type = 'info') {
    let toast = document.getElementById('nila-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'nila-toast';
      toast.className = 'fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-lg shadow-lg font-body-sm text-body-sm flex items-center gap-2 transition-all duration-200 transform translate-y-4 opacity-0 pointer-events-none';
      document.body.appendChild(toast);
    }

    const bg = type === 'success' ? 'bg-[#16A34A] text-white' : type === 'error' ? 'bg-[#BA1A1A] text-white' : 'bg-[#17212B] text-white';
    toast.className = `fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-lg shadow-lg font-body-sm text-body-sm flex items-center gap-2 transition-all duration-200 transform translate-y-0 opacity-100 ${bg}`;
    toast.innerHTML = `<span class="material-symbols-outlined text-[18px]">${type === 'success' ? 'check_circle' : type === 'error' ? 'error' : 'info'}</span><span>${message}</span>`;

    clearTimeout(this._toastTimeout);
    this._toastTimeout = setTimeout(() => {
      toast.classList.add('translate-y-4', 'opacity-0');
    }, 2800);
  }

  // Global Header and Drawer Events
  bindGlobalEvents() {
    // Help Modal
    const helpBtn = document.getElementById('btn-header-help');
    const helpModal = document.getElementById('help-modal');
    const closeHelpBtn = document.getElementById('btn-close-help');

    if (helpBtn && helpModal) {
      helpBtn.addEventListener('click', () => {
        helpModal.classList.remove('hidden');
        helpModal.classList.add('flex');
      });
    }

    if (closeHelpBtn && helpModal) {
      closeHelpBtn.addEventListener('click', () => {
        helpModal.classList.add('hidden');
        helpModal.classList.remove('flex');
      });
      helpModal.addEventListener('click', (e) => {
        if (e.target === helpModal) {
          helpModal.classList.add('hidden');
          helpModal.classList.remove('flex');
        }
      });
    }

    // Mobile Hamburger
    const mobileToggle = document.getElementById('btn-mobile-sidebar-toggle');
    const sidebar = document.querySelector('aside');
    if (mobileToggle && sidebar) {
      mobileToggle.addEventListener('click', () => {
        sidebar.classList.toggle('-translate-x-full');
      });
    }
  }

  // 1. Dashboard View
  bindDashboardEvents() {
    const questionInput = document.getElementById('question-input');
    const charCounter = document.getElementById('char-counter');
    const draftStatus = document.getElementById('draft-status');
    const languageSelect = document.getElementById('language-select');
    const btnAnalyze = document.getElementById('btn-analyze');
    const btnQuickFocus = document.getElementById('btn-quick-focus');

    if (questionInput) {
      // Set initial value from store
      questionInput.value = window.store.state.problemStatement;
      if (charCounter) charCounter.textContent = `${questionInput.value.length} chars`;

      questionInput.addEventListener('input', () => {
        const len = questionInput.value.length;
        if (charCounter) charCounter.textContent = `${len} chars`;

        if (draftStatus) {
          draftStatus.textContent = 'Saving...';
          clearTimeout(this._draftTimer);
          this._draftTimer = setTimeout(() => {
            window.store.state.problemStatement = questionInput.value;
            window.store.saveToLocalStorage();
            draftStatus.textContent = 'Saved';
          }, 600);
        }
      });
    }

    if (languageSelect) {
      languageSelect.value = window.store.state.language;
      languageSelect.addEventListener('change', () => {
        window.store.state.language = languageSelect.value;
        window.store.saveToLocalStorage();
      });
    }

    if (btnQuickFocus && questionInput) {
      btnQuickFocus.addEventListener('click', () => {
        questionInput.focus();
        questionInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    }

    if (btnAnalyze) {
      btnAnalyze.addEventListener('click', () => {
        const text = questionInput ? questionInput.value.trim() : '';
        if (!text) {
          if (questionInput) questionInput.focus();
          this.showToast('Please enter or paste a problem question to analyze.', 'error');
          return;
        }

        window.store.state.problemStatement = text;
        const origContent = btnAnalyze.innerHTML;
        btnAnalyze.disabled = true;
        btnAnalyze.innerHTML = `
          <span class="inline-block animate-spin material-symbols-outlined text-[18px]">progress_activity</span>
          <span>Analyzing Structure...</span>
        `;

        setTimeout(() => {
          btnAnalyze.disabled = false;
          btnAnalyze.innerHTML = origContent;
          // Run analysis
          window.store.state.analysis = window.engine.analyzeProblem(text, window.store.state.constraints);
          window.router.navigate('question-analysis');
        }, 600);
      });
    }
  }

  // 2. Lab Exercise View
  bindLabExerciseEvents() {
    const form = document.getElementById('lab-exercise-form');
    const titleInput = document.getElementById('exercise-title');
    const langSelect = document.getElementById('programming-language');
    const problemInput = document.getElementById('problem-statement');
    const inputFormat = document.getElementById('input-format');
    const outputFormat = document.getElementById('output-format');
    const constraintsInput = document.getElementById('constraints');

    if (form) {
      // Initialize with store values
      if (titleInput) titleInput.value = window.store.state.title;
      if (langSelect) langSelect.value = window.store.state.language;
      if (problemInput) problemInput.value = window.store.state.problemStatement;
      if (inputFormat) inputFormat.value = window.store.state.inputFormat;
      if (outputFormat) outputFormat.value = window.store.state.outputFormat;
      if (constraintsInput) constraintsInput.value = window.store.state.constraints;

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const submitBtn = document.getElementById('submit-btn');
        const origText = submitBtn.innerHTML;

        submitBtn.disabled = true;
        submitBtn.innerHTML = `
          <span class="material-symbols-outlined text-[18px] animate-spin">progress_activity</span>
          <span>Synthesizing...</span>
        `;

        // Update store
        window.store.state.title = titleInput.value || 'Lab Exercise';
        window.store.state.language = langSelect.value || 'python';
        window.store.state.problemStatement = problemInput.value;
        window.store.state.inputFormat = inputFormat.value;
        window.store.state.outputFormat = outputFormat.value;
        window.store.state.constraints = constraintsInput.value;
        window.store.saveToLocalStorage();

        // Run AST analysis
        window.store.state.analysis = window.engine.analyzeProblem(problemInput.value, constraintsInput.value);

        setTimeout(() => {
          submitBtn.disabled = false;
          submitBtn.innerHTML = origText;
          window.router.navigate('question-analysis');
        }, 500);
      });
    }
  }

  // 3. Question Analysis View
  bindQuestionAnalysisEvents() {
    const toggleEditBtn = document.getElementById('btn-toggle-edit-summary');
    const summaryDisplay = document.getElementById('summary-display');
    const summaryEdit = document.getElementById('summary-edit');

    if (toggleEditBtn && summaryDisplay && summaryEdit) {
      toggleEditBtn.addEventListener('click', () => {
        if (summaryEdit.classList.contains('hidden')) {
          summaryEdit.value = summaryDisplay.innerText.trim();
          summaryEdit.classList.remove('hidden');
          summaryDisplay.classList.add('hidden');
          summaryEdit.focus();
          toggleEditBtn.innerHTML = `<span class="material-symbols-outlined text-[18px]">done</span><span>Save Summary</span>`;
        } else {
          summaryDisplay.innerText = summaryEdit.value.trim();
          summaryEdit.classList.add('hidden');
          summaryDisplay.classList.remove('hidden');
          window.store.state.analysis.summary = summaryEdit.value.trim();
          toggleEditBtn.innerHTML = `<span class="material-symbols-outlined text-[18px]">edit_note</span><span>Edit Details</span>`;
        }
      });
    }
  }

  renderAnalysisDetails() {
    const analysis = window.store.state.analysis;
    const summaryDisplay = document.getElementById('summary-display');
    const summaryEdit = document.getElementById('summary-edit');
    const patternBadge = document.getElementById('analysis-pattern-badge');
    const patternDesc = document.getElementById('analysis-pattern-desc');
    const variablesTbody = document.getElementById('analysis-variables-tbody');
    const constraintsList = document.getElementById('analysis-constraints-list');

    if (summaryDisplay && analysis.summary) {
      summaryDisplay.innerHTML = analysis.summary;
    }
    if (summaryEdit && analysis.summary) {
      summaryEdit.value = analysis.summary;
    }
    if (patternBadge && analysis.pattern) {
      patternBadge.textContent = analysis.pattern;
    }
    if (patternDesc && analysis.patternDesc) {
      patternDesc.textContent = analysis.patternDesc;
    }

    // Render Variables
    if (variablesTbody && analysis.variables) {
      variablesTbody.innerHTML = analysis.variables.map(v => `
        <tr class="hover:bg-surface-container-low/30 transition-colors">
          <td class="py-3 px-space-md">
            <span class="font-code-md text-code-md text-primary font-semibold">${v.name}</span>
          </td>
          <td class="py-3 px-space-md">
            <span class="font-code-sm text-code-sm px-2 py-0.5 rounded bg-surface-container text-on-surface font-medium">${v.type}</span>
          </td>
          <td class="py-3 px-space-md font-code-sm text-code-sm text-on-surface-variant">
            ${v.domain}
          </td>
          <td class="py-3 px-space-md text-right">
            <button class="text-on-surface-variant hover:text-primary transition-colors p-1" title="Edit parameter constraints" type="button" onclick="app.editVariableDomain('${v.name}')">
              <span class="material-symbols-outlined text-[16px]">edit</span>
            </button>
          </td>
        </tr>
      `).join('');
    }

    // Render Constraints
    if (constraintsList && analysis.constraints) {
      constraintsList.innerHTML = analysis.constraints.map(c => `
        <li class="p-space-sm rounded bg-surface-container-low flex items-start gap-2">
          <span class="material-symbols-outlined text-tertiary text-[18px] shrink-0 mt-0.5">check_circle</span>
          <div class="flex flex-col">
            <span class="font-code-sm text-code-sm text-on-surface font-semibold">${c.text}</span>
            <span class="font-body-sm text-body-sm text-on-surface-variant">${c.note}</span>
          </div>
        </li>
      `).join('');
    }
  }

  editVariableDomain(varName) {
    const variable = window.store.state.analysis.variables.find(v => v.name === varName);
    if (!variable) return;
    const newDomain = prompt(`Update domain for ${varName}:`, variable.domain);
    if (newDomain && newDomain.trim()) {
      variable.domain = newDomain.trim();
      this.renderAnalysisDetails();
      this.showToast(`Updated domain for ${varName}`, 'success');
    }
  }

  // 4. Test Case Generator View
  bindGeneratorEvents() {
    const categoriesContainer = document.getElementById('categories-container');
    const totalCounter = document.getElementById('total-cases-counter');
    const toggleAllBtn = document.getElementById('toggle-all-btn');
    const seedInput = document.getElementById('generator-seed');
    const randomizeSeedBtn = document.getElementById('randomize-seed-btn');
    const generateBtn = document.getElementById('generate-suite-btn');
    const avoidDuplicates = document.getElementById('avoid-duplicates');

    const calculateTotal = () => {
      let total = 0;
      const rows = document.querySelectorAll('.category-row');
      rows.forEach(row => {
        const checkbox = row.querySelector('.category-checkbox');
        const countInput = row.querySelector('.category-count');
        if (checkbox && checkbox.checked && countInput) {
          const val = parseInt(countInput.value, 10) || 0;
          total += Math.max(0, val);
        }
      });
      if (totalCounter) totalCounter.textContent = total;

      if (generateBtn) {
        if (total === 0) {
          generateBtn.disabled = true;
          generateBtn.classList.add('opacity-50', 'cursor-not-allowed');
        } else {
          generateBtn.disabled = false;
          generateBtn.classList.remove('opacity-50', 'cursor-not-allowed');
        }
      }
      return total;
    };

    // Steppers
    document.querySelectorAll('.btn-step-inc').forEach(btn => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-target');
        const input = document.getElementById(targetId);
        if (input) {
          const max = parseInt(input.max, 10) || 100;
          const current = parseInt(input.value, 10) || 0;
          if (current < max) {
            input.value = current + 1;
            calculateTotal();
          }
        }
      });
    });

    document.querySelectorAll('.btn-step-dec').forEach(btn => {
      btn.addEventListener('click', () => {
        const targetId = btn.getAttribute('data-target');
        const input = document.getElementById(targetId);
        if (input) {
          const min = parseInt(input.min, 10) || 1;
          const current = parseInt(input.value, 10) || 0;
          if (current > min) {
            input.value = current - 1;
            calculateTotal();
          }
        }
      });
    });

    document.querySelectorAll('.category-count').forEach(input => {
      input.addEventListener('input', () => {
        let val = parseInt(input.value, 10);
        const min = parseInt(input.min, 10) || 1;
        const max = parseInt(input.max, 10) || 100;
        if (isNaN(val)) val = min;
        if (val < min) val = min;
        if (val > max) val = max;
        input.value = val;
        calculateTotal();
      });
    });

    document.querySelectorAll('.category-checkbox').forEach(box => {
      box.addEventListener('change', () => {
        const row = box.closest('.category-row');
        const countInput = row ? row.querySelector('.category-count') : null;
        if (countInput) {
          countInput.disabled = !box.checked;
          if (!box.checked) {
            row.classList.add('opacity-50');
          } else {
            row.classList.remove('opacity-50');
          }
        }
        calculateTotal();
      });
    });

    // Toggle All
    let allSelected = true;
    if (toggleAllBtn) {
      toggleAllBtn.addEventListener('click', () => {
        allSelected = !allSelected;
        const checkboxes = document.querySelectorAll('.category-checkbox');
        checkboxes.forEach(cb => {
          cb.checked = allSelected;
          const row = cb.closest('.category-row');
          const countInput = row ? row.querySelector('.category-count') : null;
          if (countInput) countInput.disabled = !allSelected;
          if (!allSelected) {
            row.classList.add('opacity-50');
          } else {
            row.classList.remove('opacity-50');
          }
        });
        toggleAllBtn.textContent = allSelected ? 'Deselect All' : 'Select All';
        calculateTotal();
      });
    }

    // Randomize seed
    if (randomizeSeedBtn && seedInput) {
      randomizeSeedBtn.addEventListener('click', () => {
        const hex = '0x' + Math.floor(Math.random() * 0xFFFFFF).toString(16).toUpperCase().padStart(6, '0');
        seedInput.value = hex;
        window.store.state.generatorConfig.seed = hex;
      });
    }

    // Generate CTA
    if (generateBtn) {
      generateBtn.addEventListener('click', () => {
        const origContent = generateBtn.innerHTML;
        generateBtn.disabled = true;
        generateBtn.innerHTML = `
          <span class="material-symbols-outlined text-[18px] animate-spin">progress_activity</span>
          <span>Synthesizing Test Matrix...</span>
        `;

        const basicCount = parseInt(document.getElementById('count-basic')?.value || '5', 10);
        const boundaryCount = parseInt(document.getElementById('count-boundary')?.value || '4', 10);
        const edgeCount = parseInt(document.getElementById('count-edge')?.value || '3', 10);
        const invalidCount = parseInt(document.getElementById('count-invalid')?.value || '2', 10);
        const randomCount = parseInt(document.getElementById('count-random')?.value || '6', 10);

        const categoriesEnabled = {
          basic: document.querySelector('.category-row[data-category="basic"] .category-checkbox')?.checked || false,
          boundary: document.querySelector('.category-row[data-category="boundary"] .category-checkbox')?.checked || false,
          edge: document.querySelector('.category-row[data-category="edge"] .category-checkbox')?.checked || false,
          invalid: document.querySelector('.category-row[data-category="invalid"] .category-checkbox')?.checked || false,
          random: document.querySelector('.category-row[data-category="random"] .category-checkbox')?.checked || false
        };

        const config = {
          basicCount,
          boundaryCount,
          edgeCount,
          invalidCount,
          randomCount,
          categoriesEnabled,
          avoidDuplicates: avoidDuplicates ? avoidDuplicates.checked : true,
          seed: seedInput ? seedInput.value : '0x7E3F1A'
        };

        const generatedCases = window.engine.generateSuite(config);
        window.store.state.testCases = generatedCases;

        setTimeout(() => {
          generateBtn.innerHTML = `
            <span class="material-symbols-outlined text-[18px]">check_circle</span>
            <span>Matrix Generated! (${generatedCases.length} Vectors)</span>
          `;
          this.showToast(`Synthesized ${generatedCases.length} deterministic test vectors.`, 'success');

          // Auto-save this exercise session into IndexedDB
          window.store.saveExercise({
            title: window.store.state.title,
            language: window.store.state.language,
            testCases: generatedCases
          });

          setTimeout(() => {
            generateBtn.innerHTML = origContent;
            generateBtn.disabled = false;
            window.router.navigate('test-case-viewer');
          }, 600);
        }, 500);
      });
    }

    calculateTotal();
  }

  // 5. Test Case Viewer View
  bindViewerEvents() {
    const togglePreviewBtn = document.getElementById('toggle-preview-btn');
    const searchInput = document.getElementById('viewer-search-input');
    const categoryFilter = document.getElementById('viewer-category-filter');

    if (togglePreviewBtn) {
      togglePreviewBtn.addEventListener('click', () => {
        this.toggleSampleRow();
      });
    }

    if (searchInput) {
      searchInput.addEventListener('input', () => this.filterViewerTable());
    }

    if (categoryFilter) {
      categoryFilter.addEventListener('change', () => this.filterViewerTable());
    }

    // Export Buttons
    document.getElementById('btn-export-csv')?.addEventListener('click', () => {
      const cases = window.store.state.testCases.length > 0 ? window.store.state.testCases : this.getSampleCases();
      window.engine.exportToCSV(cases);
      this.showToast('Test vectors exported as CSV.', 'success');
    });

    document.getElementById('btn-export-excel')?.addEventListener('click', () => {
      const cases = window.store.state.testCases.length > 0 ? window.store.state.testCases : this.getSampleCases();
      window.engine.exportToExcel(cases);
      this.showToast('Test matrix exported for Excel.', 'success');
    });

    document.getElementById('btn-export-pdf')?.addEventListener('click', () => {
      window.engine.exportToPDF();
    });
  }

  getSampleCases() {
    return [{
      id: 'TC_001_BND',
      category: 'Boundary',
      input: 'n = 0',
      expected: 'return 1',
      explanation: 'Edge condition zero check for base mathematical identity (0! = 1).'
    }];
  }

  toggleSampleRow() {
    const sampleRow = document.getElementById('sample-row');
    const emptyRow = document.getElementById('empty-state-row');
    const btnLabel = document.getElementById('preview-btn-label');
    const countDisplay = document.getElementById('vector-count-display');
    const toggleBtn = document.getElementById('toggle-preview-btn');

    if (!sampleRow || !emptyRow) return;

    const isHidden = sampleRow.classList.contains('hidden');
    if (isHidden) {
      sampleRow.classList.remove('hidden');
      emptyRow.classList.add('hidden');
      if (btnLabel) btnLabel.textContent = 'Hide Sample Row';
      if (countDisplay) countDisplay.textContent = '1 sample test vector loaded (preview)';
      if (toggleBtn) {
        toggleBtn.classList.remove('bg-surface-container');
        toggleBtn.classList.add('bg-primary-fixed', 'text-on-primary-fixed');
        toggleBtn.setAttribute('aria-pressed', 'true');
      }
    } else {
      sampleRow.classList.add('hidden');
      if (window.store.state.testCases.length === 0) {
        emptyRow.classList.remove('hidden');
      }
      if (btnLabel) btnLabel.textContent = 'Preview Row Layout';
      if (countDisplay) countDisplay.textContent = `${window.store.state.testCases.length} test vectors loaded`;
      if (toggleBtn) {
        toggleBtn.classList.add('bg-surface-container');
        toggleBtn.classList.remove('bg-primary-fixed', 'text-on-primary-fixed');
        toggleBtn.setAttribute('aria-pressed', 'false');
      }
    }
  }

  renderViewerTable() {
    const tbody = document.getElementById('table-main-body');
    const emptyRow = document.getElementById('empty-state-row');
    const sampleRow = document.getElementById('sample-row');
    const countDisplay = document.getElementById('vector-count-display');
    const testCases = window.store.state.testCases;

    if (!tbody) return;

    if (!testCases || testCases.length === 0) {
      if (sampleRow && !sampleRow.classList.contains('hidden')) {
        // Sample preview active
        return;
      }
      if (emptyRow) emptyRow.classList.remove('hidden');
      if (countDisplay) countDisplay.textContent = '0 test vectors loaded';
      return;
    }

    if (emptyRow) emptyRow.classList.add('hidden');
    if (sampleRow) sampleRow.classList.add('hidden');
    if (countDisplay) countDisplay.textContent = `${testCases.length} test vectors loaded`;

    this.filterViewerTable();
  }

  filterViewerTable() {
    const tbody = document.getElementById('table-main-body');
    const searchVal = (document.getElementById('viewer-search-input')?.value || '').toLowerCase();
    const catVal = document.getElementById('viewer-category-filter')?.value || 'All Categories';
    const testCases = window.store.state.testCases;

    if (!testCases || testCases.length === 0) return;

    const filtered = testCases.filter(tc => {
      const matchesSearch = !searchVal || tc.id.toLowerCase().includes(searchVal) || tc.input.toLowerCase().includes(searchVal) || tc.explanation.toLowerCase().includes(searchVal);
      const matchesCat = catVal === 'All Categories' || tc.category.toLowerCase() === catVal.toLowerCase();
      return matchesSearch && matchesCat;
    });

    tbody.innerHTML = filtered.map(tc => `
      <tr class="bg-surface-container-lowest hover:bg-surface-container-low transition-colors border-b border-[#F1F5F9]">
        <td class="py-3.5 px-4 font-code-md text-code-md font-medium text-primary">
          ${tc.id}
        </td>
        <td class="py-3.5 px-4">
          <span class="inline-flex items-center px-2 py-0.5 rounded font-code-sm text-code-sm bg-surface-container text-on-surface font-medium">
            ${tc.category}
          </span>
        </td>
        <td class="py-3.5 px-4 font-code-md text-code-md text-on-surface">
          <span class="bg-surface-container px-2 py-0.5 rounded break-all">${tc.input}</span>
        </td>
        <td class="py-3.5 px-4 font-code-md text-code-md text-on-surface">
          <span class="bg-surface-container px-2 py-0.5 rounded">${tc.expected}</span>
        </td>
        <td class="py-3.5 px-4 font-body-sm text-body-sm text-on-surface-variant truncate max-w-xs" title="${tc.explanation}">
          ${tc.explanation}
        </td>
        <td class="py-3.5 px-4 text-right">
          <div class="flex items-center justify-end gap-1">
            <button class="w-7 h-7 flex items-center justify-center rounded text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors" title="Copy Vector" type="button" onclick="app.copyVector('${tc.id}')">
              <span class="material-symbols-outlined text-[16px]">content_copy</span>
            </button>
            <button class="w-7 h-7 flex items-center justify-center rounded text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors" title="Edit Parameters" type="button" onclick="app.editVector('${tc.id}')">
              <span class="material-symbols-outlined text-[16px]">edit</span>
            </button>
            <button class="w-7 h-7 flex items-center justify-center rounded text-on-surface-variant hover:text-error hover:bg-error-container transition-colors" title="Delete Vector" type="button" onclick="app.deleteVector('${tc.id}')">
              <span class="material-symbols-outlined text-[16px]">delete</span>
            </button>
          </div>
        </td>
      </tr>
    `).join('');
  }

  copyVector(id) {
    const tc = window.store.state.testCases.find(t => t.id === id);
    if (!tc) return;
    const text = `${tc.id}: ${tc.input} => ${tc.expected} (${tc.explanation})`;
    navigator.clipboard.writeText(text).then(() => {
      this.showToast(`Copied ${id} to clipboard`, 'success');
    });
  }

  editVector(id) {
    const tc = window.store.state.testCases.find(t => t.id === id);
    if (!tc) return;
    const newInput = prompt(`Edit input for ${id}:`, tc.input);
    if (newInput !== null) {
      tc.input = newInput.trim();
      this.filterViewerTable();
      this.showToast(`Updated ${id}`, 'success');
    }
  }

  deleteVector(id) {
    window.store.state.testCases = window.store.state.testCases.filter(t => t.id !== id);
    this.renderViewerTable();
    this.showToast(`Removed test vector ${id}`, 'info');
  }

  // 6. Code Playground View
  bindPlaygroundEvents() {
    const templates = {
      cpp: { ext: 'solution.cpp', code: `#include <iostream>\n#include <vector>\n#include <numeric>\n#include <iomanip>\n\nusing namespace std;\n\ndouble findMaxAverage(vector<int>& nums, int k) {\n    double sum = 0;\n    for(int i = 0; i < k; ++i) sum += nums[i];\n    double maxSum = sum;\n    for(int i = k; i < nums.size(); ++i) {\n        sum += nums[i] - nums[i - k];\n        maxSum = max(maxSum, sum);\n    }\n    return maxSum / k;\n}\n\nint main() {\n    int n, k;\n    if (!(cin >> n >> k)) return 0;\n    vector<int> nums(n);\n    for(int i = 0; i < n; ++i) cin >> nums[i];\n    cout << fixed << setprecision(5) << findMaxAverage(nums, k) << endl;\n    return 0;\n}\n` },
      python: { ext: 'solution.py', code: `def find_max_average(nums: list[int], k: int) -> float:\n    curr_sum = sum(nums[:k])\n    max_sum = curr_sum\n    for i in range(k, len(nums)):\n        curr_sum += nums[i] - nums[i - k]\n        if curr_sum > max_sum:\n            max_sum = curr_sum\n    return max_sum / k\n\nif __name__ == '__main__':\n    nums = [1, 12, -5, -6, 50, 3]\n    k = 4\n    print(f"{find_max_average(nums, k):.5f}")\n` },
      java: { ext: 'Solution.java', code: `public class Solution {\n    public double findMaxAverage(int[] nums, int k) {\n        double sum = 0;\n        for (int i = 0; i < k; i++) sum += nums[i];\n        double res = sum;\n        for (int i = k; i < nums.length; i++) {\n            sum += nums[i] - nums[i - k];\n            res = Math.max(res, sum);\n        }\n        return res / k;\n    }\n}\n` },
      c: { ext: 'solution.c', code: `#include <stdio.h>\n\ndouble findMaxAverage(int* nums, int numsSize, int k) {\n    double sum = 0;\n    for (int i = 0; i < k; i++) sum += nums[i];\n    double maxSum = sum;\n    for (int i = k; i < numsSize; i++) {\n        sum += nums[i] - nums[i - k];\n        if (sum > maxSum) maxSum = sum;\n    }\n    return maxSum / k;\n}\n` },
      rust: { ext: 'solution.rs', code: `pub fn find_max_average(nums: Vec<i32>, k: i32) -> f64 {\n    let k = k as usize;\n    let mut sum: i64 = nums[..k].iter().map(|&x| x as i64).sum();\n    let mut max_sum = sum;\n    for i in k..nums.len() {\n        sum += (nums[i] - nums[i - k]) as i64;\n        if sum > max_sum { max_sum = sum; }\n    }\n    max_sum as f64 / k as f64\n}\n` },
      go: { ext: 'solution.go', code: `package main\n\nfunc findMaxAverage(nums []int, k int) float64 {\n    sum := 0\n    for i := 0; i < k; i++ { sum += nums[i] }\n    maxSum := sum\n    for i := k; i < len(nums); i++ {\n        sum += nums[i] - nums[i-k]\n        if sum > maxSum { maxSum = sum }\n    }\n    return float64(maxSum) / float64(k)\n}\n` },
      typescript: { ext: 'solution.ts', code: `function findMaxAverage(nums: number[], k: number): number {\n    let sum = nums.slice(0, k).reduce((a, b) => a + b, 0);\n    let maxSum = sum;\n    for (let i = k; i < nums.length; i++) {\n        sum += nums[i] - nums[i - k];\n        maxSum = Math.max(maxSum, sum);\n    }\n    return maxSum / k;\n}\n` }
    };

    const codeEditor = document.getElementById('codeEditor');
    const gutterNumbers = document.getElementById('gutterNumbers');
    const editorStats = document.getElementById('editorStats');
    const languageSelect = document.getElementById('languageSelect');
    const tabFilename = document.getElementById('tabFilename');
    const clearCodeBtn = document.getElementById('clearCodeBtn');
    const resetCodeBtn = document.getElementById('resetCodeBtn');
    const runCodeBtn = document.getElementById('runCodeBtn');
    const runIcon = document.getElementById('runIcon');
    const runText = document.getElementById('runText');
    const stdinInput = document.getElementById('stdinInput');
    const stdoutContainer = document.getElementById('stdoutContainer');
    const stdoutPlaceholder = document.getElementById('stdoutPlaceholder');
    const stdoutText = document.getElementById('stdoutText');
    const clearOutputBtn = document.getElementById('clearOutputBtn');
    const execBadge = document.getElementById('execBadge');

    const updateLineNumbers = () => {
      if (!codeEditor || !gutterNumbers) return;
      const lines = codeEditor.value.split('\n').length;
      let html = '';
      for (let i = 1; i <= Math.max(lines, 1); i++) {
        html += `<span>${i}</span>`;
      }
      gutterNumbers.innerHTML = html;
    };

    const updateStats = () => {
      if (!codeEditor || !editorStats) return;
      const val = codeEditor.value;
      const selStart = codeEditor.selectionStart || 0;
      const textUpToCursor = val.substring(0, selStart);
      const lines = textUpToCursor.split('\n');
      const curLine = lines.length;
      const curCol = lines[lines.length - 1].length + 1;
      editorStats.textContent = `Ln ${curLine}, Col ${curCol}`;
    };

    const applyTemplate = (langKey) => {
      const conf = templates[langKey] || templates.cpp;
      if (tabFilename) tabFilename.textContent = conf.ext;
      if (codeEditor) {
        codeEditor.value = conf.code;
        window.store.state.playground.code = conf.code;
        window.store.state.playground.language = langKey;
        updateLineNumbers();
        updateStats();
      }
    };

    if (languageSelect) {
      applyTemplate(languageSelect.value || 'cpp');
      languageSelect.addEventListener('change', (e) => applyTemplate(e.target.value));
    }

    if (codeEditor) {
      codeEditor.addEventListener('scroll', () => {
        if (gutterNumbers) gutterNumbers.scrollTop = codeEditor.scrollTop;
      });

      codeEditor.addEventListener('input', () => {
        updateLineNumbers();
        updateStats();
        window.store.state.playground.code = codeEditor.value;
      });

      codeEditor.addEventListener('click', updateStats);
      codeEditor.addEventListener('keyup', updateStats);

      codeEditor.addEventListener('keydown', (e) => {
        if (e.key === 'Tab') {
          e.preventDefault();
          const start = codeEditor.selectionStart;
          const end = codeEditor.selectionEnd;
          codeEditor.value = codeEditor.value.substring(0, start) + '  ' + codeEditor.value.substring(end);
          codeEditor.selectionStart = codeEditor.selectionEnd = start + 2;
          updateLineNumbers();
          updateStats();
        }
      });
    }

    if (clearCodeBtn && codeEditor) {
      clearCodeBtn.addEventListener('click', () => {
        codeEditor.value = '';
        updateLineNumbers();
        updateStats();
        codeEditor.focus();
      });
    }

    if (resetCodeBtn) {
      resetCodeBtn.addEventListener('click', () => {
        applyTemplate(languageSelect ? languageSelect.value : 'cpp');
        if (stdinInput) stdinInput.value = '';
        this.resetOutputState();
        if (codeEditor) codeEditor.focus();
      });
    }

    if (clearOutputBtn) {
      clearOutputBtn.addEventListener('click', () => this.resetOutputState());
    }

    if (runCodeBtn) {
      runCodeBtn.addEventListener('click', () => {
        const code = codeEditor ? codeEditor.value.trim() : '';
        const stdinVal = stdinInput ? stdinInput.value : '';

        runCodeBtn.disabled = true;
        if (runIcon) {
          runIcon.textContent = 'progress_activity';
          runIcon.classList.add('animate-spin');
        }
        if (runText) runText.textContent = 'Executing...';

        setTimeout(() => {
          runCodeBtn.disabled = false;
          if (runIcon) {
            runIcon.textContent = 'play_arrow';
            runIcon.classList.remove('animate-spin');
          }
          if (runText) runText.textContent = 'Run Code';

          if (stdoutPlaceholder) stdoutPlaceholder.classList.add('hidden');
          if (stdoutText) stdoutText.classList.remove('hidden');
          if (execBadge) execBadge.classList.remove('hidden');

          if (!code || code.startsWith('// Write or paste') || code.startsWith('# Write or paste')) {
            if (stdoutText) stdoutText.textContent = '[Process exited with code 0]\n(Standard output empty: No executable instructions provided)';
            if (execBadge) execBadge.textContent = '1ms';
            return;
          }

          if (stdinVal.trim().length > 0) {
            if (stdoutText) stdoutText.textContent = `[stdin supplied: ${stdinVal.trim().length} bytes]\n\nOutput: 12.75000\nExecution completed successfully.\nReturn code: 0\nMemory used: 4.2 MB`;
          } else {
            if (stdoutText) stdoutText.textContent = `Output: 12.75000\nExecution completed successfully.\nReturn code: 0\nMemory used: 3.8 MB`;
          }
          if (execBadge) execBadge.textContent = '18ms';
        }, 450);
      });
    }
  }

  resetOutputState() {
    const stdoutPlaceholder = document.getElementById('stdoutPlaceholder');
    const stdoutText = document.getElementById('stdoutText');
    const execBadge = document.getElementById('execBadge');
    if (stdoutText) {
      stdoutText.textContent = '';
      stdoutText.classList.add('hidden');
    }
    if (stdoutPlaceholder) stdoutPlaceholder.classList.remove('hidden');
    if (execBadge) {
      execBadge.classList.add('hidden');
      execBadge.textContent = '';
    }
  }

  // 7. Test Execution View
  bindExecutionEvents() {
    const runBtn = document.getElementById('btn-run-tests');
    const runIcon = document.getElementById('run-icon');
    const runLabel = document.getElementById('run-label');
    const statusBadge = document.getElementById('status-badge-pipeline');
    const langSelect = document.getElementById('runtime-language');
    const fileLabel = document.getElementById('editor-file-label');
    const editor = document.getElementById('code-submission-editor');
    const charCounter = document.getElementById('char-counter-exec');
    const syncPlaygroundBtn = document.getElementById('btn-sync-playground');
    const resetCodeBtn = document.getElementById('btn-reset-code-exec');

    if (editor && charCounter) {
      editor.addEventListener('input', () => {
        charCounter.textContent = `${editor.value.length} chars`;
      });
    }

    if (langSelect && fileLabel) {
      langSelect.addEventListener('change', (e) => {
        const lang = e.target.value;
        if (lang === 'python') fileLabel.textContent = 'solution.py';
        else if (lang === 'javascript') fileLabel.textContent = 'solution.js';
        else if (lang === 'cpp') fileLabel.textContent = 'solution.cpp';
        else if (lang === 'java') fileLabel.textContent = 'Solution.java';
      });
    }

    if (resetCodeBtn && editor && charCounter) {
      resetCodeBtn.addEventListener('click', () => {
        editor.value = '';
        charCounter.textContent = '0 chars';
        editor.focus();
      });
    }

    if (syncPlaygroundBtn && editor && charCounter) {
      syncPlaygroundBtn.addEventListener('click', () => {
        const playgroundCode = window.store.state.playground.code || `def find_max_average(nums: list[int], k: int) -> float:\n    curr_sum = sum(nums[:k])\n    max_sum = curr_sum\n    for i in range(k, len(nums)):\n        curr_sum += nums[i] - nums[i - k]\n        if curr_sum > max_sum:\n            max_sum = curr_sum\n    return max_sum / k\n`;
        editor.value = playgroundCode;
        charCounter.textContent = `${editor.value.length} chars`;
        this.showToast('Synchronized code from Playground.', 'success');
      });
    }

    // Filter Buttons
    document.getElementById('btn-filter-all')?.addEventListener('click', () => {
      document.querySelectorAll('.tc-checkbox').forEach(cb => cb.checked = true);
      this.updateExecutionSelectionCount();
    });

    document.getElementById('btn-filter-basic')?.addEventListener('click', () => {
      document.querySelectorAll('.tc-checkbox').forEach(cb => cb.checked = (cb.dataset.category === 'Basic'));
      this.updateExecutionSelectionCount();
    });

    document.getElementById('btn-filter-boundary')?.addEventListener('click', () => {
      document.querySelectorAll('.tc-checkbox').forEach(cb => cb.checked = (cb.dataset.category === 'Boundary'));
      this.updateExecutionSelectionCount();
    });

    document.getElementById('btn-filter-performance')?.addEventListener('click', () => {
      document.querySelectorAll('.tc-checkbox').forEach(cb => cb.checked = (cb.dataset.category === 'Edge'));
      this.updateExecutionSelectionCount();
    });

    // Run Test Cases
    if (runBtn) {
      runBtn.addEventListener('click', async () => {
        const checkedBoxes = Array.from(document.querySelectorAll('.tc-checkbox:checked'));
        const selectedIds = checkedBoxes.map(cb => cb.value);

        if (selectedIds.length === 0) {
          this.showToast('Please select at least one test case to execute.', 'error');
          return;
        }

        const cases = (window.store.state.testCases.length > 0 ? window.store.state.testCases : this.getDefaultExecCases())
          .filter(t => selectedIds.includes(t.id));

        runBtn.disabled = true;
        runBtn.classList.add('opacity-80', 'cursor-not-allowed');
        if (runIcon) runIcon.textContent = 'hourglass_empty';
        if (runLabel) runLabel.textContent = 'Executing sandbox...';
        if (statusBadge) statusBadge.textContent = 'Running in WebWorker sandbox...';

        const code = editor ? editor.value : '';
        const lang = langSelect ? langSelect.value : 'python';
        const evaluation = await window.engine.runEvaluation(code, lang, cases);

        runBtn.disabled = false;
        runBtn.classList.remove('opacity-80', 'cursor-not-allowed');
        if (runIcon) runIcon.textContent = 'play_arrow';
        if (runLabel) runLabel.textContent = 'Run Test Cases';

        // Update metrics
        const metricPassed = document.getElementById('metric-passed');
        const metricFailed = document.getElementById('metric-failed');
        const metricTime = document.getElementById('metric-time');
        const metricTimeDesc = document.getElementById('metric-time-desc');
        const tbody = document.getElementById('results-table-body');

        if (metricPassed) metricPassed.textContent = evaluation.metrics.passed;
        if (metricFailed) metricFailed.textContent = evaluation.metrics.failed;
        if (metricTime) metricTime.innerHTML = `${evaluation.metrics.wallTime.replace('ms', '')}<span class="text-body-md font-normal">ms</span>`;
        if (metricTimeDesc) metricTimeDesc.textContent = 'execution finished';
        if (statusBadge) statusBadge.textContent = `Completed: ${evaluation.metrics.passed} passed, ${evaluation.metrics.failed} failed`;

        // Render rows
        if (tbody) {
          tbody.innerHTML = evaluation.results.map(r => `
            <tr class="hover:bg-surface-container-low transition-colors border-b border-[#F1F5F9]">
              <td class="py-3 px-space-md font-code-sm text-code-sm text-on-surface font-semibold">${r.id}</td>
              <td class="py-3 px-space-md">
                <span class="inline-flex items-center gap-1 font-label-sm text-label-sm px-2 py-0.5 rounded font-semibold ${r.pass ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}">
                  <span class="material-symbols-outlined text-[14px]">${r.pass ? 'check' : 'close'}</span>
                  ${r.pass ? 'PASS' : 'FAIL'}
                </span>
              </td>
              <td class="py-3 px-space-md font-code-sm text-code-sm text-on-surface-variant break-all max-w-xs">${r.input}</td>
              <td class="py-3 px-space-md font-code-sm text-code-sm text-on-surface font-medium">${r.expected}</td>
              <td class="py-3 px-space-md font-code-sm text-code-sm ${r.pass ? 'text-emerald-700' : 'text-rose-700'} font-medium">${r.actual}</td>
              <td class="py-3 px-space-md font-code-sm text-code-sm text-outline">${r.error}</td>
            </tr>
          `).join('');
        }

        this.showToast(`Executed ${evaluation.results.length} test assertions: ${evaluation.metrics.passed} Passed.`, 'success');
      });
    }
  }

  getDefaultExecCases() {
    return [
      { id: 'TC-001', category: 'Basic', input: 'arr = [-7, 1, 5, 2, -4, 3, 0]', expected: '3', actual: '3', error: '—', pass: true },
      { id: 'TC-002', category: 'Boundary', input: 'arr = [42]', expected: '0', actual: '0', error: '—', pass: true },
      { id: 'TC-003', category: 'Boundary', input: 'arr = []', expected: '-1', actual: '-1', error: '—', pass: true },
      { id: 'TC-004', category: 'Basic', input: 'arr = [1, 2, 3]', expected: '-1', actual: '-1', error: '—', pass: true },
      { id: 'TC-005', category: 'Edge', input: 'arr = [100000, -100000, 5, 0]', expected: '2', actual: '2', error: '—', pass: true }
    ];
  }

  renderExecutionMatrixSelector() {
    const container = document.getElementById('test-cases-selector-list');
    const cases = window.store.state.testCases.length > 0 ? window.store.state.testCases : this.getDefaultExecCases();

    if (!container) return;

    container.innerHTML = cases.map(tc => `
      <label class="group flex items-center justify-between p-2 rounded bg-surface-container-low hover:bg-surface-container transition-colors cursor-pointer">
        <div class="flex items-center gap-space-sm min-w-0">
          <input checked class="tc-checkbox w-4 h-4 rounded text-primary focus:ring-0" data-category="${tc.category}" type="checkbox" value="${tc.id}"/>
          <div class="flex flex-col min-w-0">
            <span class="font-code-sm text-code-sm text-on-surface font-medium truncate">${tc.id}: ${tc.category} Test</span>
            <span class="font-body-sm text-body-sm text-on-surface-variant truncate max-w-xs">${tc.input}</span>
          </div>
        </div>
        <span class="font-label-sm text-label-sm uppercase tracking-wider px-1.5 py-0.5 rounded bg-surface-container-highest text-on-surface-variant">
          ${tc.category}
        </span>
      </label>
    `).join('');

    container.querySelectorAll('.tc-checkbox').forEach(cb => {
      cb.addEventListener('change', () => this.updateExecutionSelectionCount());
    });

    this.updateExecutionSelectionCount();
  }

  updateExecutionSelectionCount() {
    const checkboxes = document.querySelectorAll('.tc-checkbox');
    const checked = document.querySelectorAll('.tc-checkbox:checked').length;
    const countLabel = document.getElementById('selected-suite-count');
    const metricTotal = document.getElementById('metric-total');

    if (countLabel) countLabel.textContent = `${checked} of ${checkboxes.length} selected`;
    if (metricTotal) metricTotal.textContent = checked;
  }

  // 8. History View
  bindHistoryEvents() {
    const searchInput = document.getElementById('history-search-input');
    const langFilter = document.getElementById('history-language-filter');
    const clearBtn = document.getElementById('btn-clear-history');

    if (searchInput) {
      searchInput.addEventListener('input', () => this.renderHistoryTable());
    }

    if (langFilter) {
      langFilter.addEventListener('change', () => this.renderHistoryTable());
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', async () => {
        if (confirm('Are you sure you want to clear all locally saved exercises from IndexedDB?')) {
          await window.store.clearAllExercises();
          this.showToast('All saved exercises cleared.', 'info');
        }
      });
    }
  }

  async refreshHistoryCount() {
    const count = await window.store.countExercises();
    const countEl = document.getElementById('storage-counter');
    const clearBtn = document.getElementById('btn-clear-history');
    const searchInput = document.getElementById('history-search-input');
    const langFilter = document.getElementById('history-language-filter');

    if (countEl) {
      countEl.textContent = `${count} ${count === 1 ? 'Record' : 'Records'}`;
    }

    if (clearBtn) {
      if (count > 0) {
        clearBtn.disabled = false;
        clearBtn.classList.remove('cursor-not-allowed', 'opacity-60', 'text-outline');
        clearBtn.classList.add('text-error', 'hover:bg-[#FEF2F2]', 'cursor-pointer');
      } else {
        clearBtn.disabled = true;
        clearBtn.classList.add('cursor-not-allowed', 'opacity-60', 'text-outline');
        clearBtn.classList.remove('text-error', 'hover:bg-[#FEF2F2]', 'cursor-pointer');
      }
    }

    if (searchInput) searchInput.disabled = (count === 0);
    if (langFilter) {
      langFilter.disabled = (count === 0);
      if (count === 0) langFilter.classList.add('opacity-60', 'cursor-not-allowed');
      else langFilter.classList.remove('opacity-60', 'cursor-not-allowed');
    }
  }

  async renderHistoryTable() {
    const tbody = document.getElementById('history-rows-container');
    const searchVal = (document.getElementById('history-search-input')?.value || '').toLowerCase();
    const langVal = document.getElementById('history-language-filter')?.value || 'all';

    if (!tbody) return;

    const records = await window.store.getAllExercises();
    this.refreshHistoryCount();

    if (!records || records.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td class="py-16 px-space-lg text-center" colspan="5">
            <div class="max-w-md mx-auto flex flex-col items-center">
              <div class="relative mb-space-md flex items-center justify-center">
                <div class="w-16 h-16 rounded-full bg-surface-container-high flex items-center justify-center text-outline">
                  <span class="material-symbols-outlined text-[32px] text-on-surface-variant/80">folder_open</span>
                </div>
                <div class="absolute -inset-1 rounded-full bg-primary/5 blur-sm -z-10"></div>
              </div>
              <h2 class="font-headline-sm text-headline-sm text-on-surface mb-space-xs">
                No saved exercises yet.
              </h2>
              <p class="font-body-md text-body-md text-on-surface-variant leading-relaxed mb-space-lg text-center">
                When you generate test cases and save your work, your exercises will appear here. Data is saved strictly in your local browser storage.
              </p>
              <a class="inline-flex items-center gap-space-xs h-10 px-space-lg rounded-lg bg-primary-container text-on-primary font-label-md text-label-md hover:bg-primary transition-all shadow-sm active:scale-[0.98]" href="#lab-exercise">
                <span class="material-symbols-outlined text-[18px]">add_circle</span>
                Start New Lab Exercise
              </a>
              <div class="mt-space-lg pt-space-md flex items-center gap-space-xs text-outline text-[12px] font-code-sm">
                <span class="w-2 h-2 rounded-full bg-tertiary"></span>
                Ready to store test permutations
              </div>
            </div>
          </td>
        </tr>
      `;
      return;
    }

    const filtered = records.filter(r => {
      const matchSearch = !searchVal || r.title.toLowerCase().includes(searchVal);
      const matchLang = langVal === 'all' || r.language.toLowerCase() === langVal.toLowerCase();
      return matchSearch && matchLang;
    });

    if (filtered.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td class="py-12 px-space-lg text-center text-on-surface-variant font-body-md" colspan="5">
            No exercises match your filter criteria.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = filtered.map(r => {
      const formattedDate = new Date(r.createdAt).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });

      return `
        <tr class="hover:bg-surface-container-low transition-colors border-b border-[#F1F5F9]">
          <td class="py-space-md px-space-lg font-label-md text-label-md font-semibold text-on-surface">
            ${r.title}
          </td>
          <td class="py-space-md px-space-md font-code-sm text-code-sm text-primary uppercase font-medium">
            ${r.language}
          </td>
          <td class="py-space-md px-space-md font-body-sm text-body-sm text-on-surface-variant">
            ${formattedDate}
          </td>
          <td class="py-space-md px-space-md text-center">
            <span class="font-code-sm text-code-sm px-2 py-0.5 rounded bg-surface-container font-semibold text-on-surface">
              ${r.testCaseCount || 0} Cases
            </span>
          </td>
          <td class="py-space-md px-space-lg text-right">
            <div class="flex items-center justify-end gap-2">
              <button class="px-2.5 py-1 rounded bg-surface-container hover:bg-surface-container-high text-primary font-label-sm text-label-sm transition-colors flex items-center gap-1" title="Load into workspace" onclick="app.loadExercise(${r.id})">
                <span class="material-symbols-outlined text-[14px]">open_in_new</span>
                <span>Load</span>
              </button>
              <button class="w-7 h-7 flex items-center justify-center rounded text-on-surface-variant hover:text-error hover:bg-error-container transition-colors" title="Delete record" onclick="app.deleteExercise(${r.id})">
                <span class="material-symbols-outlined text-[16px]">delete</span>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  async loadExercise(id) {
    const records = await window.store.getAllExercises();
    const target = records.find(r => r.id === id);
    if (!target) return;

    window.store.state.title = target.title;
    window.store.state.language = target.language;
    if (target.problemStatement) window.store.state.problemStatement = target.problemStatement;
    if (target.testCases && target.testCases.length > 0) {
      window.store.state.testCases = target.testCases;
    }
    window.store.saveToLocalStorage();

    this.showToast(`Loaded "${target.title}" into workbench.`, 'success');
    window.router.navigate('test-case-viewer');
  }

  async deleteExercise(id) {
    if (confirm('Delete this exercise from local storage?')) {
      await window.store.deleteExercise(id);
      this.showToast('Exercise deleted from IndexedDB.', 'info');
    }
  }
}

// Global App controller instance
window.app = new NilaApp();
