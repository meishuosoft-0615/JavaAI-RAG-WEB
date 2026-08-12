# Enterprise RAG UI Prototypes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a unified review entry and nine standalone HTML prototype pages for large, medium, and small enterprise RAG experiences, with edition-specific theme tokens, lightweight interactions, responsive layouts, and automated structural verification.

**Architecture:** Keep the prototype isolated under `ui-prototypes/` so the existing Vue application remains untouched. Each edition owns a `theme.css` shared by its login, dashboard, and chat pages; `shared/review.css` supplies only cross-edition resets and review controls, while `shared/review.js` provides presentation-only interactions through `data-*` attributes. A Node script using only built-in modules verifies file presence, links, theme contracts, semantic metadata, and interaction hooks.

**Tech Stack:** HTML5, CSS custom properties, responsive CSS Grid/Flexbox, vanilla JavaScript ES modules, Node.js built-in `fs/path/assert`, existing repository Git workflow.

## Global Constraints

- Do not modify existing Vue routes, components, stores, APIs, authentication, or global styles.
- Do not add npm dependencies or connect to backend APIs.
- Create exactly one review entry and nine standalone prototype pages.
- Every edition must use a distinct information architecture, not one shared layout with different colors.
- Put login forms on the right and edition value narratives on the left at desktop widths.
- Use real Chinese business content and visible source citations; do not use lorem ipsum or meaningless filler cards.
- Keep all edition colors in its `theme.css`; page markup must not contain hex, RGB, HSL, or named brand colors.
- Support desktop review at 1280–1440px, collapse auxiliary columns below 900px, and preserve core actions at 620px and below.
- Use semantic HTML and visible focus states; status meaning must include text or icons in addition to color.
- Presentation interactions do not persist state and must not call network APIs, local storage, or session storage.
- The current repository validation gate remains `pnpm build`; prototype validation adds `node ui-prototypes/verify-prototypes.mjs`.

---

## File Map

| File | Responsibility |
|---|---|
| `ui-prototypes/index.html` | Review landing page with edition summaries, page links, and comparison guidance. |
| `ui-prototypes/shared/review.css` | Reset, typography fallback, focus styles, review toolbar, common browser-window frame, responsive review entry. |
| `ui-prototypes/shared/review.js` | Contrast preview, password visibility, active option/session/filter state, source drawer, and simulated send feedback. |
| `ui-prototypes/verify-prototypes.mjs` | Built-in Node checks for files, links, metadata, theme tokens, prohibited inline colors, and interaction hooks. |
| `ui-prototypes/enterprise/theme.css` | Large-enterprise deep navy/cyan tokens and layouts for control tower, governance dashboard, and three-column evidence workspace. |
| `ui-prototypes/enterprise/login.html` | Organization/SSO-focused secure login. |
| `ui-prototypes/enterprise/dashboard.html` | Knowledge governance command center. |
| `ui-prototypes/enterprise/chat.html` | Strict-citation analysis workspace with evidence chain. |
| `ui-prototypes/growth/theme.css` | Growth-edition navy/teal/blue tokens and layouts for knowledge-building operations. |
| `ui-prototypes/growth/login.html` | Workflow narrative on the left and standard team login on the right. |
| `ui-prototypes/growth/dashboard.html` | Knowledge-building journey, adoption, results, and team actions. |
| `ui-prototypes/growth/chat.html` | Collaborative answer room with sources and member comments. |
| `ui-prototypes/small-business/theme.css` | Small-business cream/coral/violet tokens and lightweight assistant layouts. |
| `ui-prototypes/small-business/login.html` | Real question/answer value demo and simple login. |
| `ui-prototypes/small-business/dashboard.html` | Ask-first home with recent sources and upload entry. |
| `ui-prototypes/small-business/chat.html` | Natural conversation with inline citations and optional source drawer. |

---

### Task 1: Build the review foundation and automated contract

**Files:**
- Create: `ui-prototypes/verify-prototypes.mjs`
- Create: `ui-prototypes/shared/review.css`
- Create: `ui-prototypes/shared/review.js`
- Create: `ui-prototypes/index.html`

**Interfaces:**
- Consumes: No earlier task output.
- Produces: `window.PrototypeReview` with `init(root = document): void`; shared attributes `data-contrast-toggle`, `data-password-toggle`, `data-select-group`, `data-select-option`, `data-source-toggle`, and `data-send-demo`; shared CSS classes `.review-toolbar`, `.review-back`, `.review-switch`, `.prototype-shell`, and `.sr-only`.

- [ ] **Step 1: Write the failing foundation verifier**

Create `ui-prototypes/verify-prototypes.mjs` with the initial shared-file contract:

```js
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const requiredFiles = [
  'index.html',
  'shared/review.css',
  'shared/review.js',
];

for (const file of requiredFiles) {
  assert.ok(existsSync(join(root, file)), `Missing ${file}`);
}

const indexHtml = readFileSync(join(root, 'index.html'), 'utf8');
assert.match(indexHtml, /<html lang="zh-CN">/);
assert.match(indexHtml, /<meta name="viewport"/);
assert.match(indexHtml, /data-contrast-toggle/);
assert.match(indexHtml, /shared\/review\.css/);
assert.match(indexHtml, /shared\/review\.js/);

console.log(`Verified ${requiredFiles.length} prototype foundation files.`);
```

- [ ] **Step 2: Run the verifier and confirm the expected failure**

Run:

```bash
node ui-prototypes/verify-prototypes.mjs
```

Expected: FAIL with `Missing index.html` because the review files do not exist yet.

- [ ] **Step 3: Implement shared review styles**

Create `ui-prototypes/shared/review.css` with the exact shared scope below. Keep edition colors out of this file.

```css
* { box-sizing: border-box; }
html { color-scheme: light; }
body { min-width: 320px; margin: 0; font-family: Inter, "PingFang SC", "Microsoft YaHei", Arial, sans-serif; }
button, input { font: inherit; }
a { color: inherit; text-decoration: none; }
button, a, input { outline-offset: 3px; }
button:focus-visible, a:focus-visible, input:focus-visible { outline: 3px solid currentColor; }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; }
.review-toolbar { display: flex; min-height: 44px; align-items: center; justify-content: space-between; gap: 12px; padding: 7px 16px; border-bottom: 1px solid var(--color-border); background: var(--color-bg-panel); color: var(--color-text-secondary); }
.review-toolbar__group { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.review-back, .review-switch { border: 1px solid var(--color-border); border-radius: 8px; padding: 6px 9px; background: transparent; color: inherit; cursor: pointer; }
.review-switch[aria-pressed="true"] { background: var(--color-brand-primary); color: var(--color-on-brand); }
.prototype-shell { min-height: calc(100vh - 44px); }
[hidden] { display: none !important; }
@media (max-width: 620px) { .review-toolbar { align-items: flex-start; flex-direction: column; } }
```

- [ ] **Step 4: Implement shared presentation interactions**

Create `ui-prototypes/shared/review.js`:

```js
function bindContrast(root) {
  root.querySelectorAll('[data-contrast-toggle]').forEach((button) => {
    button.addEventListener('click', () => {
      const active = document.documentElement.toggleAttribute('data-high-contrast');
      button.setAttribute('aria-pressed', String(active));
    });
  });
}

function bindPassword(root) {
  root.querySelectorAll('[data-password-toggle]').forEach((button) => {
    button.addEventListener('click', () => {
      const input = document.getElementById(button.dataset.passwordToggle);
      if (!(input instanceof HTMLInputElement)) return;
      input.type = input.type === 'password' ? 'text' : 'password';
      button.textContent = input.type === 'password' ? '显示' : '隐藏';
    });
  });
}

function bindSelections(root) {
  root.querySelectorAll('[data-select-group]').forEach((group) => {
    group.querySelectorAll('[data-select-option]').forEach((option) => {
      option.addEventListener('click', () => {
        group.querySelectorAll('[data-select-option]').forEach((item) => item.setAttribute('aria-pressed', 'false'));
        option.setAttribute('aria-pressed', 'true');
      });
    });
  });
}

function bindSourceDrawer(root) {
  root.querySelectorAll('[data-source-toggle]').forEach((button) => {
    button.addEventListener('click', () => {
      const target = document.getElementById(button.dataset.sourceToggle);
      if (!target) return;
      target.hidden = !target.hidden;
      button.setAttribute('aria-expanded', String(!target.hidden));
    });
  });
}

function bindSendDemo(root) {
  root.querySelectorAll('[data-send-demo]').forEach((button) => {
    button.addEventListener('click', () => {
      const status = document.getElementById(button.dataset.sendDemo);
      if (!status) return;
      status.textContent = '原型演示：问题已加入对话';
      status.hidden = false;
    });
  });
}

export function init(root = document) {
  bindContrast(root);
  bindPassword(root);
  bindSelections(root);
  bindSourceDrawer(root);
  bindSendDemo(root);
}

window.PrototypeReview = { init };
init();
```

- [ ] **Step 5: Implement the review entry**

Create `ui-prototypes/index.html` as a complete document with:

- `<html lang="zh-CN">`, UTF-8 charset, viewport metadata, and title `企业 RAG 三版 UI 评审入口`.
- Imports for `shared/review.css` and `shared/review.js` using relative paths.
- A review toolbar containing the title, review guidance, and a `data-contrast-toggle` button.
- Three edition sections with the exact names `可信智能控制塔`, `知识运营增长台`, and `AI 知识搭档`.
- Each edition section must explain the target organization and link to `login.html`, `dashboard.html`, and `chat.html` in that edition directory.
- A footer note stating `静态评审原型，不连接真实业务数据`.

Use this link contract:

```html
<nav aria-label="大型企业版页面">
  <a href="enterprise/login.html">登录页</a>
  <a href="enterprise/dashboard.html">工作台首页</a>
  <a href="enterprise/chat.html">知识问答页</a>
</nav>
```

- [ ] **Step 6: Run the foundation verifier**

Run:

```bash
node ui-prototypes/verify-prototypes.mjs
```

Expected: PASS with `Verified 3 prototype foundation files.`

- [ ] **Step 7: Commit the review foundation**

```bash
git add ui-prototypes/index.html ui-prototypes/shared ui-prototypes/verify-prototypes.mjs
git commit -m "feat: add rag ui prototype review foundation"
```

---

### Task 2: Implement the large-enterprise control tower

**Files:**
- Modify: `ui-prototypes/verify-prototypes.mjs`
- Create: `ui-prototypes/enterprise/theme.css`
- Create: `ui-prototypes/enterprise/login.html`
- Create: `ui-prototypes/enterprise/dashboard.html`
- Create: `ui-prototypes/enterprise/chat.html`

**Interfaces:**
- Consumes: `../shared/review.css`, `../shared/review.js`, `window.PrototypeReview`, and the shared review `data-*` attributes from Task 1.
- Produces: large-enterprise semantic regions `.enterprise-login`, `.governance-dashboard`, `.evidence-workspace`; theme tokens required by the verifier.

- [ ] **Step 1: Extend the verifier with the enterprise contract**

Append these required files and checks to `verify-prototypes.mjs`:

```js
const enterpriseFiles = [
  'enterprise/theme.css',
  'enterprise/login.html',
  'enterprise/dashboard.html',
  'enterprise/chat.html',
];

for (const file of enterpriseFiles) {
  assert.ok(existsSync(join(root, file)), `Missing ${file}`);
}

const enterpriseTheme = readFileSync(join(root, 'enterprise/theme.css'), 'utf8');
for (const token of ['--color-brand-primary', '--color-brand-secondary', '--color-bg-page', '--color-bg-panel', '--color-bg-navigation', '--color-text-primary', '--color-text-secondary', '--color-border', '--gradient-brand']) {
  assert.match(enterpriseTheme, new RegExp(`${token}\\s*:`), `Enterprise theme missing ${token}`);
}

for (const page of enterpriseFiles.filter((file) => file.endsWith('.html'))) {
  const html = readFileSync(join(root, page), 'utf8');
  assert.match(html, /\.\/theme\.css/);
  assert.match(html, /\.\.\/shared\/review\.css/);
  assert.match(html, /\.\.\/shared\/review\.js/);
  assert.doesNotMatch(html, /#[0-9a-fA-F]{3,8}|rgba?\(|hsla?\(/, `${page} contains inline colors`);
}
```

- [ ] **Step 2: Run the verifier and confirm the enterprise failure**

Run `node ui-prototypes/verify-prototypes.mjs`.

Expected: FAIL with `Missing enterprise/theme.css`.

- [ ] **Step 3: Create the enterprise theme contract**

Create `ui-prototypes/enterprise/theme.css` beginning with these values:

```css
:root {
  --color-brand-primary: #40c9ff;
  --color-brand-secondary: #1f6feb;
  --color-on-brand: #04111d;
  --color-bg-page: #071321;
  --color-bg-panel: #0a1928;
  --color-bg-navigation: #07111d;
  --color-text-primary: #e6f0fb;
  --color-text-secondary: #8ca2b8;
  --color-border: #1d354d;
  --color-success: #58c99b;
  --color-warning: #e4ad54;
  --color-danger: #e36f76;
  --gradient-brand: linear-gradient(140deg, #071321, #0d2840 58%, #0a3c4d);
  --shadow-panel: 0 20px 55px rgb(0 0 0 / 28%);
}

:root[data-high-contrast] {
  --color-text-secondary: #c7d7e7;
  --color-border: #52718f;
}
```

In the same file, implement three separate page layouts:

- `.enterprise-login`: two columns, trust narrative left, secure login right; stack below 760px.
- `.governance-dashboard`: 220px governance navigation, dashboard content, four KPI cards, trend panel, risk panel; collapse navigation below 760px.
- `.evidence-workspace`: 190px session rail, flexible answer region, 270px evidence rail; hide evidence rail below 1000px and session rail below 700px.

- [ ] **Step 4: Create the enterprise login page**

Create a complete `login.html` with:

- Review toolbar linking back to `../index.html` and to the other two enterprise pages.
- Trust narrative headed `让每一次回答都有据可循`.
- Capability labels `全链路审计`, `细粒度权限`, and `质量闭环`.
- A semantic `<form>` with organization `<select>`, account input, password input `id="enterprise-password"`, password button `data-password-toggle="enterprise-password"`, and SSO secondary button.
- Visible note `连接已加密 · 登录行为将被审计 · 数据不会离开组织权限边界`.

- [ ] **Step 5: Create the enterprise dashboard page**

Create `dashboard.html` with the approved command-center structure:

```html
<main class="governance-dashboard">
  <aside aria-label="治理导航">...</aside>
  <section aria-labelledby="governance-title">
    <header>...</header>
    <div class="metric-grid">...</div>
    <div class="governance-grid">
      <section aria-label="知识服务调用趋势">...</section>
      <section aria-label="治理风险雷达">...</section>
    </div>
  </section>
</main>
```

Use the approved values `12,480`, `96.8%`, `42 / 46`, and `7`. Add a `data-select-group` time filter with `今日`, `近 7 日`, and `近 30 日`. Risk items must include severity text as well as color.

- [ ] **Step 6: Create the enterprise evidence workspace**

Create `chat.html` with:

- Left region: current knowledge domain and recent sessions.
- Center: the approved data-cross-border comparison question, a structured comparison table, execution advice, and composer button `data-send-demo="enterprise-send-status"`.
- Right: three source cards, `综合可信度 96%`, and policy checks for permission, freshness, and sensitive information.
- Send status element `<p id="enterprise-send-status" role="status" hidden></p>`.
- No collapsed source drawer; evidence remains a first-class desktop column.

- [ ] **Step 7: Verify enterprise pages**

Run:

```bash
node ui-prototypes/verify-prototypes.mjs
```

Expected: PASS and no `enterprise/*.html contains inline colors` failure.

- [ ] **Step 8: Commit the enterprise edition**

```bash
git add ui-prototypes/enterprise ui-prototypes/verify-prototypes.mjs
git commit -m "feat: add enterprise rag control tower prototypes"
```

---

### Task 3: Implement the growth-enterprise operations experience

**Files:**
- Modify: `ui-prototypes/verify-prototypes.mjs`
- Create: `ui-prototypes/growth/theme.css`
- Create: `ui-prototypes/growth/login.html`
- Create: `ui-prototypes/growth/dashboard.html`
- Create: `ui-prototypes/growth/chat.html`

**Interfaces:**
- Consumes: shared review assets and interaction attributes from Task 1.
- Produces: `.growth-login`, `.growth-dashboard`, `.collaboration-workspace`; uses the approved navy/teal/blue semantic palette.

- [ ] **Step 1: Extend the verifier with the growth contract**

Refactor the edition assertions into the complete reusable contract below, then call it for both the already-built enterprise edition and the new growth edition:

```js
const requiredThemeTokens = [
  '--color-brand-primary',
  '--color-brand-secondary',
  '--color-bg-page',
  '--color-bg-panel',
  '--color-bg-navigation',
  '--color-text-primary',
  '--color-text-secondary',
  '--color-border',
  '--gradient-brand',
];

function verifyEdition(edition, pages) {
  const themeFile = `${edition}/theme.css`;
  assert.ok(existsSync(join(root, themeFile)), `Missing ${themeFile}`);
  const theme = readFileSync(join(root, themeFile), 'utf8');
  for (const token of requiredThemeTokens) {
    assert.match(theme, new RegExp(`${token}\\s*:`), `${edition} theme missing ${token}`);
  }
  for (const page of pages) {
    const file = `${edition}/${page}`;
    assert.ok(existsSync(join(root, file)), `Missing ${file}`);
    const html = readFileSync(join(root, file), 'utf8');
    assert.match(html, /\.\/theme\.css/);
    assert.match(html, /\.\.\/shared\/review\.css/);
    assert.match(html, /\.\.\/shared\/review\.js/);
    assert.doesNotMatch(html, /#[0-9a-fA-F]{3,8}|rgba?\(|hsla?\(/, `${file} contains inline colors`);
  }
}

verifyEdition('enterprise', ['login.html', 'dashboard.html', 'chat.html']);
verifyEdition('growth', ['login.html', 'dashboard.html', 'chat.html']);
```

- [ ] **Step 2: Run the verifier and confirm the growth failure**

Run `node ui-prototypes/verify-prototypes.mjs`.

Expected: FAIL with `Missing growth/theme.css` or equivalent missing-file assertion.

- [ ] **Step 3: Create the growth theme**

Start `growth/theme.css` with:

```css
:root {
  --color-brand-primary: #315bea;
  --color-brand-secondary: #38c68a;
  --color-on-brand: #ffffff;
  --color-bg-page: #f4f7fb;
  --color-bg-panel: #ffffff;
  --color-bg-navigation: #102846;
  --color-text-primary: #172b49;
  --color-text-secondary: #74859a;
  --color-border: #dce5ef;
  --color-success: #38a879;
  --color-warning: #d99735;
  --color-danger: #d85b62;
  --gradient-brand: linear-gradient(120deg, #17365f, #245988 62%, #176a68);
  --shadow-panel: 0 12px 30px rgb(32 61 100 / 10%);
}

:root[data-high-contrast] {
  --color-text-secondary: #40536d;
  --color-border: #8c9cb0;
}
```

Implement `.growth-login` with a narrative-left/form-right split, `.growth-dashboard` with a 195px brand navigation and bright work area, and `.collaboration-workspace` with a 205px knowledge-space rail, answer canvas, and 230px collaboration/source panel.

- [ ] **Step 4: Create the growth login page**

Use the approved heading `让团队知识流动起来` and the exact three-step workflow `汇集资料`, `组织知识`, `智能问答`. Put the login form on the right with `id="growth-password"` and `data-password-toggle="growth-password"`. Include `免费创建` and enterprise SSO actions.

- [ ] **Step 5: Create the growth dashboard page**

Use the unified brand shell and include:

- Welcome statement for `林薇` and `本周团队节省查找时间 126 小时`.
- Three knowledge journey cards with progress `82%`, `64%`, and `47%`.
- Team adoption values for product, customer success, and sales.
- Actionable tasks: review new files, handle low-score answers, and acknowledge FAQ updates.
- Navigation labels `工作台`, `智能问答`, `知识空间`, `文档与资料`, `质量优化`, and `团队成员`.

- [ ] **Step 6: Create the growth collaboration workspace**

Use the approved customer-success question and checklist. Include:

- Knowledge-space/session rail.
- Quick prompt buttons inside a `data-select-group`.
- Answer card with four responsibility checklist items and two source pills.
- Team comment from `周然`.
- Composer with `data-send-demo="growth-send-status"` and a matching live status element.

- [ ] **Step 7: Verify growth pages**

Run `node ui-prototypes/verify-prototypes.mjs`.

Expected: PASS with enterprise and growth contracts both satisfied.

- [ ] **Step 8: Commit the growth edition**

```bash
git add ui-prototypes/growth ui-prototypes/verify-prototypes.mjs
git commit -m "feat: add growth rag operations prototypes"
```

---

### Task 4: Implement the small-business AI companion

**Files:**
- Modify: `ui-prototypes/verify-prototypes.mjs`
- Create: `ui-prototypes/small-business/theme.css`
- Create: `ui-prototypes/small-business/login.html`
- Create: `ui-prototypes/small-business/dashboard.html`
- Create: `ui-prototypes/small-business/chat.html`

**Interfaces:**
- Consumes: shared review assets and interactions from Task 1.
- Produces: `.small-login`, `.ask-first-home`, `.natural-chat`; uses the approved cream/coral/violet theme without governance terminology.

- [ ] **Step 1: Extend the verifier with small-business and terminology contracts**

Call the existing edition helper:

```js
verifyEdition('small-business', ['login.html', 'dashboard.html', 'chat.html']);

for (const page of ['login.html', 'dashboard.html', 'chat.html']) {
  const html = readFileSync(join(root, 'small-business', page), 'utf8');
  assert.doesNotMatch(html, />[^<]*(RAG|召回率|向量索引|切片策略)[^<]*</, `small-business/${page} exposes technical terminology`);
}
```

- [ ] **Step 2: Run the verifier and confirm the small-business failure**

Run `node ui-prototypes/verify-prototypes.mjs`.

Expected: FAIL with `Missing small-business/theme.css` or equivalent missing-file assertion.

- [ ] **Step 3: Create the small-business theme**

Start `small-business/theme.css` with:

```css
:root {
  --color-brand-primary: #ef7d5d;
  --color-brand-secondary: #7166e8;
  --color-on-brand: #ffffff;
  --color-bg-page: #fbf7f2;
  --color-bg-panel: #fffdfb;
  --color-bg-navigation: #fffaf6;
  --color-text-primary: #30283a;
  --color-text-secondary: #7c7186;
  --color-border: #e9e0dc;
  --color-success: #4da989;
  --color-warning: #c98736;
  --color-danger: #cc5967;
  --gradient-brand: linear-gradient(125deg, #ef7d5d, #e66976 45%, #7166e8);
  --shadow-panel: 0 12px 30px rgb(84 54 73 / 10%);
}

:root[data-high-contrast] {
  --color-text-secondary: #514758;
  --color-border: #9b8d94;
}
```

Implement `.small-login` with value demo and login split, `.ask-first-home` with top navigation and central prompt, and `.natural-chat` with horizontal recent sessions, centered conversation, and optional source drawer.

- [ ] **Step 4: Create the small-business login page**

Use brand name `Knowy 知小助`, heading `把资料交给我，答案马上就来`, and a visible example question about basic/professional product versions. Keep the form on the right with account, password, `data-password-toggle="small-password"`, and `开始工作` action.

- [ ] **Step 5: Create the ask-first home page**

Do not add a management sidebar. Include:

- Top navigation `首页`, `问一问`, `我的资料`, `团队`.
- Central question box headed `早上好，叶澜，今天想解决什么？`.
- Quick prompts for customer replies, product comparison, onboarding checklist, and service process.
- Recent knowledge groups `产品与定价`, `客户服务手册`, and `团队制度与培训`.
- Upload area with natural-language support text and one duplicate-content suggestion.

- [ ] **Step 6: Create the natural chat page**

Include:

- Horizontal recent-session strip instead of a permanent management sidebar.
- The approved 15-person team/CRM product-version question.
- A directly reusable customer reply.
- Inline source pills and an optional source drawer `id="small-source-drawer"` controlled by `data-source-toggle="small-source-drawer"` with `aria-expanded="true"`.
- Composer `data-send-demo="small-send-status"` and matching live status element.
- Source relevance copy `与答案高度相关`; do not display retrieval scores or vector terminology.

- [ ] **Step 7: Verify small-business pages**

Run `node ui-prototypes/verify-prototypes.mjs`.

Expected: PASS with no prohibited-terminology failures.

- [ ] **Step 8: Commit the small-business edition**

```bash
git add ui-prototypes/small-business ui-prototypes/verify-prototypes.mjs
git commit -m "feat: add small business ai companion prototypes"
```

---

### Task 5: Complete link, interaction, responsive, and project validation

**Files:**
- Modify: `ui-prototypes/verify-prototypes.mjs`
- Modify only if verification finds a defect: `ui-prototypes/index.html`
- Modify only if verification finds a defect: `ui-prototypes/shared/review.css`
- Modify only if verification finds a defect: `ui-prototypes/shared/review.js`
- Modify only if verification finds a defect: `ui-prototypes/*/theme.css`
- Modify only if verification finds a defect: `ui-prototypes/*/*.html`

**Interfaces:**
- Consumes: all artifacts from Tasks 1–4.
- Produces: final verified static review package with no broken local links and functioning presentation controls.

- [ ] **Step 1: Add complete-document and local-link checks**

Append this final verification logic:

```js
const htmlFiles = [
  'index.html',
  'enterprise/login.html', 'enterprise/dashboard.html', 'enterprise/chat.html',
  'growth/login.html', 'growth/dashboard.html', 'growth/chat.html',
  'small-business/login.html', 'small-business/dashboard.html', 'small-business/chat.html',
];

for (const file of htmlFiles) {
  const absolute = join(root, file);
  const html = readFileSync(absolute, 'utf8');
  assert.match(html, /<!doctype html>/i, `${file} is not a complete document`);
  assert.match(html, /<html lang="zh-CN">/, `${file} has no Chinese language declaration`);
  assert.match(html, /<meta charset="UTF-8"\s*\/?>/i, `${file} has no UTF-8 declaration`);
  assert.match(html, /<meta name="viewport"/, `${file} has no viewport metadata`);

  for (const match of html.matchAll(/(?:href|src)="([^"#]+)"/g)) {
    const target = match[1];
    if (/^(?:https?:|data:|mailto:|javascript:)/.test(target)) continue;
    const resolved = resolve(dirname(absolute), target);
    assert.ok(existsSync(resolved), `${file} has broken local reference ${target}`);
  }
}

const reviewScript = readFileSync(join(root, 'shared/review.js'), 'utf8');
assert.doesNotMatch(reviewScript, /fetch\(|XMLHttpRequest|localStorage|sessionStorage/);
assert.match(reviewScript, /data-password-toggle/);
assert.match(reviewScript, /data-select-group/);
assert.match(reviewScript, /data-source-toggle/);
assert.match(reviewScript, /data-send-demo/);

console.log(`Verified ${htmlFiles.length} HTML pages and all local references.`);
```

- [ ] **Step 2: Run the complete verifier**

Run:

```bash
node ui-prototypes/verify-prototypes.mjs
```

Expected: PASS with `Verified 10 HTML pages and all local references.`

- [ ] **Step 3: Serve the prototypes locally for browser QA**

Run from the repository root:

```bash
python -m http.server 4173 --directory ui-prototypes
```

Expected: `Serving HTTP on ... port 4173`. Keep this process hidden/background when using Windows app tooling.

- [ ] **Step 4: Verify the review entry in a browser**

Open `http://127.0.0.1:4173/index.html` and verify:

- All three edition cards are visible without horizontal overflow at 1280px.
- Each of the nine page links opens the intended edition and page.
- The contrast preview changes only the current page and resets after reload.
- Browser console contains no errors.

- [ ] **Step 5: Verify all login interactions**

For all three login pages:

- Focus account and password fields with keyboard navigation.
- Activate the password visibility button and confirm input type changes between `password` and `text`.
- Confirm the right-side form remains first actionable content after the review toolbar in normal tab order.
- At 390px width, confirm narrative and form stack without clipped text or controls.

- [ ] **Step 6: Verify all dashboards**

At 1440px, 900px, and 390px widths verify:

- Enterprise retains the governance/control-tower density and its risk text remains readable.
- Growth preserves branded navigation and knowledge journey; auxiliary panels stack below 900px.
- Small business has no management sidebar and keeps the ask box as the dominant first action.
- No page has horizontal overflow.

- [ ] **Step 7: Verify all chat interactions**

For all three chat pages:

- Change active sessions or prompt filters and confirm `aria-pressed` moves to the selected control.
- Trigger the send demo and confirm the live status message appears.
- Confirm enterprise evidence remains visible on desktop and collapses below 1000px.
- Confirm growth team comments and source material are visible on desktop.
- Toggle the small-business source drawer and confirm `aria-expanded` matches visibility.

- [ ] **Step 8: Run repository build and diff checks**

Run:

```bash
pnpm build
git diff --check
git status --short
```

Expected:

- `pnpm build` exits 0.
- `git diff --check` emits no whitespace errors.
- Git status contains only intended prototype and plan changes.

- [ ] **Step 9: Commit final QA fixes**

If browser QA required changes:

```bash
git add ui-prototypes
git commit -m "fix: polish rag prototype responsive interactions"
```

If QA required no changes, do not create an empty commit.

---

## Final Handoff Checklist

- [ ] Open the repository copy of `ui-prototypes/index.html` and provide its absolute clickable path.
- [ ] Report the three edition directions and the nine delivered page paths.
- [ ] Report `node ui-prototypes/verify-prototypes.mjs` and `pnpm build` results.
- [ ] Explain that future palette changes happen only in the corresponding edition `theme.css` variables.
- [ ] Record any browser-width or interaction item that could not be verified.
