# 企业 RAG 智能知识库平台前端

Vue 3 + TypeScript + Vite 前端项目骨架。

## 开发命令

```bash
pnpm install
pnpm dev
pnpm build
```

## 环境变量

本地开发默认读取 `.env.local`：

```text
VITE_API_BASE_URL=
VITE_API_PROXY_TARGET=http://localhost:8080
```

`VITE_API_BASE_URL` 控制浏览器侧请求前缀。默认留空，接口请求会访问当前前端源下的 `/api/...`。

`VITE_API_PROXY_TARGET` 控制 Vite 开发代理目标。本地开发时 Vite 会把 `/api` 转发到该地址，默认是 `http://localhost:8080`，避免浏览器跨域预检被后端拦截。

如果后端服务端口或网关地址不同，优先修改 `.env.local` 中的 `VITE_API_PROXY_TARGET`，不要直接改 `vite.config.ts`。

## 当前进度

- 第 1 步：创建 Vue3 + TypeScript + Vite 项目骨架。
- 第 2 步：安装 Router、Pinia、Axios、Element Plus、ECharts、Markdown、Sass、ESLint、Prettier 等基础依赖，并完成构建验证。
- 第 3 步：配置本地环境变量和 Vite 环境类型声明。
- 第 4 步：接入 Element Plus、Pinia、Vue Router 和全局样式入口。
- 第 5 步：实现登录页、登录接口、token 保存、当前用户拉取和路由守卫。

后续步骤将继续实现应用布局、权限菜单、问答工作台和后台管理页面。
