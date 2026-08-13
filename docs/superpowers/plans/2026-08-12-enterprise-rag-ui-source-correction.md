# Enterprise RAG UI Source Correction Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the current same-layout theme implementation with three genuinely independent, responsive enterprise RAG experiences while keeping the existing APIs, authorization, routes, and default small-business selection.

**Architecture:** Page containers keep data fetching and domain actions. Each page delegates rendering to a theme-specific presentational component selected by `UiThemeVariant`. Shared controls such as login submission, chat input, citations, and the theme switcher remain reusable, while login, dashboard, navigation, and chat composition differ structurally per audience.

**Tech Stack:** Vue 3 Composition API, TypeScript, Pinia, Vue Router, Element Plus, SCSS, Node built-in test runner, Vite.

## Global Constraints

- The default theme is `small` and the selected theme persists through refresh.
- Large enterprise emphasizes governance, auditability, evidence, permissions, and dense control-center scanning.
- Growth enterprise emphasizes knowledge-building workflow, collaboration, adoption, and measurable efficiency.
- Small business emphasizes immediate asking, recent documents, direct-use answers, and avoids technical RAG terminology.
- Login action stays on the right at desktop widths; below 760px it becomes a single-column flow.
- Validate at 1920×1080, 1440×900, 1024×768, 768×1024, and 390×844 with no horizontal overflow.
- Existing API contracts, authentication, permissions, routing, and chat streaming behavior must not change.

---

### Task 1: UI contract regression tests

**Files:**
- Create: `tests/ui-theme-contract.test.mjs`
- Modify: `package.json`

**Interfaces:**
- Consumes: `UiThemeVariant` values `small | growth | enterprise`.
- Produces: `npm run test:ui` contract covering independent page views, default theme, switching persistence, and responsive CSS markers.

- [ ] **Step 1: Write failing tests** asserting that each of login, home, and chat imports three theme-specific components, that the default storage value is `small`, and that each theme component includes phone/tablet/desktop responsive rules.
- [ ] **Step 2: Run `npm run test:ui`** and verify it fails because the theme-specific components do not exist.
- [ ] **Step 3: Add only the test script** (`node --test tests/ui-theme-contract.test.mjs`) to `package.json`.
- [ ] **Step 4: Re-run and retain the expected RED result** before production edits.

### Task 2: Theme runtime and switching transition

**Files:**
- Modify: `src/stores/ui.ts`
- Modify: `src/App.vue`
- Modify: `src/components/layout/ThemeSwitcher.vue`
- Modify: `src/styles/variables.scss`
- Modify: `src/styles/index.scss`

**Interfaces:**
- Consumes: `UiThemeVariant` and local storage helper.
- Produces: `themeComponentMap`, persisted selection, global `data-ui-theme`, and a short mode-switch transition without reloading.

- [ ] **Step 1: Add contract assertions** for the root theme attribute and three labeled switch commands.
- [ ] **Step 2: Verify the new assertions fail.**
- [ ] **Step 3: Implement the root attribute, semantic tokens, focus states, and transition.**
- [ ] **Step 4: Run the UI contract tests.**

### Task 3: Three independent login experiences

**Files:**
- Create: `src/views/login/components/LoginAccessForm.vue`
- Create: `src/views/login/themes/SmallBusinessLogin.vue`
- Create: `src/views/login/themes/GrowthLogin.vue`
- Create: `src/views/login/themes/EnterpriseLogin.vue`
- Modify: `src/views/login/LoginView.vue`

**Interfaces:**
- `LoginAccessForm` consumes labels, optional organization block, loading state, and emits `submit` with username/password.
- Theme views consume the shared form props and emit the same submit event.
- `LoginView` owns API submission and selects a theme component by `uiStore.themeVariant`.

- [ ] **Step 1: Extend failing tests** to assert distinct structural signatures: `small-login__conversation`, `growth-login__workflow`, and `enterprise-login__trust-grid`.
- [ ] **Step 2: Verify the structural tests fail.**
- [ ] **Step 3: Implement the shared form without changing login API behavior.**
- [ ] **Step 4: Implement small-business full-height warm assistant composition.**
- [ ] **Step 5: Implement growth brand/workflow composition with a bright right login workspace.**
- [ ] **Step 6: Implement enterprise dark secure-access composition with organization and trust status.**
- [ ] **Step 7: Add responsive layouts at 1180px, 900px, 760px, and 480px.**
- [ ] **Step 8: Run UI contract tests and `npm run build`.**

### Task 4: Three independent dashboard experiences

**Files:**
- Create: `src/views/home/themes/SmallBusinessHome.vue`
- Create: `src/views/home/themes/GrowthHome.vue`
- Create: `src/views/home/themes/EnterpriseHome.vue`
- Modify: `src/views/home/HomeView.vue`
- Modify: `src/layouts/AppLayout.vue`
- Modify: `src/components/layout/AppHeader.vue`
- Modify: `src/components/layout/AppSidebar.vue`

**Interfaces:**
- Theme home views receive `displayName` and emit navigation intents.
- App layout exposes lightweight top navigation for small business and themed side navigation for growth/enterprise.

- [ ] **Step 1: Add failing tests** for ask-first small layout, knowledge journey growth layout, and governance control-tower enterprise layout.
- [ ] **Step 2: Verify the tests fail.**
- [ ] **Step 3: Implement each dashboard as an independent component with its approved information hierarchy.**
- [ ] **Step 4: Implement responsive navigation: full sidebar, collapsed rail, mobile top bar/drawer.**
- [ ] **Step 5: Run UI contract tests and build.**

### Task 5: Three independent knowledge-question experiences

**Files:**
- Create: `src/views/chat/themes/SmallBusinessChat.vue`
- Create: `src/views/chat/themes/GrowthChat.vue`
- Create: `src/views/chat/themes/EnterpriseChat.vue`
- Modify: `src/views/chat/ChatWorkbench.vue`
- Modify: `src/components/chat/SessionSidebar.vue`
- Modify: `src/components/chat/ChatMessageItem.vue`
- Modify: `src/components/chat/CitationList.vue`
- Modify: `src/components/chat/ChatInput.vue`

**Interfaces:**
- `ChatWorkbench` keeps API/SSE/session state and passes a stable presentation model to theme views.
- Theme views emit `send`, `select-session`, `create-session`, `select-space`, and `open-citation`.

- [ ] **Step 1: Add failing tests** for horizontal recent sessions in small, collaboration/source panel in growth, and three-column evidence/policy workbench in enterprise.
- [ ] **Step 2: Verify the tests fail.**
- [ ] **Step 3: Extract a presentation model from existing chat state without changing API calls.**
- [ ] **Step 4: Implement the three layouts and source language appropriate to each audience.**
- [ ] **Step 5: Add 1200px, 900px, 760px, and 480px behavior with no fixed-width overflow.**
- [ ] **Step 6: Run UI tests and build.**

### Task 6: Browser visual and responsive acceptance

**Files:**
- Modify only files that fail visual acceptance.

**Interfaces:**
- Consumes: local Vite app and browser viewport control.
- Produces: verified screenshots and DOM checks for all nine theme/page combinations.

- [ ] **Step 1: Start the local Vite server and open `/login`.**
- [ ] **Step 2: Verify all three login layouts and switching at five required viewport sizes.**
- [ ] **Step 3: Verify persisted selection after reload and restore `small`.**
- [ ] **Step 4: Verify authenticated home/chat routes when a usable local session exists; otherwise verify their component contracts and report the authentication limitation.**
- [ ] **Step 5: Check `document.documentElement.scrollWidth <= window.innerWidth` for every accessible page/viewport.**
- [ ] **Step 6: Run `npm run test:ui`, `npm run build`, and `git diff --check`.**

