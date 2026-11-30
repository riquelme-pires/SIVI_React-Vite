# SIVI SmartProd lessons integration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Add the React lessons 13–20 to the existing SIVI prototype through a connected, responsive industrial-sales workflow.

**Architecture:** Keep React + Vite and the existing shell. `App` owns active view and shared demo data actions; a hook restores/saves browser data and loads the seed asynchronously; focused pages render connected demand, proposal, order, quality, and traceability records. Reusable status and loading components demonstrate SRP and async UX.

**Tech Stack:** Existing React 19, Vite 8, JavaScript, CSS, Node built-in tooling already in the project. No new dependencies.

**Spec:** `docs/superpowers/specs/2026-11-16-sivi-smartprod-integration-design.md`

## Global Constraints

- Use only fictional demonstration records, clearly labeled.
- Keep sales industrial workflow central; equipment is supplier-reported capability/evidence related to orders and quality.
- Do not imply a live API, telemetry, transaction, or backend. Mock async seed data locally.
- Persist the demo snapshot only in this browser using `localStorage`.
- Use supplied palette colors exactly: `#000000`, `#233D4D`, `#FE7F2D`, `#EAECF0`.
- Use supplied mascot files and retain accessible labels for images and statuses.
- Preserve current React/Vite setup and existing dependency set.

## Review Focus

- Invalid or unavailable `localStorage` must fall back to demo data and leave the app usable.
- Accepting a proposal twice must not create duplicate orders.
- A quality result must update only its linked lot/order and status.
- Missing or stale proposal/order/lot references must render a clear empty or unavailable state.
- Long labels and mobile widths must not create page-level horizontal overflow.

---

### Task 1: Brand shell and design tokens

**Files:**
- Create: `public/assets/head-mark.png`, `public/assets/full-character.png`, `public/assets/em-pe.png`
- Modify: `src/index.css`, `src/App.css`, `src/components/Header.jsx`, `src/components/Sidebar.jsx`, `index.html`

- [x] Copy all three supplied PNGs into `public/assets/` with stable names.
- [x] Replace old palette tokens with the exact supplied colors and revise app header/brand/sidebar styles around the fox mark.
- [x] Ensure the document metadata names the SIVI industrial-sales system and uses the navy theme color.

### Task 2: Shared domain data and lesson infrastructure

**Files:**
- Create: `src/data/demoData.js`, `src/services/siviApi.js`, `src/hooks/useSiviData.js`, `src/components/StatusBadge.jsx`, `src/components/LoadingSpinner.jsx`

**Interfaces:**
- `loadDemoData()` asynchronously returns an isolated copy of the initial demand, proposal, order, inspection, and supplier-resource data.
- `useSiviData()` returns `{ data, setData, loading, error, reload }`; it restores valid saved data, falls back safely, and persists changes after hydration.
- `StatusBadge({ status, tone })` always renders the status text.

- [x] Define linked, fictional seed records with stable IDs and valid demand/proposal/order/lot references.
- [x] Implement async loading with try/catch/finally-compatible loading and retry behavior; do not make a network request.
- [x] Implement guarded browser storage restore/save and effect-based critical-alert document title.
- [x] Implement reusable textual status and loading UI.

### Task 3: Commercial workflow views and shared actions

**Files:**
- Create: `src/components/pages/OverviewPage.jsx`, `src/components/pages/DemandsPage.jsx`, `src/components/pages/ProposalsPage.jsx`, `src/components/pages/OrdersPage.jsx`, `src/components/pages/QualityPage.jsx`, `src/components/pages/TraceabilityPage.jsx`
- Create: `src/domain/siviActions.js`
- Modify: `src/App.jsx`, `src/components/Sidebar.jsx`

**Interfaces:**
- `siviActions` exports pure immutable actions for demand creation, proposal creation/acceptance, supplier-reported order stage changes, inspection creation, and resource status updates.
- Each page accepts the records it displays and explicit callbacks for mutations; IDs link records across pages.

- [x] Build controlled forms for demand, proposal, inspection/lot, and supplier capability/resource entry with basic required-field checks.
- [x] Allow proposal acceptance exactly once and create the linked order and lot reference.
- [x] Allow order stage updates and inspection result recording with updates scoped to linked records.
- [x] Render traceability from linked record events and derive overview counts from shared data.
- [x] Replace anchor-only menu with accessible buttons that switch active views without reload.

### Task 4: Visual integration, responsive states, and project notes

**Files:**
- Modify: `src/App.css`, `README.md`
- Revisit: all pages and shared components from Tasks 1–3

- [x] Add responsive layouts, focus-visible states, empty/loading/error states, and consistent status labels.
- [x] Use the fox head in the header, full mascot on overview, and standing mascot in appropriate loading/empty feedback.
- [x] Confirm all six views remain tied to SIVI's demand-to-delivery commercial journey and keep demo disclosures visible.
- [x] Update README with the local demo scope, navigation flow, persistence key behavior, and `npm run dev` instructions.
- [x] Run `npm run build` and `npm run lint`; inspect and resolve any failures.


### Task 5: Demo session and supplier matching

**Files:**
- Create: src/hooks/useDemoSession.js, src/data/suppliers.js, src/domain/supplierMatching.js, src/domain/scopeSiviData.js, src/components/LoginPage.jsx, src/components/pages/SuppliersPage.jsx
- Modify: src/App.jsx, src/components/Header.jsx, src/components/Sidebar.jsx, src/components/pages/OverviewPage.jsx, src/components/pages/DemandsPage.jsx, src/components/pages/ProposalsPage.jsx, src/components/pages/OrdersPage.jsx, src/components/pages/QualityPage.jsx, src/App.css, README.md, tests/sivi-dashboard.test.mjs

- [x] Add a local-only sign-in flow that stores demo name, company, and buyer/supplier profile in sivi-demo-session-v1; do not collect or store a password.
- [x] Add transparent keyword-based supplier matching and a role-aware Fornecedores/Oportunidades view.
- [x] Scope records and actions by demo company/profile; expose proposal acceptance to buyers and proposal creation/order reporting to suppliers.
- [x] Add session switching/logout, document the demo limits, and keep responsive layouts.
- [x] Run npm run build and npm run lint; expected: successful build and no lint warnings.

