# Agent 项目索引

本文件是当前前端项目的 AI 协作入口。进入本仓库后，先阅读本文件，再按索引读取相关规范。

## 项目上下文

- 项目名称：企业 RAG 智能知识库平台前端
- 技术栈：Vue 3、TypeScript、Vite、Vue Router、Pinia、Axios、Element Plus、ECharts、Sass
- 包管理器：`pnpm@9.15.0`
- 本地代理：`vite.config.ts` 将 `/api` 转发到 `http://localhost:8080`
- 当前有效构建门禁：`pnpm build`

## 规范索引

- 前端编码统一规范：[docs/frontend-coding-standards.md](docs/frontend-coding-standards.md)

## 目录索引

- `src/api`：接口封装和请求客户端
- `src/router`：路由定义、路由守卫和路由类型
- `src/stores`：Pinia 全局状态
- `src/types`：跨模块类型定义
- `src/utils`：纯工具函数
- `src/views`：路由页面
- `src/styles`：全局样式、变量和 Element Plus 覆盖

## 常用命令

```bash
pnpm install
pnpm dev
pnpm build
```

当前仓库尚未配置可执行的 lint、format、test 脚本。补齐配置前，不要把这些命令作为已存在门禁。

## Agent 工作规则

1. 修改前先读取相关源码、README、`package.json` 和规范文件。
2. 保持改动最小化，不处理与任务无关的重构和格式化。
3. 发现工作区已有未提交改动时，默认视为用户改动，不得回滚。
4. 前端接口请求必须走 `src/api` 和 `src/api/request.ts`。
5. 页面状态必须覆盖加载、空数据、错误、禁用和成功反馈。
6. 完成后必须说明修改文件、验证命令、验证结果和未验证风险。

## 验证基线

完成前端代码改动后，至少执行：

```bash
pnpm build
```

文档-only 变更可不执行构建，但需要检查 Markdown 链接、索引路径和工作区 diff。
