# 前端编码统一规范

适用项目：企业 RAG 智能知识库平台前端。

当前技术栈：Vue 3、TypeScript、Vite、Vue Router、Pinia、Axios、Element Plus、ECharts、Sass、MarkdownIt。包管理器使用 `pnpm@9.15.0`。当前项目已配置 `pnpm build`，该命令包含 `vue-tsc -b` 类型检查和 Vite 生产构建。

## 1. 项目结构

### 必须遵守

- `src/api`：只放接口封装和请求客户端，业务组件不得直接使用 `axios`。
- `src/router`：只放路由定义、路由守卫和路由类型扩展。
- `src/stores`：只放 Pinia 全局状态。页面局部状态不得上升到 store。
- `src/types`：只放跨模块复用的类型定义。单页面私有类型优先就近定义。
- `src/utils`：只放无 UI、无业务状态的纯工具函数。
- `src/views`：只放路由页面。页面下可按业务继续拆分私有组件。
- `src/styles`：只放全局样式、变量和 Element Plus 覆盖样式。

### 推荐实践

- 新增通用组件时建立 `src/components`，业务组件放在对应 `views/<module>/components`。
- 新增组合式逻辑时建立 `src/composables`，命名使用 `useXxx.ts`。
- 新增常量时建立 `src/constants`，避免魔法字符串散落在页面中。

### 禁止实践

- 禁止在页面中散落接口地址、鉴权 header、响应码判断。
- 禁止把多个无关业务模块写进同一个超大 Vue 文件。
- 禁止为小改动做大范围格式化或无关重构。

## 2. 代码风格

### TypeScript

- 必须为接口请求、响应、store state、路由 meta 和复杂函数返回值定义类型。
- 业务数据模型优先放在 `src/types`，接口入参和响应类型与 API 封装保持同名或近似命名。
- 禁止使用 `any` 逃避类型检查；确有必要时必须说明原因，并优先使用 `unknown` 加类型收窄。
- 禁止在运行时代码中依赖 TypeScript 类型擦除后的行为。

### Vue

- 单文件组件优先使用 `<script setup lang="ts">`。
- 组件结构顺序固定为：`script`、`template`、`style`。
- 页面组件命名使用 `XxxView.vue`，普通组件命名使用 `XxxPanel.vue`、`XxxForm.vue`、`XxxTable.vue` 等表达职责的名称。
- 表单提交必须包含校验、loading 状态和重复提交防护。
- 异步请求必须处理加载、空数据、错误或无权限等状态，不能只处理成功路径。

### 样式

- 当前项目使用 Sass 和 Element Plus，新增样式优先使用 scoped SCSS。
- 全局变量放入 `src/styles/variables.scss`，Element Plus 覆盖放入 `src/styles/element-overrides.scss`。
- 卡片、表格、表单、弹窗等管理后台界面应保持克制、可扫描、信息密度合理。
- 禁止在同一模块混用多套样式方案，除非 ADR 说明原因。

### 注释

- 注释只解释业务规则、边界条件和非显然实现。
- 禁止写“给变量赋值”“调用方法”这类重复代码表面的注释。

## 3. API 与鉴权

### 必须遵守

- 所有 HTTP 请求必须通过 `src/api/request.ts` 统一客户端发起。
- 业务接口按领域拆分到 `src/api/*.ts`，例如认证接口放在 `src/api/auth.ts`。
- 接口 payload 和 response 必须有类型定义。
- token、用户信息、权限等全局状态只通过 `src/stores/auth.ts` 维护。
- 环境变量必须使用 `VITE_` 前缀，并在 README 或模块文档中说明用途。

### 禁止实践

- 禁止硬编码 token、真实生产地址、内部密钥。
- 禁止在组件中直接拼接鉴权 header。
- 禁止吞掉接口错误导致用户无反馈。

## 4. 路由、权限与状态

- 路由必须集中定义在 `src/router/index.ts`。
- 登录态、权限检查和重定向逻辑必须集中在 `src/router/guards.ts`。
- 路由 meta 类型必须通过 `src/router/meta.d.ts` 维护。
- Pinia 只保存跨页面共享状态，例如 token、用户信息、UI 偏好。
- 页面筛选条件、弹窗开关、表单草稿优先保留在页面组件内。

## 5. UI 交互规范

### 必须覆盖的状态

- 数据请求：loading、success、empty、error。
- 表单提交：校验失败、提交中、提交成功、提交失败。
- 权限控制：无权限入口不可操作，必要时给出明确提示。
- 删除、发布、重置等高风险操作必须使用确认交互。

### 可访问性与响应式

- 可点击元素必须有明确 hover、focus 或 disabled 状态。
- 表单项必须有明确 label 或 placeholder，错误文案应说明用户如何修正。
- 页面在窄屏下不能出现主要内容不可操作或文字互相遮挡。

## 6. 性能规范

- 路由页面应使用动态导入，保持首屏包体积可控。
- 大表格、大列表和图表页面必须设计分页、虚拟滚动或懒加载策略。
- 图表、Markdown 渲染、代码高亮等重组件应按页面或功能延迟加载。
- 禁止在渲染过程中执行高成本同步计算；必要时使用缓存或 computed。
- 构建出现 chunk 体积警告时，新增长功能应评估拆包方案。

## 7. 测试规范

当前仓库尚未配置测试脚本。新增测试框架前不得假定 `pnpm test` 可用。

### 当前必须执行

```bash
pnpm build
```

### 推荐补齐

- 单元测试：推荐 Vitest，用于 utils、composables、store 复杂逻辑。
- 组件测试：推荐 Vue Test Utils，用于复杂表单和交互组件。
- E2E 测试：推荐 Playwright，用于登录、权限、核心问答流程。
- Lint 与格式化：当前已安装 ESLint、Prettier，但缺少脚本和配置；补齐后纳入 CI。

### 测试要求

- 核心业务逻辑必须有单元测试。
- 接口契约、鉴权、权限菜单、核心页面流程必须有集成测试或 E2E 测试。
- 缺陷修复应优先补回归测试；无法自动化时必须记录手工验证步骤。
- 禁止删除有效断言来让测试通过。

## 8. 工具门禁

### 当前可执行门禁

```bash
pnpm install
pnpm build
```

### 推荐新增脚本

```json
{
  "scripts": {
    "lint": "eslint .",
    "format": "prettier --write .",
    "format:check": "prettier --check .",
    "test:unit": "vitest run"
  }
}
```

新增这些脚本前，必须先提交对应配置文件和最小验证样例。

## 9. 分支规范

分支命名必须使用以下前缀：

- `feat/xxx`：新增功能
- `fix/xxx`：缺陷修复
- `refactor/xxx`：不改变行为的重构
- `exp/xxx`：实验验证
- `docs/xxx`：文档变更
- `test/xxx`：测试补充
- `chore/xxx`：构建、依赖、工程维护

分支应短生命周期，合并前必须同步主干并通过项目门禁。禁止长期漂移的大分支。

## 10. 提交规范

提交信息使用 Conventional Commits：

- `feat: add knowledge base list page`
- `fix: include tenant code in login payload`
- `docs: add frontend coding standards`
- `test: add auth store regression tests`
- `refactor: split login form state`
- `chore: update vite config`

每个提交只做一类事情。破坏性变更必须在提交正文写明 `BREAKING CHANGE:`、影响范围和迁移方式。

## 11. 文档规范

- 新增命令、环境变量、代理配置必须更新 README 或模块文档。
- 复杂模块需要在模块目录增加 README，说明职责、数据流和边界。
- 重要架构决策必须写 ADR，建议放在 `docs/adr/`。
- API 字段变更必须记录兼容性、默认值、前后端联调样例和回滚方式。

## 12. ADR 模板

```markdown
# ADR-000X: 决策标题

## 背景

说明问题、约束和目标。

## 决策

说明最终采用的方案。

## 备选方案

列出比较过的方案和放弃原因。

## 影响

说明对代码、构建、测试、性能、兼容性和运维的影响。

## 验证

说明如何验证该决策有效。
```

## 13. PR 检查清单

- [ ] 变更范围聚焦，没有无关重构或格式化。
- [ ] TypeScript 类型完整，没有新增不必要的 `any`。
- [ ] 接口请求集中在 `src/api`，组件未直接调用 transport 层。
- [ ] 页面覆盖 loading、empty、error、disabled、success 等必要状态。
- [ ] 权限、路由、鉴权逻辑没有绕过统一入口。
- [ ] 已运行 `pnpm build`。
- [ ] 已补充相关测试，或说明当前无法自动化验证的原因。
- [ ] README、环境变量、接口契约或 ADR 已按需更新。

## 14. AI 协作规范

AI 修改代码前必须：

- 先读取相关文件和现有模式。
- 明确假设、风险和验证方式。
- 不覆盖用户未提交的无关改动。
- 优先使用现有技术栈和项目约定。
- 对文件修改保持最小范围。

AI 完成后必须输出：

- 修改文件列表。
- 执行过的验证命令和结果。
- 未验证项和剩余风险。
- 如有警告，说明是否与本次变更相关。

## 15. Definition of Done

一项前端变更完成必须满足：

- 需求和验收标准明确。
- 代码符合本规范。
- 类型检查和生产构建通过。
- 相关测试通过；缺少测试时有明确原因。
- 用户可见流程覆盖加载、错误和边界状态。
- 文档、环境变量、接口契约按需更新。
- 风险已关闭或记录在 PR 中。
