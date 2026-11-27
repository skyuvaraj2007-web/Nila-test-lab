# Nila TestLab — Design System & UI Specification

> **Platform**: Nila TestLab  
> **Version**: v2.4.0 (Deterministic Educational Workbench)  
> **Source Project**: Google Stitch (`projects/6328331897120074462`)  
> **Target Audiences**: Computer Science Students, Academic Lab Instructors, Software Engineering Learners  
> **Core Architecture**: 100% Client-Side / Browser-Isolated (IndexedDB, WebWorker, WebAssembly)

---

## 1. Design Philosophy & Aesthetic Identity

Nila TestLab is an educational workbench engineered for software engineering rigor, test case generation, and algorithmic validation. Rather than adopting gamified or overly decorative flourishes, the aesthetic is anchored in **functional minimalism**, **developer-grade precision**, and **predictable utility**:

- **Low Cognitive Overhead**: Clean white/slate backgrounds with high-contrast text ensure comfort over extended laboratory sessions.
- **Deterministic Transparency**: Every test generation category, boundary condition, and constraint rule is exposed explicitly to the student.
- **IDE Refinement**: Precise 1px structural borders (`#E2E8F0`), monospaced code blocks (`JetBrains Mono`), and subtle elevations replicate high-end developer tools (VS Code, JetBrains IDEs).
- **Persistent Local Privacy**: Zero external sync, zero authentication overhead, all session data persisted locally via client-side IndexedDB.

---

## 2. Color System & Design Tokens

The system utilizes an expanded Material 3 / Tailwind palette fine-tuned with high-precision engineering accents.

### 2.1 Core Brand & Functional Palette

| Token Name | HEX Code | CSS Variable / Utility | Usage Description |
| :--- | :--- | :--- | :--- |
| **Canvas Base** | `#F8FAFC` / `#F7F9FF` | `bg-surface` | Cool slate-tinted background canvas reducing eye strain |
| **Surface Card** | `#FFFFFF` | `bg-surface-container-lowest` | Primary cards, editor panes, input wells, tabular data |
| **Surface Low** | `#EDF4FF` / `#F1F5F9` | `bg-surface-container-low` | Subtle input containers, category rows, secondary buttons |
| **Surface Mid** | `#E4EFFD` | `bg-surface-container` | Active navigation pill, badge backgrounds, pill chips |
| **Surface High** | `#DFE9F7` | `bg-surface-container-high` | Hover states, elevated tags, metric containers |
| **Surface Highest**| `#D9E3F1` | `bg-surface-container-highest` | Table header accents, borders, divider emphasis |
| **Primary Blue** | `#004AC6` / `#2563EB` | `bg-primary` / `bg-primary-container` | Primary actions, CTA buttons, active focus rings, brand glyph |
| **Primary Fixed**| `#DBE1FF` | `bg-primary-fixed` | Toggled button states, active pill selection indicators |
| **On Primary** | `#FFFFFF` | `text-on-primary` | Text and icons placed on primary blue elements |
| **Secondary Violet**| `#712AE2` / `#7C3AED`| `text-secondary` / `bg-secondary-container` | Logic rules, algorithmic invariants, assumptions tags |
| **Tertiary Teal** | `#006058` / `#0D9488` | `text-tertiary` / `bg-tertiary` | Verification badges, success timing metrics, AST status |
| **Success Emerald**| `#16A34A` / `#10B981` | `text-emerald-600` / `bg-emerald-100` | Passed test cases, active runner cluster, healthy pipeline |
| **Warning Amber** | `#EA8A24` / `#F59E0B` | `text-amber-600` / `bg-amber-100` | Edge case warnings, unhandled boundary conditions |
| **Error / Destructive**| `#BA1A1A` / `#E05252` | `text-error` / `bg-error-container` | Failed assertions, syntax errors, deletion actions |
| **Text Primary** | `#121C26` / `#17212B` | `text-on-surface` | High-contrast body text, headings, code labels |
| **Text Secondary**| `#434655` / `#64748B` | `text-on-surface-variant` | Subtitles, parameter constraints, metadata descriptors |
| **Text Muted / Outline**| `#737686` / `#94A3B8` | `text-outline` | Form placeholders, inactive icons, line numbers |
| **Border Neutral** | `#E2E8F0` / `#CBD5E1` | `border-[#E2E8F0]` / `border-[#CBD5E1]` | Crisp 1px container dividers, card boundaries, table rules |

---

## 3. Typography System

The interface pairs **Manrope** for structural headlines, **Inter** for dense UI controls and metadata, and **JetBrains Mono** for monospaced syntax, input/output data, and telemetry.

```
Headings & Display  : 'Manrope', -apple-system, sans-serif
Body & UI Controls  : 'Inter', -apple-system, sans-serif
Code & Test Data    : 'JetBrains Mono', monospace
```

### 3.1 Typographic Scale & Tokens

| Token | Family | Size | Weight | Line Height | Letter Spacing | Applied To |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `headline-xl` | Manrope | 36px | 700 (Bold) | 44px | -0.02em | History page title, Hero headings |
| `headline-xl-mobile`| Manrope | 28px | 700 (Bold) | 36px | -0.015em | Compact mobile headers |
| `headline-lg` | Manrope | 28px | 600 (SemiBold) | 36px | -0.015em | Screen titles (Question Analysis, Viewer) |
| `headline-lg-mobile`| Manrope | 22px | 600 (SemiBold) | 28px | -0.01em | Tablet/mobile section headings |
| `headline-md` | Manrope | 20px | 600 (SemiBold) | 26px | -0.01em | Workspace title, Card group headings |
| `headline-sm` | Manrope | 16px | 600 (SemiBold) | 22px | 0.0em | Section cards, Sidebar brand title |
| `body-lg` | Inter | 16px | 400 (Regular) | 24px | 0.0em | Narrative descriptions |
| `body-md` | Inter | 14px | 400 (Regular) | 20px | 0.0em | Default body, form inputs, tooltips |
| `body-sm` | Inter | 12px | 400 (Regular) | 16px | 0.01em | Help text, table explanations, footnotes |
| `label-md` | Inter | 13px | 500 (Medium) | 16px | 0.01em | Navigation items, button text, field labels |
| `label-sm` | Inter | 11px | 600 (SemiBold) | 14px | 0.04em | Section breadcrumbs, uppercase badges |
| `code-md` | JetBrains Mono | 13px | 400 (Regular) | 20px | 0.0em | Code editor, AST inputs, table values |
| `code-sm` | JetBrains Mono | 11px | 400/500 | 16px | 0.0em | Line numbers, telemetry pills, rule tags |

---

## 4. Spacing Scale, Radii & Shadows

### 4.1 Spacing Scale

- `space-xs`: `0.25rem` (4px) — badge gap, micro-margins, line offsets
- `space-sm`: `0.5rem` (8px) — button padding-y, card header padding, item spacing
- `space-md`: `1.0rem` (16px) — standard card padding, form grid gap
- `space-lg`: `1.5rem` (24px) — main layout gutters, top banner padding
- `space-xl`: `2.0rem` (32px) — page section vertical spacing

### 4.2 Border Radii

- `rounded-sm` / `DEFAULT`: `0.125rem` (2px) — micro badges, status dots
- `rounded`: `0.25rem` (4px) — standard buttons, form inputs, code tags, check/radio boxes
- `rounded-md`: `0.375rem` (6px) — dropdown menus, sub-panels
- `rounded-lg`: `0.5rem` (8px) — inner container wells, code gutters
- `rounded-xl`: `0.75rem` (12px) — primary workstation cards, modals, table containers
- `rounded-full`: `9999px` — status pills, toggle switches, ambient halos

### 4.3 Elevation & Shadows

- `shadow-sm`: `0 1px 2px 0 rgba(0, 0, 0, 0.05)` (used on standard white cards)
- `shadow-sidebar`: `0 1px 4px rgba(0, 0, 0, 0.03)` (left fixed sidebar)
- `shadow-header`: `0 1px 3px rgba(0, 0, 0, 0.02)` (top fixed header)
- `focus-ring`: `box-shadow: 0 0 0 2px #2563EB` (accessible, zero-blur focus outline)

---

## 5. Shell Navigation & Responsive Layout

```
+-----------------------------------------------------------------------------------------+
| [Aside w-60 fixed]  | [Header fixed top-0 left-60 right-0 h-14]                         |
|                     | Workbench > Workspace Session                        [Help (?)]   |
| [N] Nila TestLab    +-------------------------------------------------------------------+
|                     | [Main content pt-14 pl-60 min-h-screen]                           |
| > Dashboard         |                                                                   |
|   Lab Exercise      | Page Title / Command Bar                                          |
|   Question Analysis |                                                                   |
|   Test Case Gen     | +---------------------------------------------------------------+ |
|   Test Case Viewer  | |                                                               | |
|   Code Playground   | | Primary Interactive Cards & Workbenches                       | |
|   Test Execution    | |                                                               | |
|   History           | +---------------------------------------------------------------+ |
|   About             |                                                                   |
+-----------------------------------------------------------------------------------------+
```

### 5.1 Fixed Sidebar (`aside`)
- **Dimensions**: Fixed width `15rem` (240px / `w-60`), full viewport height `h-full`, `fixed left-0 top-0 z-50`.
- **Branding Header**: `h-14` (56px) flex container with 24px icon square (`bg-primary-container text-white font-bold font-code-sm` displaying `N`) + title `Nila TestLab` in `font-headline-sm`.
- **Navigation Links**:
  - `Dashboard` (`#dashboard`)
  - `Lab Exercise` (`#lab-exercise`)
  - `Question Analysis` (`#question-analysis`)
  - `Test Case Generator` (`#test-case-generator`)
  - `Test Case Viewer` (`#test-case-viewer`)
  - `Code Playground` (`#code-playground`)
  - `Test Execution` (`#test-execution`)
  - `History` (`#history`)
  - `About` (`#about`)
- **States**:
  - Active: `bg-surface-container text-primary font-semibold rounded`
  - Inactive: `text-on-surface-variant font-label-md hover:bg-surface-container-low hover:text-on-surface transition-colors`

### 5.2 Fixed Header (`header`)
- **Dimensions**: `fixed top-0 left-60 right-0 h-14 bg-surface-container-lowest z-40 px-space-lg`.
- **Breadcrumb**: Uppercase `Workbench` (`font-label-sm text-on-surface-variant`) + `chevron_right` icon + monospaced session label (`font-code-sm text-on-surface`).
- **Actions**: Documentation & Help icon button (`help_outline`, 20px).

### 5.3 Main Content Canvas
- **Padding & Offset**: `pl-60 pt-14 px-space-lg py-space-lg w-full min-h-screen bg-surface`.
- **Responsive Behavior**:
  - Desktop (>1024px): Full multi-column split views (e.g. 7-col code editor + 5-col STDIN/STDOUT).
  - Tablet (768px–1024px): Fluid reflow to stacked cards, preserving internal scrollbars and mono padding.
  - Mobile (<768px): Sidebar toggles off-canvas with hamburger trigger, single-column stacked forms, horizontal overflow enabled on test data matrices.

---

## 6. Component Library & Implementation Specifications

### 6.1 Buttons
- **Primary CTA**: `bg-primary-container text-on-primary hover:bg-primary px-space-md py-2 rounded font-label-md flex items-center gap-1.5 shadow-sm active:scale-[0.98]`.
- **Secondary / Surface**: `bg-surface-container-lowest border border-[#CBD5E1] text-on-surface hover:bg-surface-container-low px-space-sm py-1.5 rounded font-label-md`.
- **Ghost / Utility**: `text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low px-space-sm py-1.5 rounded font-label-md`.
- **Destructive**: `text-on-surface-variant hover:text-error hover:bg-[#FEF2F2] px-space-sm py-1.5 rounded font-label-md`.

### 6.2 Form Inputs & Textareas
- **Code Inputs & Problem Statements**: JetBrains Mono font, 1px border `#E2E8F0`, background `#F8FAFC`, active focus `#2563EB` ring with `#FFFFFF` background.
- **Selects**: Native dropdown with custom SVG `arrow_drop_down` / `expand_more` chevron, padded right 32px, `font-code-md` or `font-label-md`.
- **Steppers**: Number container with decrement button (`remove`), centered monospaced number field, and increment button (`add`).
- **Switches**: 32px × 16px rounded pill with 12px sliding white thumb (`peer-checked:translate-x-4`).

### 6.3 Badges & Chips
- **Category Rule Chips**: `font-code-sm px-1.5 py-0.5 rounded bg-surface-container text-on-surface-variant font-medium` (e.g. `rule: nominal_eval`).
- **Status Badges**:
  - PASS: `bg-emerald-100 text-emerald-700 font-label-sm font-semibold rounded px-2 py-0.5 inline-flex items-center gap-1`
  - FAIL: `bg-rose-100 text-rose-700 font-label-sm font-semibold rounded px-2 py-0.5 inline-flex items-center gap-1`
  - Active / Standby: `w-2 h-2 rounded-full animate-pulse` + monospaced descriptor.

### 6.4 Tables & Test Matrices
- Clean header strip in `#F8FAFC` (`bg-surface-container-low`) with uppercase `font-label-sm`.
- Rows with soft hover highlight `hover:bg-surface-container-low/40`.
- Monospaced inputs and outputs in rounded `#E4EFFD` capsules (`px-2 py-0.5 rounded bg-surface-container`).
- Action buttons: Copy (`content_copy`), Edit (`edit`), Delete (`delete`).

---

## 7. Complete Screen-by-Screen UI Design & Layout Inventory

### Screen 1: Dashboard (`#dashboard`)
- **Stitch ID**: `366502b4df4a47f8849b5a8ed101e867`
- **Purpose**: Welcoming workstation hub for rapid question pasting and AST analysis.
- **Header Elements**:
  - Title "Nila TestLab" with version badge `v2.4.0` in `font-code-sm`
  - Subtitle: "Generate programming test cases easily."
  - Quick Action CTA: "Create Test Cases" (`add_task` icon) focusing textarea.
- **Primary Input Card**:
  - Top Configuration Strip: Target Environment dropdown (`Python 3.11`, `C++ 20`, `Java 21`, `C17`, `Rust 1.75`, `Go 1.22`), Status indicator ("Ready for input" with green pulsing dot), Dynamic character counter (`0 chars`).
  - Textarea: 15-row monospaced question input with clean placeholder.
  - File & Action Toolbar:
    - PDF attachment input (`picture_as_pdf`)
    - Image attachment input (`image`)
    - Clear input button (`delete_sweep`)
    - Primary CTA: "Analyze Question" (`arrow_forward`) with spinner state simulation.
  - Operational Footer: "Direct AST Parsing Engine" telemetry indicator & "Auto-save draft: Active/Saved" state.

### Screen 2: Lab Exercise Input (`#lab-exercise`)
- **Stitch ID**: `b95170908fb946c48dfcc11845dcc6c8`
- **Purpose**: Full-form structured input for programming lab exercises with constraints.
- **Header Elements**:
  - Breadcrumb: `Workspace / Lab Configuration • Session #8042`
  - Title "Lab Exercise Input"
  - Subtitle: "Enter the exercise details and constraints to synthesize test cases."
  - Engine Tag: `Parser Engine: v2.4.0`
- **Form Layout (12-col grid)**:
  - 8-col: Exercise Title input (optional, e.g. "Dynamic Range Minimum Query with Updates")
  - 4-col: Target Language dropdown (required `*`)
  - 12-col: Problem Statement textarea (8 rows) with PDF/Image upload buttons and file pill badges (`#file-attachment-bar`)
  - 4-col: Input Format (`stdin`) textarea (4 rows)
  - 4-col: Output Format (`stdout`) textarea (4 rows)
  - 4-col: Constraints (`bounds`) textarea (4 rows, e.g. `1 <= N <= 10^5`)
- **Footer**: "Deterministic Rule Engine Ready" badge, "Clear" button, "Analyze Question" submit CTA.

### Screen 3: Question Analysis (`#question-analysis`)
- **Stitch ID**: `24425fe345484f6bba83d18f05e62819`
- **Purpose**: Review extracted parameters, detected variables, input/output specifications, and inferred assumptions.
- **Top Bar**:
  - Status Badge: `AST: PARSED` | `LAB EXERCISE #4092`
  - Title: "Question Analysis"
  - Subtitle: "Review extracted parameters and verified constraints from the submitted question."
  - Actions: "Edit Details" (`edit_note`) and "Proceed to Test Case Generator" (`arrow_forward`).
  - Advisory Notice: "If details are missing or ambiguous, correct them below before generating test cases. Deterministic Spec Check".
- **Dual Column Layout (8-col / 4-col)**:
  - **Left (8-col)**:
    - Problem Summary Card with inline view / editable textarea toggle.
    - Input Variables & Data Types Table: `nums` (`List[int]`, `len ∈ [1, 10⁵]`), `k` (`int`), `tolerance` (`float`, `ε = 10⁻⁵`) with inline edit action triggers.
    - Specifications Grid: Function Arguments signature (`maxAverageSubarray(nums: List[int], k: int)`) and Return Value specification (`double precision float`).
  - **Right (4-col)**:
    - Identified Algorithmic Pattern Card: `Array Iteration / Sliding Window` badge and narrative explanation.
    - Validated Constraints Card: 3 items with green checkmarks (`1 <= k <= nums.length <= 10⁵`, `-10⁴ <= nums[i] <= 10⁴`, `Max accumulator: 10⁹`).
    - Assumptions Requiring Confirmation Card: Interactive checkboxes ("Negative Sum Windows Allowed", "Strict Contiguity", "Single Element Boundary when k = 1").
- **Bottom Bar**: Context notice + secondary "Edit Details" + primary "Proceed to Test Case Generator".

### Screen 4: Test Case Generator (`#test-case-generator`)
- **Stitch ID**: `48f5786690074836bd3daa88c24c0da2`
- **Purpose**: Configure category rulesets, vector count steppers, seed, and generate test cases.
- **Top Bar**:
  - Badge: `Suite Orchestration`
  - Title: "Test Case Generator"
  - Subtitle: "Configure rule-based generation categories and test suite parameters."
  - Target Spec Tag: `Target Spec: K-Sum-Subarray.spec`
- **Categories & Sampling Bounds**:
  - Header with ruleset counter ("5 rulesets available") and "Deselect All / Select All" toggle.
  - 5 Interactive Category Rows with custom checkbox, rule tag, and numeric stepper:
    1. **Basic Test Cases** (`rule: nominal_eval`, default: 5)
    2. **Boundary Test Cases** (`rule: limit_constraints`, default: 4)
    3. **Edge Test Cases** (`rule: singularity_check`, default: 3)
    4. **Invalid Input Test Cases** (`rule: defensive_guard`, default: 2)
    5. **Random Test Cases** (`rule: pseudo_vector`, default: 6)
- **Controls & Param Bar**:
  - Live Total Output counter (`20 vectors`)
  - "Avoid Duplicate Cases" toggle switch
  - PRNG Seed input with randomized hex button (`0x7E3F1A`, `refresh` icon)
- **Action Footer**:
  - WebWorker sandbox isolation badge
  - "Generate Test Cases" primary button with bolt icon and simulated generation feedback.
- **Micro Specs Reference**: Active bounds banner with "Strict Typing" pill.

### Screen 5: Test Case Viewer (`#test-case-viewer`)
- **Stitch ID**: `37959f2a50eb419d939abbb1f65e66ac`
- **Purpose**: Filter, search, inspect, and export generated test vectors.
- **Top Bar**:
  - `Test Matrix • v2.4 Output Engine`
  - Title: "Test Case Viewer"
  - Subtitle: "Inspect, filter, and export generated test vectors. Review boundary coverage and assertion definitions."
  - "Preview Row Layout" toggle button for instant sample row inspection.
- **Toolbar**:
  - Search input with search icon (`Search test cases...`)
  - Category dropdown filter (`All Categories`, `Basic`, `Boundary`, `Edge`, `Invalid`, `Random`)
  - Export action group: "Export PDF" (red icon), "Export CSV" (blue icon), "Export Excel" (teal icon).
- **Matrix Table**:
  - Columns: Test Case ID, Category, Input, Expected Output, Explanation, Actions.
  - Empty State: Ambient folder icon, "No test cases generated yet", "Go to Generator" button.
  - Sample Row (toggled by preview): `TC_001_BND`, `Boundary`, `n = 0`, `return 1`, mathematical explanation, copy/edit/delete buttons.
- **Footer**: Live vector counter ("0 test vectors loaded" / "1 sample test vector loaded") & UTF-8 encoding indicator.

### Screen 6: Code Playground (`#code-playground`)
- **Stitch ID**: `0b0c0ea9953d4927becec563b1a67b0f`
- **Purpose**: Integrated scratchpad code editor with stdin/stdout execution console.
- **Top Bar**:
  - `Workspace / Runner • Ready`
  - Title: "Code Playground"
  - Language selector dropdown (Python 3.11, C++17, Java 21, C, Rust 1.75, Go 1.22, TypeScript 5.3)
  - Action buttons: "Clear Code" (`delete_outline`) and "Reset" (`restart_alt`).
- **Split Editor Layout (7-col / 5-col)**:
  - **Left (7-col Code Editor)**:
    - Window chrome with mock dot controls, active filename tab (`solution.cpp`), UTF-8 pill, cursor position (`Ln 1, Col 1`).
    - Synchronized line number gutter (`gutterNumbers`).
    - Full-height monospaced code textarea supporting tab indentation (`Tab` -> 2 spaces).
  - **Right (5-col Runner Terminal)**:
    - STDIN panel with textarea for standard input.
    - STDOUT panel with status badge (execution duration in ms), clear console button, empty placeholder state (`play_disabled`), and formatted pre output.
    - Bottom runner bar: "Local sandbox runner • Isolated container • 2.0s limit", "Run Code" primary CTA button with play icon and execution state.

### Screen 7: Test Execution (`#test-execution`)
- **Stitch ID**: `748278f3b0924aff8d0db0f1befe3e93`
- **Purpose**: Automated evaluation pipeline that runs student code against selected test cases.
- **Top Bar**:
  - `Verification Pipeline • Session #4092-ENG`
  - Title: "Test Execution"
  - Subtitle: "Execute student solutions against verified test cases in an isolated evaluation harness."
  - Cluster status badge: `Cluster: us-east-worker-04` (green pulse).
- **Security Notice Banner**: "Safe Isolated Execution Mode. Local WebWorker / WebAssembly sandbox active. v8-isolate 12.4.2".
- **Dual Section Layout (7-col / 5-col)**:
  - **Left (7-col Source)**:
    - Solution Source editor with runtime language dropdown, "Sync from Playground" button, "Reset" button, line number gutter, and monospaced code editor.
    - Resource envelope: `Memory limit: 128MB • CPU wall time: 2.0s` & character counter.
  - **Right (5-col Matrix Selection)**:
    - Test Matrix Selector with selection counter (`5 of 5 selected`).
    - Filter pills: "Select All", "Basic Only", "Boundary Only", "Edge Cases".
    - Scrollable checkbox list of test cases with category tags (TC-001 through TC-005).
    - Large "Run Test Cases" CTA button with play icon.
- **Results & Evaluation Section**:
  - 4 Live Metric Cards: Total Tests (5), Passed (emerald count), Failed (red count), Execution Wall Time (e.g. `14ms`).
  - Test Assertions & Evaluation Log table: Test ID, Status badge (`PASS` / `FAIL`), Input Parameters, Expected Output, Actual Output, Execution Error.
  - Standby state: "Ready for execution" placeholder with terminal icon.

### Screen 8: Local History (`#history`)
- **Stitch ID**: `dc612861b21c41e788ce1a11266eb67d`
- **Purpose**: Persistent client-side repository of saved exercises and test suites.
- **Top Bar**:
  - `INDEXED_DB // CLIENT_STORAGE`
  - Title: "Local History"
  - Subtitle: "Saved lab exercises stored locally in your browser IndexedDB. No login or cloud account required."
  - Telemetry Pill: IndexedDB badge with record counter (`0 Records`).
- **Interactive Control Station**:
  - Toolbar with search input, language filter dropdown, and "Clear History" button.
  - Data Table: Columns: Exercise Name, Language, Saved Date, Generated Cases, Actions.
  - Empty State: Ambient halo around folder icon, "No saved exercises yet", description, and "Start New Lab Exercise" CTA button.
  - Sandboxed footer note: "Client-side sandboxed: No external synchronization active".
- **Storage Notice Callout**: Clear reminder explaining that IndexedDB persists in the local browser and cache clearing erases it.

### Screen 9: About Platform (`#about`)
- **Stitch ID**: `f293ad68ad2b4374bae016eaf8552c15`
- **Purpose**: Documentation of rule-based synthesis architecture, supported compilers, and educational mission.
- **Top Bar**:
  - `System Specifications • Build v2.4.0`
  - Title: "About Nila TestLab"
  - Narrative overview highlighting deterministic synthesis without black-box AI dependencies.
  - Engine Integrity Badge: `Deterministic` with pulsing teal indicator.
- **Dual Grid Architecture**:
  - **Left (7-col)**: Rule-Based Test Generation principles:
    1. Deterministic Constraint Solving (mathematical invariants & interval bounds)
    2. AST Grammar Parsing (input parameter contracts & recursive definitions)
    3. Boundary Permutation Engine (combinatorial matrices for off-by-one, overflow, empty sets)
    - Standard Output Partitions pills: Basic, Boundary [Min/Max], Edge Cases, Defensive/Invalid, Deterministic PRNG.
  - **Right (5-col)**:
    - Supported Languages Grid: 18 compiler and runtime targets (C, C++, Java, Python, JavaScript, TypeScript, C#, Go, Rust, Kotlin, Swift, PHP, Ruby, Dart, R, SQL, Scala, Perl).
    - Technical Architecture Card: 100% Client-Side / Browser-First, Zero Authentication or Login, Local IndexedDB Storage.
- **Engineering Footer**: Runtime latency (0ms), engine specifications, and educational toolkit copyright.

---

## 8. Client-Side State & Storage Architecture

1. **Routing**: Hash-based single page application routing (`#dashboard`, `#lab-exercise`, `#question-analysis`, `#test-case-generator`, `#test-case-viewer`, `#code-playground`, `#test-execution`, `#history`, `#about`).
2. **Persistence**:
   - `indexedDB` database `NilaTestLabDB`, object store `saved_exercises`.
   - `localStorage` for active drafting, language preference, and PRNG seed retention.
3. **Execution Sandbox**:
   - Client-side isolated runner using WebWorkers and deterministic mock evaluation or Pyodide/WebAssembly.
4. **Export Engines**:
   - Client-side export handlers for CSV (RFC 4180), PDF (jsPDF/native print), and Excel (CSV-compatible or SheetJS).

---

*Authored for Nila TestLab — Faithful preservation of Google Stitch Design.*

