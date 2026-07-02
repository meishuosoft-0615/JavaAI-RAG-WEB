# 企业 RAG 智能知识库平台前端方案

## Vue3 产品页面设计、工程结构与实施步骤

版本：V1.0  
日期：2026-06-24  
适用项目：权限安全的企业 RAG 平台 + 可追溯引用 + 后台索引治理 + 质量评测闭环  
前端技术倾向：Vue3 + TypeScript + Vite

---

## 1. 前端定位

前端不是简单做一个聊天页面，而是承担三类用户入口：

1. 普通员工：使用知识库问答、查看引用、继续追问、提交反馈。
2. 知识库管理员：上传文档、管理权限、查看索引任务、处理失败任务。
3. 系统管理员：配置模型、查看审计、执行评测、分析质量指标。

因此前端应设计成企业级工作台，而不是营销首页。第一屏建议直接进入问答工作台或后台控制台，不需要做宣传型落地页。

---

## 2. 前端技术栈

推荐技术栈：

| 类别 | 技术 |
|---|---|
| 框架 | Vue 3 |
| 语言 | TypeScript |
| 构建 | Vite |
| 路由 | Vue Router |
| 状态管理 | Pinia |
| UI 组件库 | Element Plus |
| HTTP 请求 | Axios |
| SSE | EventSource / fetch stream |
| 图表 | ECharts |
| Markdown 渲染 | markdown-it |
| 代码高亮 | highlight.js |
| 工具库 | dayjs、lodash-es |
| 代码规范 | ESLint、Prettier |
| 包管理 | pnpm |

选择理由：

1. Vue3 + Vite 启动快，适合快速开发。
2. Element Plus 适合后台系统，表格、表单、弹窗、抽屉能力完整。
3. Pinia 比 Vuex 更轻，组合式 API 体验好。
4. ECharts 适合做评测指标、调用趋势、索引任务统计。
5. Axios 适合普通接口，SSE 单独封装。

---

## 3. 前端整体信息架构

```text
企业 RAG 智能知识库平台
├── 登录页
├── 问答工作台
│   ├── 知识库选择
│   ├── 会话列表
│   ├── 问答消息流
│   ├── 引用来源
│   └── 答案反馈
├── 知识库管理
│   ├── 知识库列表
│   ├── 知识库详情
│   └── 权限配置
├── 文档管理
│   ├── 文档列表
│   ├── 文档上传
│   ├── 文档详情
│   ├── 文档预览
│   └── 文档版本
├── 索引治理
│   ├── 索引任务列表
│   ├── 失败任务重试
│   ├── 索引重建
│   └── 索引切换与回滚
├── 质量评测
│   ├── 评测集管理
│   ├── 评测执行
│   ├── 评测报告
│   └── badcase 管理
├── 审计日志
│   ├── 问答审计
│   ├── 文档访问审计
│   └── 管理操作审计
└── 系统设置
    ├── 用户角色
    ├── 模型配置
    ├── 缓存配置
    └── 安全策略
```

---

## 4. 页面清单

## 4.1 登录页

路径：`/login`

功能：

1. 用户名密码登录。
2. 保存 token。
3. 登录后拉取用户信息、角色、权限菜单。
4. 根据角色跳转默认首页。

页面状态：

1. 默认状态。
2. 提交中。
3. 用户名密码错误。
4. 网络错误。
5. 账号禁用。

验收标准：

1. 输入为空时不能提交。
2. 登录成功后 token 写入本地存储。
3. 登录失败展示错误提示。
4. 已登录用户访问 `/login` 自动跳转首页。

## 4.2 问答工作台

路径：`/chat`

这是普通用户最核心的页面。

页面布局：

```text
┌──────────────────────────────────────────────┐
│ 顶部栏：Logo / 当前知识库 / 用户菜单          │
├───────────────┬──────────────────────────────┤
│ 会话列表       │ 问答消息流                    │
│ - 新建会话     │ - 用户问题                    │
│ - 历史会话     │ - AI 流式回答                  │
│ - 搜索会话     │ - 引用来源卡片                 │
│               │ - 点赞 / 点踩 / 复制           │
├───────────────┴──────────────────────────────┤
│ 输入框：问题输入 / 发送 / 停止生成             │
└──────────────────────────────────────────────┘
```

核心功能：

1. 选择知识库空间。
2. 新建会话。
3. 查看历史会话。
4. 输入问题。
5. SSE 流式展示回答。
6. 展示引用来源。
7. 点击引用打开原文预览抽屉。
8. 对回答点赞、点踩。
9. 复制答案。
10. 停止生成。

页面状态：

1. 空会话状态。
2. 回答生成中。
3. SSE 断开。
4. 检索为空拒答。
5. 无知识库权限。
6. 引用加载失败。

验收标准：

1. 点击发送后输入框进入 loading 状态。
2. SSE 返回 `delta` 时消息内容逐步追加。
3. SSE 返回 `citation` 时展示引用卡片。
4. SSE 返回 `done` 时恢复输入框。
5. 请求失败时保留用户问题，并展示重试按钮。
6. 用户无权限访问知识库时展示无权限状态。

## 4.3 知识库列表页

路径：`/admin/kb/spaces`

功能：

1. 查看知识库空间列表。
2. 按名称、状态、负责人筛选。
3. 创建知识库。
4. 编辑知识库。
5. 启用、停用知识库。
6. 进入文档管理。

表格字段：

| 字段 | 说明 |
|---|---|
| name | 知识库名称 |
| description | 描述 |
| documentCount | 文档数 |
| chunkCount | 切片数 |
| ownerName | 负责人 |
| status | 状态 |
| updatedAt | 更新时间 |
| actions | 操作 |

## 4.4 文档管理页

路径：`/admin/kb/spaces/:spaceId/documents`

功能：

1. 文档列表。
2. 上传文档。
3. 查看文档状态。
4. 触发索引构建。
5. 查看索引任务。
6. 配置文档权限。
7. 查看文档版本。
8. 删除文档。

筛选条件：

1. 文档名称。
2. 文件类型。
3. 索引状态。
4. 上传人。
5. 上传时间。

文档状态：

```text
UPLOADED    已上传
PARSING     解析中
CHUNKING    切片中
EMBEDDING   向量化中
INDEXED     已索引
FAILED      失败
DISABLED    已停用
```

## 4.5 文档上传弹窗

入口：文档管理页“上传文档”按钮。

功能：

1. 拖拽上传。
2. 选择文件。
3. 显示文件大小、类型。
4. 设置文档标题。
5. 设置可访问部门。
6. 设置可访问角色。
7. 上传完成后自动创建索引任务，可配置是否自动。

限制：

1. 文件大小默认不超过 50MB。
2. 支持 PDF、DOCX、MD、TXT。
3. 不允许上传空文件。
4. 同名文件不直接覆盖，应生成新版本或提示用户。

## 4.6 文档详情页

路径：`/admin/kb/documents/:documentId`

功能：

1. 查看文档基础信息。
2. 查看解析结果。
3. 查看 chunk 列表。
4. 查看引用命中次数。
5. 查看版本记录。
6. 查看权限配置。
7. 查看索引任务。

建议做成 tabs：

```text
基础信息 / 切片内容 / 版本记录 / 权限配置 / 索引任务 / 引用统计
```

## 4.7 索引任务页

路径：`/admin/index/tasks`

功能：

1. 查看索引任务列表。
2. 按任务状态、任务类型、文档、时间筛选。
3. 查看失败原因。
4. 重试失败任务。
5. 批量重试。
6. 触发全量重建。

任务状态展示：

1. `PENDING`：灰色。
2. `RUNNING`：蓝色，显示进度。
3. `SUCCESS`：绿色。
4. `FAILED`：红色，显示失败原因入口。

## 4.8 质量评测页

路径：

```text
/admin/evaluation/cases
/admin/evaluation/runs
/admin/evaluation/reports/:runId
```

功能：

1. 维护评测问题。
2. 导入评测集。
3. 执行评测。
4. 查看评测报告。
5. 对比历史评测。

评测报告指标：

1. Recall@5。
2. 引用准确率。
3. 无答案率。
4. 幻觉率。
5. 平均响应时间。
6. 平均 token 消耗。
7. 失败用例数。

图表：

1. 指标卡片。
2. 趋势折线图。
3. 问题类型分布饼图。
4. badcase 表格。

## 4.9 Badcase 管理页

路径：`/admin/evaluation/badcases`

功能：

1. 查看用户点踩的问题。
2. 查看原始问题、模型答案、引用来源。
3. 查看当时检索 topK。
4. 标注问题原因。
5. 关联修复动作。
6. 标记已修复。

badcase 原因枚举：

```text
RETRIEVAL_MISS       召回遗漏
WRONG_CITATION       引用错误
HALLUCINATION        模型幻觉
NO_PERMISSION        权限误杀
OUTDATED_DOCUMENT    命中过期文档
QUESTION_AMBIGUOUS   用户问题模糊
```

## 4.10 审计日志页

路径：`/admin/audit/logs`

功能：

1. 查看用户问答日志。
2. 查看文档访问日志。
3. 查看后台操作日志。
4. 按用户、动作、资源、时间筛选。
5. 导出审计记录。

---

## 5. 前端路由设计

```typescript
export const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/LoginView.vue'),
  },
  {
    path: '/',
    component: () => import('@/layouts/AppLayout.vue'),
    redirect: '/chat',
    children: [
      {
        path: 'chat',
        name: 'ChatWorkbench',
        component: () => import('@/views/chat/ChatWorkbench.vue'),
        meta: { title: '知识问答', requiresAuth: true },
      },
      {
        path: 'admin/kb/spaces',
        name: 'KnowledgeBaseList',
        component: () => import('@/views/kb/KnowledgeBaseList.vue'),
        meta: { title: '知识库管理', requiresAuth: true, permission: 'kb:manage' },
      },
      {
        path: 'admin/kb/spaces/:spaceId/documents',
        name: 'DocumentList',
        component: () => import('@/views/document/DocumentList.vue'),
        meta: { title: '文档管理', requiresAuth: true, permission: 'document:manage' },
      },
      {
        path: 'admin/kb/documents/:documentId',
        name: 'DocumentDetail',
        component: () => import('@/views/document/DocumentDetail.vue'),
        meta: { title: '文档详情', requiresAuth: true, permission: 'document:read' },
      },
      {
        path: 'admin/index/tasks',
        name: 'IndexTaskList',
        component: () => import('@/views/index-task/IndexTaskList.vue'),
        meta: { title: '索引治理', requiresAuth: true, permission: 'index:manage' },
      },
      {
        path: 'admin/evaluation/cases',
        name: 'EvalCaseList',
        component: () => import('@/views/evaluation/EvalCaseList.vue'),
        meta: { title: '评测集', requiresAuth: true, permission: 'eval:manage' },
      },
      {
        path: 'admin/evaluation/reports/:runId',
        name: 'EvalReport',
        component: () => import('@/views/evaluation/EvalReport.vue'),
        meta: { title: '评测报告', requiresAuth: true, permission: 'eval:read' },
      },
      {
        path: 'admin/audit/logs',
        name: 'AuditLogList',
        component: () => import('@/views/audit/AuditLogList.vue'),
        meta: { title: '审计日志', requiresAuth: true, permission: 'audit:read' },
      },
    ],
  },
];
```

---

## 6. 前端工程目录

```text
rag-web
├── package.json
├── vite.config.ts
├── tsconfig.json
├── index.html
├── src
│   ├── main.ts
│   ├── App.vue
│   ├── assets
│   ├── styles
│   │   ├── index.scss
│   │   ├── variables.scss
│   │   └── element-overrides.scss
│   ├── router
│   │   ├── index.ts
│   │   └── guards.ts
│   ├── stores
│   │   ├── auth.ts
│   │   ├── chat.ts
│   │   ├── kb.ts
│   │   └── ui.ts
│   ├── api
│   │   ├── request.ts
│   │   ├── auth.ts
│   │   ├── chat.ts
│   │   ├── kb.ts
│   │   ├── document.ts
│   │   ├── index-task.ts
│   │   ├── evaluation.ts
│   │   └── audit.ts
│   ├── types
│   │   ├── auth.ts
│   │   ├── chat.ts
│   │   ├── kb.ts
│   │   ├── document.ts
│   │   ├── index-task.ts
│   │   └── evaluation.ts
│   ├── layouts
│   │   ├── AppLayout.vue
│   │   └── AuthLayout.vue
│   ├── components
│   │   ├── common
│   │   ├── chat
│   │   ├── document
│   │   ├── evaluation
│   │   └── charts
│   ├── views
│   │   ├── login
│   │   ├── chat
│   │   ├── kb
│   │   ├── document
│   │   ├── index-task
│   │   ├── evaluation
│   │   └── audit
│   └── utils
│       ├── format.ts
│       ├── permission.ts
│       ├── sse.ts
│       └── storage.ts
└── README.md
```

---

## 7. 核心类型定义

## 7.1 用户类型

```typescript
export type UserInfo = {
  id: string;
  tenantId: string;
  username: string;
  realName: string;
  departmentId: string;
  roles: string[];
  permissions: string[];
};
```

## 7.2 文档类型

```typescript
export type DocumentStatus =
  | 'UPLOADED'
  | 'PARSING'
  | 'CHUNKING'
  | 'EMBEDDING'
  | 'INDEXED'
  | 'FAILED'
  | 'DISABLED';

export type KbDocument = {
  id: string;
  spaceId: string;
  title: string;
  fileName: string;
  fileType: string;
  version: number;
  status: DocumentStatus;
  chunkCount: number;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
};
```

## 7.3 问答类型

```typescript
export type Citation = {
  citationId: string;
  documentId: string;
  documentTitle: string;
  documentVersion: number;
  sectionTitle: string;
  pageNo?: number;
  chunkId: string;
  snippet: string;
  sourceUrl: string;
};

export type ChatMessage = {
  id?: string;
  role: 'USER' | 'ASSISTANT';
  content: string;
  citations?: Citation[];
  loading?: boolean;
  error?: string;
  createdAt?: string;
};
```

## 7.4 索引任务类型

```typescript
export type IndexTaskStatus = 'PENDING' | 'RUNNING' | 'SUCCESS' | 'FAILED';

export type IndexTask = {
  id: string;
  documentId: string;
  documentTitle: string;
  taskType: 'BUILD' | 'REBUILD' | 'DELETE';
  status: IndexTaskStatus;
  retryCount: number;
  errorMsg?: string;
  startedAt?: string;
  finishedAt?: string;
};
```

---

## 8. 请求封装

## 8.1 Axios 基础封装

```typescript
import axios from 'axios';
import { ElMessage } from 'element-plus';
import { useAuthStore } from '@/stores/auth';

export const request = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 30000,
});

request.interceptors.request.use((config) => {
  const authStore = useAuthStore();
  if (authStore.token) {
    config.headers.Authorization = `Bearer ${authStore.token}`;
  }
  return config;
});

request.interceptors.response.use(
  (response) => {
    const body = response.data;
    if (body && body.code !== 0) {
      ElMessage.error(body.message || '请求失败');
      return Promise.reject(body);
    }
    return body.data;
  },
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore().logout();
    } else if (error.response?.status === 403) {
      ElMessage.error('没有权限访问该资源');
    } else {
      ElMessage.error(error.message || '网络异常');
    }
    return Promise.reject(error);
  },
);
```

## 8.2 API 分层

示例：`src/api/document.ts`

```typescript
import { request } from './request';
import type { KbDocument } from '@/types/document';

export type DocumentQuery = {
  spaceId: string;
  keyword?: string;
  status?: string;
  page: number;
  pageSize: number;
};

export function listDocuments(params: DocumentQuery) {
  return request.get<{
    records: KbDocument[];
    total: number;
  }>('/api/kb/documents', { params });
}

export function uploadDocument(spaceId: string, formData: FormData) {
  return request.post(`/api/kb/spaces/${spaceId}/documents`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
}

export function buildDocumentIndex(documentId: string) {
  return request.post(`/api/kb/documents/${documentId}/index`);
}
```

---

## 9. SSE 流式问答设计

## 9.1 方案选择

MVP 可以用 `EventSource`：

优点：

1. 实现简单。
2. 浏览器原生支持。
3. 适合 GET 流式接口。

缺点：

1. 默认只能 GET。
2. 请求参数放 URL，问题太长时不合适。
3. 自定义 header 不方便，鉴权需要后端支持 cookie 或 token query，不太适合企业安全。

企业版建议用 `fetch + ReadableStream`：

优点：

1. 支持 POST。
2. 支持 Authorization header。
3. 请求体可以放复杂参数。

第一阶段为了快速跑通，可以先用 EventSource。第二阶段改成 fetch stream。

## 9.2 EventSource 版本

```typescript
export function createChatEventSource(params: {
  spaceId: string;
  sessionId: string;
  question: string;
  token: string;
}) {
  const query = new URLSearchParams({
    spaceId: params.spaceId,
    sessionId: params.sessionId,
    question: params.question,
    token: params.token,
  });

  return new EventSource(
    `${import.meta.env.VITE_API_BASE_URL}/api/chat/stream?${query.toString()}`,
  );
}
```

## 9.3 Chat 页面处理逻辑

```typescript
function sendQuestion(question: string) {
  const userMessage = {
    role: 'USER' as const,
    content: question,
  };

  const assistantMessage = {
    role: 'ASSISTANT' as const,
    content: '',
    citations: [],
    loading: true,
  };

  messages.value.push(userMessage, assistantMessage);

  const eventSource = createChatEventSource({
    spaceId: currentSpaceId.value,
    sessionId: currentSessionId.value,
    question,
    token: authStore.token,
  });

  eventSource.addEventListener('delta', (event) => {
    const data = JSON.parse(event.data);
    assistantMessage.content += data.text || '';
  });

  eventSource.addEventListener('citation', (event) => {
    assistantMessage.citations = JSON.parse(event.data);
  });

  eventSource.addEventListener('done', () => {
    assistantMessage.loading = false;
    eventSource.close();
  });

  eventSource.onerror = () => {
    assistantMessage.loading = false;
    assistantMessage.error = '回答生成中断，请重试';
    eventSource.close();
  };
}
```

## 9.4 停止生成

前端操作：

1. 保存当前 `eventSource`。
2. 用户点击停止。
3. 调用 `eventSource.close()`。
4. 标记当前回答为已停止。
5. 可选：调用后端取消接口。

建议后端提供：

```http
POST /api/chat/requests/{requestId}/cancel
```

---

## 10. Pinia 状态管理

## 10.1 Auth Store

```typescript
export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: '',
    userInfo: null as UserInfo | null,
  }),
  getters: {
    isLoggedIn: (state) => Boolean(state.token),
    permissions: (state) => state.userInfo?.permissions || [],
  },
  actions: {
    setToken(token: string) {
      this.token = token;
      localStorage.setItem('token', token);
    },
    logout() {
      this.token = '';
      this.userInfo = null;
      localStorage.removeItem('token');
      window.location.href = '/login';
    },
  },
});
```

## 10.2 Chat Store

```typescript
export const useChatStore = defineStore('chat', {
  state: () => ({
    currentSpaceId: '',
    currentSessionId: '',
    sessions: [],
    messages: [] as ChatMessage[],
    generating: false,
  }),
  actions: {
    resetCurrentChat() {
      this.currentSessionId = '';
      this.messages = [];
      this.generating = false;
    },
  },
});
```

---

## 11. 组件拆分

## 11.1 通用组件

| 组件 | 说明 |
|---|---|
| `PageHeader.vue` | 页面标题、描述、操作按钮 |
| `PageContainer.vue` | 页面内容容器 |
| `DataTable.vue` | 表格封装 |
| `SearchForm.vue` | 查询表单 |
| `StatusTag.vue` | 状态标签 |
| `PermissionGuard.vue` | 权限控制 |
| `EmptyState.vue` | 空状态 |
| `ErrorState.vue` | 错误状态 |

## 11.2 问答组件

| 组件 | 说明 |
|---|---|
| `SessionSidebar.vue` | 会话列表 |
| `ChatMessageList.vue` | 消息列表 |
| `ChatMessageItem.vue` | 单条消息 |
| `ChatInput.vue` | 输入框 |
| `CitationList.vue` | 引用列表 |
| `CitationDrawer.vue` | 引用原文抽屉 |
| `AnswerFeedback.vue` | 点赞点踩 |

## 11.3 文档组件

| 组件 | 说明 |
|---|---|
| `DocumentUploadDialog.vue` | 文档上传弹窗 |
| `DocumentStatusTag.vue` | 文档状态 |
| `DocumentPermissionDrawer.vue` | 权限配置 |
| `DocumentVersionTable.vue` | 版本列表 |
| `ChunkPreviewTable.vue` | 切片预览 |

## 11.4 评测组件

| 组件 | 说明 |
|---|---|
| `MetricCard.vue` | 指标卡片 |
| `EvalTrendChart.vue` | 趋势图 |
| `EvalCaseTable.vue` | 评测用例表格 |
| `BadcaseReasonTag.vue` | badcase 原因标签 |

---

## 12. 页面实现细节

## 12.1 列表页通用模式

每个管理列表页都按这个模式：

1. URL query 保存筛选条件。
2. 页面加载时从 URL 恢复查询。
3. 点击查询时 page 回到 1。
4. 请求时展示 loading。
5. 返回空数组展示 empty。
6. 403 展示无权限。
7. 请求失败展示错误状态和重试按钮。

伪代码：

```typescript
const query = reactive({
  keyword: '',
  status: '',
  page: 1,
  pageSize: 20,
});

const loading = ref(false);
const records = ref([]);
const total = ref(0);

async function fetchData() {
  loading.value = true;
  try {
    const data = await listDocuments(query);
    records.value = data.records;
    total.value = data.total;
  } finally {
    loading.value = false;
  }
}
```

## 12.2 状态标签映射

不要在模板中硬编码中文。

```typescript
export const documentStatusMap = {
  UPLOADED: { text: '已上传', type: 'info' },
  PARSING: { text: '解析中', type: 'warning' },
  CHUNKING: { text: '切片中', type: 'warning' },
  EMBEDDING: { text: '向量化中', type: 'warning' },
  INDEXED: { text: '已索引', type: 'success' },
  FAILED: { text: '失败', type: 'danger' },
  DISABLED: { text: '已停用', type: 'info' },
} as const;
```

## 12.3 权限控制

前端权限只负责体验，真正权限必须由后端控制。

前端可做：

1. 没有权限不展示菜单。
2. 没有权限不展示按钮。
3. 403 时展示无权限页。

工具函数：

```typescript
export function hasPermission(permission: string) {
  const authStore = useAuthStore();
  return authStore.permissions.includes(permission);
}
```

---

## 13. 新手实施步骤

## 13.1 第 1 步：创建 Vue3 项目

```bash
pnpm create vite rag-web --template vue-ts
cd rag-web
pnpm install
```

## 13.2 第 2 步：安装依赖

```bash
pnpm add vue-router pinia axios element-plus @element-plus/icons-vue
pnpm add echarts vue-echarts markdown-it highlight.js dayjs lodash-es
pnpm add -D sass eslint prettier
```

## 13.3 第 3 步：配置环境变量

创建 `.env.local`：

```text
VITE_API_BASE_URL=http://localhost:8080
```

## 13.4 第 4 步：接入 Element Plus

`src/main.ts`：

```typescript
import { createApp } from 'vue';
import ElementPlus from 'element-plus';
import 'element-plus/dist/index.css';
import App from './App.vue';
import { router } from './router';
import { pinia } from './stores';
import './styles/index.scss';

createApp(App).use(pinia).use(router).use(ElementPlus).mount('#app');
```

## 13.5 第 5 步：实现登录

登录是后续权限菜单、路由守卫、接口鉴权、用户审计的基础。新手实现时不要一开始接入复杂 SSO，先把用户名密码登录、token 保存、当前用户信息拉取、路由守卫跑通。

本步骤目标：

1. 完成 `/login` 页面。
2. 完成登录接口封装。
3. 完成 token 持久化。
4. 完成当前用户信息拉取。
5. 完成路由守卫。
6. 完成退出登录。
7. 完成 401 / 403 基础处理。

建议文件：

```text
src
├── api
│   └── auth.ts
├── router
│   ├── index.ts
│   └── guards.ts
├── stores
│   └── auth.ts
├── types
│   └── auth.ts
├── utils
│   └── storage.ts
└── views
    └── login
        └── LoginView.vue
```

### 13.5.1 定义登录相关类型

`src/types/auth.ts`：

```typescript
export type LoginParams = {
  username: string;
  password: string;
};

export type LoginResult = {
  token: string;
  tokenType?: string;
  expiresIn?: number;
};

export type UserInfo = {
  id: string;
  tenantId: string;
  username: string;
  realName: string;
  departmentId: string;
  roles: string[];
  permissions: string[];
};
```

说明：

1. `token` 用于后续接口鉴权。
2. `roles` 用于角色展示。
3. `permissions` 用于菜单和按钮控制。
4. `tenantId` 用于后续多租户扩展。
5. 前端不要在类型中保存密码、密钥、内部安全策略等敏感信息。

### 13.5.2 封装 token 存储

`src/utils/storage.ts`：

```typescript
const TOKEN_KEY = 'rag_token';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY) || '';
}

export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}
```

注意：

1. 第一版可以使用 `localStorage`。
2. 企业生产环境如果安全要求更高，建议后端改为 HttpOnly Cookie。
3. 不要把用户完整权限对象、接口密钥、模型配置密钥放入本地存储。

### 13.5.3 封装登录接口

`src/api/auth.ts`：

```typescript
import { request } from './request';
import type { LoginParams, LoginResult, UserInfo } from '@/types/auth';

export function loginApi(data: LoginParams) {
  return request.post<LoginResult>('/api/auth/login', data);
}

export function getCurrentUserApi() {
  return request.get<UserInfo>('/api/auth/me');
}

export function logoutApi() {
  return request.post('/api/auth/logout');
}
```

接口约定建议：

| 接口 | 方法 | 说明 |
|---|---|---|
| `/api/auth/login` | POST | 用户登录，返回 token |
| `/api/auth/me` | GET | 获取当前用户信息、角色、权限 |
| `/api/auth/logout` | POST | 退出登录，可选 |

错误处理建议：

1. 用户名或密码错误返回 400 或 401。
2. 账号禁用返回明确错误信息。
3. 当前用户接口返回 401 时清空 token 并跳转登录。
4. 当前用户接口返回 403 时展示无权限状态，不要死循环跳转。

### 13.5.4 编写 Auth Store

`src/stores/auth.ts`：

```typescript
import { defineStore } from 'pinia';
import { loginApi, getCurrentUserApi, logoutApi } from '@/api/auth';
import { clearToken, getToken, setToken } from '@/utils/storage';
import type { LoginParams, UserInfo } from '@/types/auth';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: getToken(),
    userInfo: null as UserInfo | null,
    userLoaded: false,
  }),
  getters: {
    isLoggedIn: (state) => Boolean(state.token),
    permissions: (state) => state.userInfo?.permissions || [],
    displayName: (state) => state.userInfo?.realName || state.userInfo?.username || '',
  },
  actions: {
    async login(params: LoginParams) {
      const result = await loginApi(params);
      this.token = result.token;
      setToken(result.token);
      await this.fetchCurrentUser();
    },
    async fetchCurrentUser() {
      if (!this.token) return;
      this.userInfo = await getCurrentUserApi();
      this.userLoaded = true;
    },
    async logout() {
      try {
        if (this.token) {
          await logoutApi();
        }
      } finally {
        this.resetAuth();
        window.location.href = '/login';
      }
    },
    resetAuth() {
      this.token = '';
      this.userInfo = null;
      this.userLoaded = false;
      clearToken();
    },
  },
});
```

实现要点：

1. 登录成功后先保存 token，再拉取当前用户。
2. 当前用户信息只通过 `auth` store 管理。
3. 页面不要直接从 `localStorage` 读取用户信息。
4. 退出登录必须清空 token、用户信息、权限状态。
5. `userLoaded` 用来避免路由守卫重复请求当前用户接口。

### 13.5.5 实现登录页面

`src/views/login/LoginView.vue`：

```vue
<template>
  <div class="login-page">
    <div class="login-panel">
      <h1>企业知识库平台</h1>
      <el-form ref="formRef" :model="form" :rules="rules" label-position="top">
        <el-form-item label="用户名" prop="username">
          <el-input v-model.trim="form.username" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input
            v-model="form.password"
            placeholder="请输入密码"
            show-password
            type="password"
            @keyup.enter="handleSubmit"
          />
        </el-form-item>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">
          登录
        </el-button>
      </el-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, type FormInstance, type FormRules } from 'element-plus';
import { useAuthStore } from '@/stores/auth';

const router = useRouter();
const authStore = useAuthStore();
const formRef = ref<FormInstance>();
const submitting = ref(false);

const form = reactive({
  username: '',
  password: '',
});

const rules: FormRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
};

async function handleSubmit() {
  await formRef.value?.validate();
  submitting.value = true;
  try {
    await authStore.login(form);
    await router.replace('/chat');
  } catch (error: any) {
    ElMessage.error(error?.message || '登录失败');
  } finally {
    submitting.value = false;
  }
}
</script>

<style scoped lang="scss">
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f7fb;
}

.login-panel {
  width: 360px;
  padding: 32px;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
}

.login-panel h1 {
  margin: 0 0 24px;
  font-size: 22px;
  font-weight: 600;
}

.login-panel .el-button {
  width: 100%;
}
```

页面状态必须覆盖：

1. 默认状态。
2. 表单校验失败。
3. 登录提交中。
4. 用户名密码错误。
5. 网络异常。
6. 登录成功跳转。

### 13.5.6 配置登录路由

`src/router/index.ts`：

```typescript
import { createRouter, createWebHistory } from 'vue-router';
import { setupRouterGuards } from './guards';

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/login',
      name: 'Login',
      component: () => import('@/views/login/LoginView.vue'),
      meta: { public: true },
    },
    {
      path: '/',
      component: () => import('@/layouts/AppLayout.vue'),
      redirect: '/chat',
      children: [
        {
          path: 'chat',
          name: 'ChatWorkbench',
          component: () => import('@/views/chat/ChatWorkbench.vue'),
          meta: { title: '知识问答', requiresAuth: true },
        },
      ],
    },
  ],
});

setupRouterGuards(router);
```

### 13.5.7 实现路由守卫

`src/router/guards.ts`：

```typescript
import type { Router } from 'vue-router';
import { useAuthStore } from '@/stores/auth';
import { hasPermission } from '@/utils/permission';

export function setupRouterGuards(router: Router) {
  router.beforeEach(async (to) => {
    const authStore = useAuthStore();

    if (to.meta.public) {
      if (to.path === '/login' && authStore.isLoggedIn) {
        return '/chat';
      }
      return true;
    }

    if (!authStore.isLoggedIn) {
      return {
        path: '/login',
        query: { redirect: to.fullPath },
      };
    }

    if (!authStore.userLoaded) {
      try {
        await authStore.fetchCurrentUser();
      } catch {
        authStore.resetAuth();
        return {
          path: '/login',
          query: { redirect: to.fullPath },
        };
      }
    }

    const permission = to.meta.permission as string | undefined;
    if (permission && !hasPermission(permission)) {
      return '/403';
    }

    return true;
  });
}
```

守卫规则：

1. 公开路由不要求登录。
2. 已登录访问 `/login` 自动跳转 `/chat`。
3. 未登录访问业务页面跳转 `/login`。
4. 有 token 但没有用户信息时先拉取 `/api/auth/me`。
5. 拉取当前用户失败时清空登录态。
6. 页面声明 `meta.permission` 时校验权限。
7. 无权限跳转 403 页面或展示无权限页。

### 13.5.8 补充权限工具函数

`src/utils/permission.ts`：

```typescript
import { useAuthStore } from '@/stores/auth';

export function hasPermission(permission: string) {
  const authStore = useAuthStore();
  return authStore.permissions.includes(permission);
}

export function hasAnyPermission(permissions: string[]) {
  const authStore = useAuthStore();
  return permissions.some((permission) => authStore.permissions.includes(permission));
}
```

使用原则：

1. 菜单控制使用 `hasPermission`。
2. 按钮控制使用 `hasPermission`。
3. 路由控制使用 `meta.permission`。
4. 接口权限必须由后端再次校验。
5. 前端隐藏按钮不等于安全控制。

### 13.5.9 接入请求鉴权

请求拦截器必须从 `auth` store 或 token 存储读取 token，统一写入 `Authorization`：

```typescript
request.interceptors.request.use((config) => {
  const authStore = useAuthStore();
  if (authStore.token) {
    config.headers.Authorization = `Bearer ${authStore.token}`;
  }
  return config;
});
```

响应拦截器必须统一处理 401：

```typescript
request.interceptors.response.use(
  (response) => response.data.data,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore().resetAuth();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  },
);
```

注意：

1. 不要在每个接口中手动拼接 token。
2. 不要在组件里分散处理 401。
3. 403 和 401 要区分处理。
4. 401 表示未登录或登录过期。
5. 403 表示已登录但没有资源权限。

### 13.5.10 登录完成后的验收标准

功能验收：

1. 用户名为空不能提交。
2. 密码为空不能提交。
3. 登录按钮提交中展示 loading。
4. 登录成功后保存 token。
5. 登录成功后拉取当前用户信息。
6. 登录成功后跳转 `/chat`。
7. 已登录访问 `/login` 自动跳转 `/chat`。
8. 未登录访问业务页面自动跳转 `/login`。
9. token 过期时清空登录态并跳转登录。
10. 退出登录后不能继续访问业务页面。

安全验收：

1. 密码不写入本地存储。
2. token 不打印到控制台。
3. 前端不保存接口密钥。
4. 401 和 403 明确区分。
5. 后端接口必须重新校验权限。

新手常见问题：

1. 只保存 token，没有拉取当前用户，导致菜单无法按权限展示。
2. 在多个组件中重复读取 `localStorage`，导致登录态不一致。
3. 路由守卫每次跳转都请求 `/api/auth/me`，导致接口重复调用。
4. 401 后只提示错误但不清理 token，导致页面一直失败。
5. 403 被当成 401 处理，导致有登录态用户被错误踢回登录页。

本步骤完成后，再进入布局和菜单。菜单必须依赖当前用户权限生成，不要写成所有用户都能看到的固定菜单。

## 13.6 第 6 步：实现布局和菜单

登录完成后，第二个基础能力是后台布局和权限菜单。布局不是单纯的页面外壳，它会承载后续所有管理页、问答工作台、用户入口、面包屑和权限可见性。

本步骤目标：

1. 完成 `AppLayout.vue` 主布局。
2. 完成左侧菜单。
3. 完成顶部用户栏。
4. 完成内容区域。
5. 完成面包屑。
6. 完成菜单权限过滤。
7. 完成当前路由菜单高亮。
8. 完成退出登录入口。

建议文件：

```text
src
├── layouts
│   └── AppLayout.vue
├── router
│   ├── index.ts
│   └── menu.ts
├── components
│   └── layout
│       ├── AppSidebar.vue
│       ├── AppHeader.vue
│       └── AppBreadcrumb.vue
└── utils
    └── permission.ts
```

### 13.6.1 先确定布局结构

企业后台建议使用经典左右布局：

```text
┌──────────────────────────────────────────────┐
│ 顶部栏：Logo / 当前页面 / 用户菜单            │
├───────────────┬──────────────────────────────┤
│ 左侧菜单       │ 内容区域                      │
│ - 知识问答     │ - 面包屑                      │
│ - 知识库管理   │ - 当前页面                    │
│ - 文档管理     │                              │
│ - 索引治理     │                              │
│ - 质量评测     │                              │
│ - 审计日志     │                              │
└───────────────┴──────────────────────────────┘
```

布局职责：

1. `AppLayout.vue` 只负责整体结构。
2. `AppSidebar.vue` 只负责菜单展示。
3. `AppHeader.vue` 只负责顶部用户信息和退出。
4. `AppBreadcrumb.vue` 只负责面包屑。
5. 业务页面只放在 `router-view` 中，不要和布局逻辑混在一起。

### 13.6.2 定义菜单配置

不要在模板中直接硬编码菜单。建议新建 `src/router/menu.ts`：

```typescript
export type AppMenuItem = {
  title: string;
  path: string;
  icon?: string;
  permission?: string;
  children?: AppMenuItem[];
};

export const appMenus: AppMenuItem[] = [
  {
    title: '知识问答',
    path: '/chat',
    icon: 'ChatDotRound',
  },
  {
    title: '知识库管理',
    path: '/admin/kb/spaces',
    icon: 'Collection',
    permission: 'kb:manage',
  },
  {
    title: '文档管理',
    path: '/admin/kb/spaces',
    icon: 'Document',
    permission: 'document:manage',
  },
  {
    title: '索引治理',
    path: '/admin/index/tasks',
    icon: 'Operation',
    permission: 'index:manage',
  },
  {
    title: '质量评测',
    path: '/admin/evaluation/cases',
    icon: 'DataAnalysis',
    permission: 'eval:manage',
  },
  {
    title: '审计日志',
    path: '/admin/audit/logs',
    icon: 'Tickets',
    permission: 'audit:read',
  },
];
```

菜单设计原则：

1. 菜单配置集中维护。
2. 菜单权限字段和路由 `meta.permission` 保持一致。
3. 普通用户至少能看到“知识问答”。
4. 管理菜单必须带权限。
5. 不要在多个页面重复写菜单数组。

### 13.6.3 过滤无权限菜单

`src/router/menu.ts` 中补充过滤函数：

```typescript
import { hasPermission } from '@/utils/permission';

export function filterMenusByPermission(menus: AppMenuItem[]): AppMenuItem[] {
  return menus
    .filter((menu) => !menu.permission || hasPermission(menu.permission))
    .map((menu) => ({
      ...menu,
      children: menu.children ? filterMenusByPermission(menu.children) : undefined,
    }))
    .filter((menu) => !menu.children || menu.children.length > 0);
}
```

注意：

1. 父菜单没有权限但子菜单有权限时，要继续过滤子菜单。
2. 父菜单有权限但用户没有权限时，整个父菜单隐藏。
3. 子菜单全部被过滤后，父菜单也应该隐藏。
4. 菜单隐藏只改善体验，接口和路由仍必须做权限校验。

### 13.6.4 实现主布局

`src/layouts/AppLayout.vue`：

```vue
<template>
  <el-container class="app-layout">
    <el-aside class="app-layout__aside" width="220px">
      <AppSidebar />
    </el-aside>

    <el-container>
      <el-header class="app-layout__header">
        <AppHeader />
      </el-header>

      <el-main class="app-layout__main">
        <AppBreadcrumb />
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import AppSidebar from '@/components/layout/AppSidebar.vue';
import AppHeader from '@/components/layout/AppHeader.vue';
import AppBreadcrumb from '@/components/layout/AppBreadcrumb.vue';
</script>

<style scoped lang="scss">
.app-layout {
  min-height: 100vh;
  background: #f5f7fb;
}

.app-layout__aside {
  background: #1f2937;
}

.app-layout__header {
  height: 56px;
  padding: 0 20px;
  background: #fff;
  border-bottom: 1px solid #e5e7eb;
}

.app-layout__main {
  padding: 20px;
}
```

主布局要求：

1. 左侧宽度固定，避免页面切换时抖动。
2. 顶部栏高度固定。
3. 内容区域统一留白。
4. 页面背景和内容卡片背景区分清楚。
5. 不在 `AppLayout.vue` 写业务请求。

### 13.6.5 实现左侧菜单

`src/components/layout/AppSidebar.vue`：

```vue
<template>
  <div class="app-sidebar">
    <div class="app-sidebar__logo">RAG 知识库</div>
    <el-menu
      :default-active="activePath"
      background-color="#1f2937"
      text-color="#d1d5db"
      active-text-color="#ffffff"
      router
    >
      <el-menu-item
        v-for="menu in visibleMenus"
        :key="menu.path"
        :index="menu.path"
      >
        <span>{{ menu.title }}</span>
      </el-menu-item>
    </el-menu>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { appMenus, filterMenusByPermission } from '@/router/menu';

const route = useRoute();

const visibleMenus = computed(() => filterMenusByPermission(appMenus));

const activePath = computed(() => {
  const matchedMenu = visibleMenus.value.find((menu) => route.path.startsWith(menu.path));
  return matchedMenu?.path || route.path;
});
</script>

<style scoped lang="scss">
.app-sidebar {
  height: 100vh;
}

.app-sidebar__logo {
  height: 56px;
  display: flex;
  align-items: center;
  padding: 0 20px;
  color: #fff;
  font-size: 16px;
  font-weight: 600;
}

.app-sidebar :deep(.el-menu) {
  border-right: 0;
}
```

实现要点：

1. 使用 `router` 模式，点击菜单直接跳转。
2. `default-active` 使用当前路由计算。
3. 菜单数据使用权限过滤后的结果。
4. Logo 区域只放产品名称，不放业务状态。
5. 菜单样式保持克制，避免影响业务页面阅读。

### 13.6.6 支持多级菜单

如果后续菜单变多，可以支持子菜单：

```vue
<template v-for="menu in visibleMenus" :key="menu.path">
  <el-sub-menu v-if="menu.children?.length" :index="menu.path">
    <template #title>
      <span>{{ menu.title }}</span>
    </template>
    <el-menu-item
      v-for="child in menu.children"
      :key="child.path"
      :index="child.path"
    >
      {{ child.title }}
    </el-menu-item>
  </el-sub-menu>

  <el-menu-item v-else :index="menu.path">
    <span>{{ menu.title }}</span>
  </el-menu-item>
</template>
```

第一版可以先做一级菜单。等页面数量增加后，再把“质量评测”“系统设置”等模块改成二级菜单。

### 13.6.7 实现顶部用户栏

`src/components/layout/AppHeader.vue`：

```vue
<template>
  <div class="app-header">
    <div class="app-header__title">{{ pageTitle }}</div>
    <el-dropdown trigger="click" @command="handleCommand">
      <span class="app-header__user">
        {{ authStore.displayName }}
      </span>
      <template #dropdown>
        <el-dropdown-menu>
          <el-dropdown-item command="profile">个人信息</el-dropdown-item>
          <el-dropdown-item divided command="logout">退出登录</el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const route = useRoute();
const authStore = useAuthStore();

const pageTitle = computed(() => (route.meta.title as string) || '企业知识库平台');

async function handleCommand(command: string) {
  if (command === 'logout') {
    await authStore.logout();
  }
}
</script>

<style scoped lang="scss">
.app-header {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.app-header__title {
  font-size: 16px;
  font-weight: 600;
  color: #111827;
}

.app-header__user {
  cursor: pointer;
  color: #374151;
}
```

顶部栏建议保留：

1. 当前页面标题。
2. 当前用户名称。
3. 退出登录。
4. 后续可扩展租户切换、消息通知、主题切换。

不要在第一版加入过多入口，否则新手实现成本会变高。

### 13.6.8 实现面包屑

`src/components/layout/AppBreadcrumb.vue`：

```vue
<template>
  <el-breadcrumb class="app-breadcrumb" separator="/">
    <el-breadcrumb-item to="/chat">首页</el-breadcrumb-item>
    <el-breadcrumb-item v-if="pageTitle">{{ pageTitle }}</el-breadcrumb-item>
  </el-breadcrumb>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute();
const pageTitle = computed(() => route.meta.title as string);
</script>

<style scoped lang="scss">
.app-breadcrumb {
  margin-bottom: 16px;
}
```

面包屑规则：

1. 简单页面可以只显示“首页 / 当前页”。
2. 详情页建议显示上级列表入口。
3. 面包屑标题优先来自 `route.meta.title`。
4. 动态详情页可在页面内部通过标题区域补充文档名、任务名等业务信息。

### 13.6.9 路由 meta 要和菜单配合

路由配置示例：

```typescript
{
  path: 'admin/index/tasks',
  name: 'IndexTaskList',
  component: () => import('@/views/index-task/IndexTaskList.vue'),
  meta: {
    title: '索引治理',
    requiresAuth: true,
    permission: 'index:manage',
  },
}
```

要求：

1. `title` 用于顶部标题和面包屑。
2. `requiresAuth` 用于登录校验。
3. `permission` 用于路由权限校验。
4. 菜单权限和路由权限必须一致。
5. 不允许菜单有权限控制，但路由没有权限控制。

### 13.6.10 响应式处理

第一版至少保证 1366px 宽度正常使用。移动端可以先做基础适配：

1. 小屏隐藏左侧菜单。
2. 顶部显示菜单展开按钮。
3. 菜单使用抽屉展示。
4. 内容区域减少左右 padding。
5. 表格页面允许横向滚动。

后台系统优先保证桌面端体验，不建议第一版投入大量时间做复杂移动端交互。

### 13.6.11 布局完成后的验收标准

功能验收：

1. 登录后进入 `/chat` 能看到主布局。
2. 左侧菜单可以正常跳转。
3. 当前路由对应菜单高亮。
4. 顶部能显示当前页面标题。
5. 顶部能显示当前用户名称。
6. 点击退出登录后清空登录态并回到登录页。
7. 无权限用户看不到管理菜单。
8. 直接访问无权限路由会进入 403 或无权限页。
9. 页面刷新后菜单仍能根据当前用户权限恢复。
10. 内容页面不会被顶部栏或左侧菜单遮挡。

权限验收：

1. 普通用户只看到允许访问的菜单。
2. 管理员能看到对应管理菜单。
3. 菜单隐藏和路由拦截都生效。
4. 前端权限字段和后端返回权限字段一致。
5. 403 不能被错误处理成退出登录。

新手常见问题：

1. 菜单写死，导致所有用户都能看到后台入口。
2. 只隐藏菜单，没有做路由权限校验。
3. 路由 `meta.permission` 和菜单 `permission` 不一致。
4. 页面刷新后用户信息未恢复，菜单短暂显示异常。
5. 菜单高亮只做精确匹配，进入详情页后高亮丢失。
6. 把业务请求写进 `AppLayout.vue`，导致布局变得难维护。

本步骤完成后，再进入问答工作台。问答工作台应该复用主布局，不要重新实现一套页面框架。

## 13.7 第 7 步：实现问答工作台

问答工作台是普通用户最核心的入口，也是最能体现 RAG 项目价值的页面。实现时不要一开始就追求复杂效果，建议先跑通“选择知识库 -> 输入问题 -> 得到回答 -> 展示引用 -> 提交反馈”的主链路。

本步骤目标：

1. 完成问答工作台静态布局。
2. 完成知识库选择。
3. 完成会话列表。
4. 完成消息流展示。
5. 完成问题输入框。
6. 完成普通 HTTP 问答。
7. 完成 SSE 流式问答。
8. 完成引用来源展示。
9. 完成引用详情抽屉。
10. 完成点赞点踩反馈。
11. 完成停止生成和失败重试。

建议文件：

```text
src
├── api
│   ├── chat.ts
│   └── kb.ts
├── components
│   └── chat
│       ├── SessionSidebar.vue
│       ├── ChatMessageList.vue
│       ├── ChatMessageItem.vue
│       ├── ChatInput.vue
│       ├── CitationList.vue
│       └── CitationDrawer.vue
├── stores
│   └── chat.ts
├── types
│   └── chat.ts
├── utils
│   └── sse.ts
└── views
    └── chat
        └── ChatWorkbench.vue
```

### 13.7.1 先实现页面骨架

问答工作台建议采用左中右结构：

```text
┌────────────────────────────────────────────────────────┐
│ 知识库选择 / 当前会话状态                               │
├───────────────┬──────────────────────────────┬─────────┤
│ 会话列表       │ 消息流                        │ 引用详情 │
│ - 新建会话     │ - 用户问题                    │ 抽屉打开 │
│ - 历史会话     │ - AI 回答                      │ 后展示   │
│ - 搜索会话     │ - 引用卡片                    │         │
├───────────────┴──────────────────────────────┴─────────┤
│ 输入框 / 发送 / 停止生成 / 重试                         │
└────────────────────────────────────────────────────────┘
```

第一版可以不做右侧固定引用面板，引用详情用抽屉打开即可。

页面职责：

1. `ChatWorkbench.vue` 负责页面组合和主流程。
2. `SessionSidebar.vue` 负责会话列表。
3. `ChatMessageList.vue` 负责消息区域。
4. `ChatMessageItem.vue` 负责单条消息展示。
5. `ChatInput.vue` 负责输入和提交。
6. `CitationList.vue` 负责引用卡片。
7. `CitationDrawer.vue` 负责引用详情预览。

### 13.7.2 定义问答类型

`src/types/chat.ts`：

```typescript
export type ChatRole = 'USER' | 'ASSISTANT';

export type Citation = {
  citationId: string;
  documentId: string;
  documentTitle: string;
  documentVersion: number;
  sectionTitle: string;
  pageNo?: number;
  chunkId: string;
  snippet: string;
  sourceUrl?: string;
};

export type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
  citations?: Citation[];
  loading?: boolean;
  error?: string;
  stopped?: boolean;
  createdAt: string;
};

export type ChatSession = {
  id: string;
  title: string;
  spaceId: string;
  updatedAt: string;
};

export type AskQuestionParams = {
  spaceId: string;
  sessionId?: string;
  question: string;
};

export type AskQuestionResult = {
  sessionId: string;
  answer: string;
  citations: Citation[];
};
```

字段说明：

1. `role` 区分用户消息和 AI 消息。
2. `citations` 只挂在 AI 回答上。
3. `loading` 表示回答生成中。
4. `error` 表示本条回答失败。
5. `stopped` 表示用户主动停止生成。
6. `sessionId` 用于连续追问。

### 13.7.3 封装问答接口

`src/api/chat.ts`：

```typescript
import { request } from './request';
import type { AskQuestionParams, AskQuestionResult, ChatSession, Citation } from '@/types/chat';

export function listChatSessions(spaceId: string) {
  return request.get<ChatSession[]>('/api/chat/sessions', {
    params: { spaceId },
  });
}

export function createChatSession(spaceId: string) {
  return request.post<ChatSession>('/api/chat/sessions', { spaceId });
}

export function askQuestion(data: AskQuestionParams) {
  return request.post<AskQuestionResult>('/api/chat/ask', data);
}

export function getCitationDetail(citationId: string) {
  return request.get<Citation>(`/api/chat/citations/${citationId}`);
}

export function feedbackAnswer(data: {
  messageId: string;
  feedbackType: 'LIKE' | 'DISLIKE';
  reason?: string;
}) {
  return request.post('/api/chat/feedback', data);
}
```

第一阶段推荐先接普通 HTTP 问答：

1. 接口容易调试。
2. 错误处理更简单。
3. 能先验证知识库选择、权限、引用结构。
4. HTTP 问答稳定后再切换 SSE。

### 13.7.4 定义 Chat Store

`src/stores/chat.ts`：

```typescript
import { defineStore } from 'pinia';
import type { ChatMessage, ChatSession } from '@/types/chat';

export const useChatStore = defineStore('chat', {
  state: () => ({
    currentSpaceId: '',
    currentSessionId: '',
    sessions: [] as ChatSession[],
    messages: [] as ChatMessage[],
    generating: false,
  }),
  actions: {
    setCurrentSpace(spaceId: string) {
      this.currentSpaceId = spaceId;
      this.currentSessionId = '';
      this.messages = [];
    },
    setCurrentSession(sessionId: string) {
      this.currentSessionId = sessionId;
    },
    appendMessage(message: ChatMessage) {
      this.messages.push(message);
    },
    updateMessage(id: string, patch: Partial<ChatMessage>) {
      const message = this.messages.find((item) => item.id === id);
      if (message) {
        Object.assign(message, patch);
      }
    },
    resetCurrentChat() {
      this.currentSessionId = '';
      this.messages = [];
      this.generating = false;
    },
  },
});
```

状态管理原则：

1. 当前知识库、当前会话、消息列表放在 `chat` store。
2. 输入框临时内容可以放在组件本地。
3. SSE 连接对象不要放入 Pinia，放在页面组件 `ref` 中。
4. 切换知识库时必须清空当前会话和消息。
5. 离开页面时必须停止生成并释放连接。

### 13.7.5 实现工作台页面组合

`src/views/chat/ChatWorkbench.vue`：

```vue
<template>
  <div class="chat-workbench">
    <SessionSidebar class="chat-workbench__sessions" />

    <section class="chat-workbench__main">
      <div class="chat-workbench__toolbar">
        <el-select v-model="chatStore.currentSpaceId" placeholder="请选择知识库">
          <el-option
            v-for="space in spaces"
            :key="space.id"
            :label="space.name"
            :value="space.id"
          />
        </el-select>
      </div>

      <ChatMessageList
        :messages="chatStore.messages"
        @open-citation="openCitation"
      />

      <ChatInput
        :loading="chatStore.generating"
        :disabled="!chatStore.currentSpaceId"
        @send="sendQuestion"
        @stop="stopGenerate"
      />
    </section>

    <CitationDrawer
      v-model="citationVisible"
      :citation="currentCitation"
    />
  </div>
</template>
```

页面布局要求：

1. 会话列表宽度固定。
2. 消息流区域可滚动。
3. 输入框固定在消息区域底部。
4. 未选择知识库时禁用输入框。
5. 引用详情通过抽屉展示。

### 13.7.6 实现消息发送主流程

普通 HTTP 版本：

```typescript
import { askQuestion } from '@/api/chat';

async function sendQuestion(question: string) {
  if (!chatStore.currentSpaceId || chatStore.generating) return;

  const userMessageId = crypto.randomUUID();
  const assistantMessageId = crypto.randomUUID();

  chatStore.appendMessage({
    id: userMessageId,
    role: 'USER',
    content: question,
    createdAt: new Date().toISOString(),
  });

  chatStore.appendMessage({
    id: assistantMessageId,
    role: 'ASSISTANT',
    content: '',
    citations: [],
    loading: true,
    createdAt: new Date().toISOString(),
  });

  chatStore.generating = true;

  try {
    const result = await askQuestion({
      spaceId: chatStore.currentSpaceId,
      sessionId: chatStore.currentSessionId,
      question,
    });

    chatStore.currentSessionId = result.sessionId;
    chatStore.updateMessage(assistantMessageId, {
      content: result.answer,
      citations: result.citations,
      loading: false,
    });
  } catch (error: any) {
    chatStore.updateMessage(assistantMessageId, {
      loading: false,
      error: error?.message || '回答生成失败，请重试',
    });
  } finally {
    chatStore.generating = false;
  }
}
```

主流程要求：

1. 用户消息先入列表。
2. AI 占位消息立即出现。
3. 请求中展示生成状态。
4. 成功后填充回答和引用。
5. 失败后保留用户问题。
6. 失败的 AI 消息展示重试入口。

### 13.7.7 接入 SSE 流式问答

`src/utils/sse.ts`：

```typescript
export function createChatEventSource(params: {
  spaceId: string;
  sessionId?: string;
  question: string;
  token: string;
}) {
  const query = new URLSearchParams({
    spaceId: params.spaceId,
    question: params.question,
    token: params.token,
  });

  if (params.sessionId) {
    query.set('sessionId', params.sessionId);
  }

  return new EventSource(
    `${import.meta.env.VITE_API_BASE_URL}/api/chat/stream?${query.toString()}`,
  );
}
```

页面中处理事件：

```typescript
let currentEventSource: EventSource | null = null;

function sendQuestionStream(question: string) {
  const assistantMessageId = crypto.randomUUID();

  currentEventSource = createChatEventSource({
    spaceId: chatStore.currentSpaceId,
    sessionId: chatStore.currentSessionId,
    question,
    token: authStore.token,
  });

  currentEventSource.addEventListener('delta', (event) => {
    const data = JSON.parse(event.data);
    const message = chatStore.messages.find((item) => item.id === assistantMessageId);
    chatStore.updateMessage(assistantMessageId, {
      content: `${message?.content || ''}${data.text || ''}`,
    });
  });

  currentEventSource.addEventListener('citation', (event) => {
    chatStore.updateMessage(assistantMessageId, {
      citations: JSON.parse(event.data),
    });
  });

  currentEventSource.addEventListener('done', () => {
    chatStore.updateMessage(assistantMessageId, { loading: false });
    chatStore.generating = false;
    currentEventSource?.close();
    currentEventSource = null;
  });

  currentEventSource.onerror = () => {
    chatStore.updateMessage(assistantMessageId, {
      loading: false,
      error: '回答生成中断，请重试',
    });
    chatStore.generating = false;
    currentEventSource?.close();
    currentEventSource = null;
  };
}
```

SSE 事件建议：

| 事件 | 说明 |
|---|---|
| `delta` | 增量文本 |
| `citation` | 引用来源 |
| `metadata` | 会话 ID、消息 ID、耗时等元数据 |
| `done` | 生成完成 |
| `error` | 生成失败 |

注意：

1. 第一版如果后端 SSE 未完成，可以保留 HTTP 问答。
2. EventSource 鉴权不方便，企业版建议升级为 `fetch + ReadableStream`。
3. 页面离开时必须关闭 SSE。
4. 同一时间只允许一个回答生成。
5. 生成中禁止重复发送。

### 13.7.8 实现停止生成

```typescript
function stopGenerate() {
  if (!currentEventSource) return;

  currentEventSource.close();
  currentEventSource = null;
  chatStore.generating = false;

  const loadingMessage = chatStore.messages.find(
    (message) => message.role === 'ASSISTANT' && message.loading,
  );

  if (loadingMessage) {
    chatStore.updateMessage(loadingMessage.id, {
      loading: false,
      stopped: true,
    });
  }
}
```

停止生成规则：

1. 前端先关闭本地连接。
2. 当前 AI 消息标记为已停止。
3. 输入框恢复可用。
4. 已生成内容保留。
5. 后续可接入后端取消接口，释放模型推理资源。

### 13.7.9 实现消息列表

`ChatMessageList.vue`：

```vue
<template>
  <div class="chat-message-list">
    <EmptyState v-if="messages.length === 0" text="选择知识库后开始提问" />

    <ChatMessageItem
      v-for="message in messages"
      :key="message.id"
      :message="message"
      @open-citation="$emit('open-citation', $event)"
    />
  </div>
</template>

<script setup lang="ts">
import type { ChatMessage, Citation } from '@/types/chat';
import EmptyState from '@/components/common/EmptyState.vue';
import ChatMessageItem from './ChatMessageItem.vue';

defineProps<{
  messages: ChatMessage[];
}>();

defineEmits<{
  (event: 'open-citation', citation: Citation): void;
}>();
</script>
```

消息列表状态：

1. 空会话状态。
2. 正常消息状态。
3. 回答生成中。
4. 回答失败。
5. 回答被停止。
6. 引用加载失败。

### 13.7.10 实现单条消息

`ChatMessageItem.vue`：

```vue
<template>
  <div class="chat-message" :class="`chat-message--${message.role.toLowerCase()}`">
    <div class="chat-message__content">
      <p>{{ message.content }}</p>
      <el-text v-if="message.loading" type="info">生成中...</el-text>
      <el-alert v-if="message.error" :title="message.error" type="error" show-icon />
      <el-text v-if="message.stopped" type="warning">已停止生成</el-text>

      <CitationList
        v-if="message.citations?.length"
        :citations="message.citations"
        @open="$emit('open-citation', $event)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { ChatMessage, Citation } from '@/types/chat';
import CitationList from './CitationList.vue';

defineProps<{
  message: ChatMessage;
}>();

defineEmits<{
  (event: 'open-citation', citation: Citation): void;
}>();
</script>
```

第一版建议：

1. 先用纯文本展示回答。
2. 不要立即接 Markdown。
3. 不要立即做代码高亮。
4. 等流式文本稳定后再增强渲染。
5. 后续接 Markdown 时必须禁用 HTML，避免 XSS。

### 13.7.11 实现输入框

`ChatInput.vue`：

```vue
<template>
  <div class="chat-input">
    <el-input
      v-model="question"
      type="textarea"
      :rows="3"
      :disabled="disabled || loading"
      placeholder="请输入你的问题"
      @keydown.enter.exact.prevent="handleSend"
    />
    <div class="chat-input__actions">
      <el-button v-if="loading" @click="$emit('stop')">停止生成</el-button>
      <el-button v-else type="primary" :disabled="!canSend" @click="handleSend">
        发送
      </el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';

const props = defineProps<{
  loading: boolean;
  disabled: boolean;
}>();

const emit = defineEmits<{
  (event: 'send', question: string): void;
  (event: 'stop'): void;
}>();

const question = ref('');
const canSend = computed(() => !props.disabled && question.value.trim().length > 0);

function handleSend() {
  if (!canSend.value) return;
  emit('send', question.value.trim());
  question.value = '';
}
</script>
```

输入框规则：

1. 未选择知识库时禁用。
2. 生成中禁用输入或只允许停止。
3. 空问题不能发送。
4. Enter 发送，Shift + Enter 换行。
5. 发送后清空输入框。
6. 请求失败时保留消息，不回填输入框。

### 13.7.12 实现引用列表和引用抽屉

`CitationList.vue`：

```vue
<template>
  <div class="citation-list">
    <el-card
      v-for="(citation, index) in citations"
      :key="citation.citationId"
      shadow="never"
      class="citation-card"
      @click="$emit('open', citation)"
    >
      <div class="citation-card__title">
        [{{ index + 1 }}] {{ citation.documentTitle }}
      </div>
      <div class="citation-card__snippet">{{ citation.snippet }}</div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import type { Citation } from '@/types/chat';

defineProps<{
  citations: Citation[];
}>();

defineEmits<{
  (event: 'open', citation: Citation): void;
}>();
</script>
```

引用展示要求：

1. 显示文档标题。
2. 显示版本号。
3. 显示章节标题。
4. 显示页码或段落位置。
5. 显示命中的片段。
6. 点击后打开引用详情。

`CitationDrawer.vue` 第一版可以直接展示后端返回的引用片段，后续再接文档预览能力。

### 13.7.13 实现点赞点踩反馈

在 AI 消息下方增加反馈按钮：

```typescript
async function handleFeedback(messageId: string, feedbackType: 'LIKE' | 'DISLIKE') {
  await feedbackAnswer({
    messageId,
    feedbackType,
  });
  ElMessage.success('反馈已提交');
}
```

反馈规则：

1. 只允许对 AI 回答反馈。
2. 点赞直接提交。
3. 点踩可以弹出原因选择。
4. 已反馈后按钮置为已选状态。
5. 反馈失败时提示用户重试。

点踩原因建议：

```text
RETRIEVAL_MISS       没有找到相关资料
WRONG_CITATION       引用不正确
HALLUCINATION        回答存在编造
OUTDATED_DOCUMENT    文档内容过期
OTHER                其他原因
```

### 13.7.14 页面异常和空状态

问答工作台必须覆盖以下状态：

1. 未选择知识库。
2. 当前用户没有任何知识库权限。
3. 会话列表为空。
4. 当前会话没有消息。
5. 问答请求失败。
6. SSE 中断。
7. 检索无结果。
8. 引用详情加载失败。
9. 用户无权限访问当前知识库。
10. token 过期。

提示文案建议：

| 场景 | 文案 |
|---|---|
| 未选择知识库 | 请选择知识库后开始提问 |
| 无知识库权限 | 当前账号暂无可访问的知识库 |
| 检索无结果 | 未检索到可信资料，建议换个问法或联系管理员补充文档 |
| SSE 中断 | 回答生成中断，请重试 |
| 无引用 | 当前回答未返回引用来源，请谨慎参考 |

### 13.7.15 问答工作台完成后的验收标准

功能验收：

1. 用户可以选择有权限的知识库。
2. 用户可以新建会话。
3. 用户可以输入问题并发送。
4. 发送后用户消息立即展示。
5. AI 回答生成中有 loading 状态。
6. 普通 HTTP 问答可以返回完整答案。
7. SSE 问答可以逐字追加内容。
8. 回答完成后可以展示引用来源。
9. 点击引用可以打开详情抽屉。
10. 生成中可以停止。
11. 失败后可以展示错误和重试入口。
12. 用户可以对回答点赞点踩。

权限验收：

1. 用户只能选择自己有权限的知识库。
2. 无知识库权限时不能提问。
3. 无权限访问知识库时展示无权限状态。
4. 引用详情接口返回 403 时展示无权限提示。
5. 前端传入的 `spaceId` 后端必须再次校验。

体验验收：

1. 消息区域滚动到底部。
2. 长回答不撑破页面。
3. 长引用片段可换行。
4. 输入框发送后清空。
5. 生成中不允许重复发送。
6. 切换知识库会清空当前会话。
7. 页面离开时关闭 SSE。

新手常见问题：

1. 一开始就做 Markdown、代码高亮，导致主链路迟迟跑不通。
2. SSE 没有关闭，切换页面后仍继续推送。
3. 生成中允许重复发送，导致多条回答交错。
4. 只展示回答，不展示引用，无法体现 RAG 可信度。
5. 引用只展示文档名，不展示命中片段，用户无法判断依据。
6. 无权限知识库仍可选择，只在接口报错后才提示。
7. 请求失败后删除用户问题，导致用户无法重试。

本步骤完成后，再进入文档管理。文档管理是问答质量的上游，必须让管理员能看到文档上传、索引状态和失败原因。

## 13.8 第 8 步：实现文档管理

文档管理是 RAG 平台的上游入口，管理员必须能看到文档是否上传成功、是否完成解析切片、是否完成索引、失败原因是什么，以及是否需要重试构建索引。实现时不要只做上传按钮，要把“文档进入知识库后的状态”完整展示出来。

本步骤目标：

1. 完成文档管理列表页。
2. 完成知识库空间选择。
3. 完成文档筛选和分页。
4. 完成文档状态标签。
5. 完成文档上传弹窗。
6. 完成触发索引构建。
7. 完成失败原因查看。
8. 完成权限配置抽屉。
9. 完成删除确认。
10. 完成 loading、empty、error、permission denied 状态。

建议文件：

```text
src
├── api
│   └── document.ts
├── constants
│   └── document.ts
├── components
│   └── document
│       ├── DocumentStatusTag.vue
│       ├── DocumentUploadDialog.vue
│       └── DocumentPermissionDrawer.vue
├── types
│   └── document.ts
└── views
    └── document
        └── DocumentList.vue
```

### 13.8.1 先确定页面入口

文档管理建议兼容两个入口：

```text
/admin/kb/documents
/admin/kb/spaces/:spaceId/documents
```

说明：

1. 从左侧菜单进入时，使用 `/admin/kb/documents`，页面内选择知识库。
2. 从知识库列表进入时，使用 `/admin/kb/spaces/:spaceId/documents`，默认选中该知识库。
3. 两个路由复用同一个 `DocumentList.vue`。
4. 当前空间变化时刷新文档列表。
5. 未选择知识库时不请求文档列表。

### 13.8.2 定义文档类型

文档类型必须覆盖上传、索引、失败、权限配置等页面字段：

```typescript
export type DocumentStatus =
  | 'UPLOADED'
  | 'PARSING'
  | 'CHUNKING'
  | 'EMBEDDING'
  | 'INDEXED'
  | 'FAILED'
  | 'DISABLED';

export type KbDocument = {
  id: string;
  spaceId: string;
  title: string;
  fileName: string;
  fileType: string;
  fileSize?: number;
  version: number;
  status: DocumentStatus;
  chunkCount: number;
  errorMsg?: string;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
};

export type DocumentQuery = {
  spaceId: string;
  keyword?: string;
  fileType?: string;
  status?: DocumentStatus | '';
  createdByName?: string;
  page: number;
  pageSize: number;
};
```

### 13.8.3 封装文档接口

`src/api/document.ts`：

```typescript
export function listDocuments(params: DocumentQuery) {
  return request.get<PageResult<KbDocument>>('/api/kb/documents', { params });
}

export function uploadDocument(spaceId: string, formData: FormData) {
  return request.post(`/api/kb/spaces/${spaceId}/documents`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
}

export function buildDocumentIndex(documentId: string) {
  return request.post(`/api/kb/documents/${documentId}/index`);
}

export function deleteDocument(documentId: string) {
  return request.delete(`/api/kb/documents/${documentId}`);
}
```

接口规则：

1. 列表接口必须按 `spaceId` 查询。
2. 上传接口必须使用 `multipart/form-data`。
3. 构建索引必须二次确认。
4. 删除文档必须二次确认。
5. 403 时展示无权限状态或提示。

### 13.8.4 实现状态标签

文档状态不要在模板里硬编码：

```typescript
export const documentStatusMap = {
  UPLOADED: { text: '已上传', type: 'info' },
  PARSING: { text: '解析中', type: 'warning' },
  CHUNKING: { text: '切片中', type: 'warning' },
  EMBEDDING: { text: '向量化中', type: 'warning' },
  INDEXED: { text: '已索引', type: 'success' },
  FAILED: { text: '失败', type: 'danger' },
  DISABLED: { text: '已停用', type: 'info' },
} as const;
```

状态展示要求：

1. `FAILED` 必须提供失败原因入口。
2. `PARSING`、`CHUNKING`、`EMBEDDING` 表示处理中。
3. `INDEXED` 表示可以被问答检索。
4. `DISABLED` 表示不可被检索。
5. 状态颜色和文案必须统一。

### 13.8.5 实现文档列表页

列表页包含：

1. 知识库选择器。
2. 筛选表单。
3. 上传按钮。
4. 文档表格。
5. 分页。
6. 空状态。
7. 错误重试。
8. 无权限提示。

表格字段：

| 字段 | 说明 |
|---|---|
| title | 文档标题 |
| fileName | 文件名 |
| fileType | 文件类型 |
| version | 版本 |
| status | 文档状态 |
| chunkCount | 切片数 |
| createdByName | 上传人 |
| updatedAt | 更新时间 |
| actions | 操作 |

操作按钮：

1. 构建索引。
2. 失败原因。
3. 权限配置。
4. 删除。

### 13.8.6 实现上传弹窗

上传弹窗字段：

1. 文档标题。
2. 上传文件。
3. 是否自动构建索引。
4. 可访问部门。
5. 可访问角色。

上传限制：

1. 文件不为空。
2. 单文件大小默认不超过 50MB。
3. 支持 PDF、DOCX、MD、TXT。
4. 提交中按钮 loading。
5. 上传成功后关闭弹窗并刷新列表。

第一版可先把部门和角色作为逗号分隔输入，后续再接组织树和角色选择器。

### 13.8.7 实现权限配置抽屉

权限配置抽屉字段：

1. 文档标题。
2. 可访问部门。
3. 可访问角色。
4. 可访问用户。

实现要求：

1. 打开抽屉时回显当前文档权限。
2. 保存时展示 submitting。
3. 保存成功后关闭抽屉。
4. 保存失败时保留表单内容。
5. 403 时提示无权限。

### 13.8.8 文档管理完成后的验收标准

功能验收：

1. 菜单可以进入文档管理页。
2. 可以选择知识库空间。
3. 选择知识库后自动加载文档列表。
4. 可以按标题、类型、状态筛选。
5. 可以分页查看文档。
6. 可以上传支持格式文档。
7. 上传成功后列表刷新。
8. 可以查看文档状态。
9. 可以触发索引构建。
10. 失败文档可以查看失败原因。
11. 可以打开权限配置抽屉。
12. 删除文档前必须二次确认。

权限验收：

1. 无 `document:manage` 权限时不展示文档管理菜单。
2. 无权限访问路由时进入 403。
3. 上传、删除、构建索引按钮必须受权限控制。
4. 后端仍必须校验所有文档接口权限。

体验验收：

1. 首次进入页面有 loading。
2. 无文档时展示 empty。
3. 请求失败时有重试入口。
4. 表单提交中不能重复提交。
5. 删除和构建索引都有确认弹窗。
6. 表格长文件名不撑破布局。

新手常见问题：

1. 只做上传，不展示索引状态。
2. 文档状态文案散落在多个模板里。
3. 上传成功后不刷新列表。
4. 构建索引没有二次确认。
5. 失败状态没有失败原因入口。
6. 文件大小和类型没有前端校验。
7. 文档列表没有按知识库空间隔离查询。

本步骤完成后，再进入索引任务页。索引任务页用于跨文档查看任务队列、失败重试和全量重建。

## 13.9 第 9 步：实现索引任务

索引任务页用于集中治理文档进入向量库的后台流程。文档管理页关注单个文档状态，索引任务页关注任务队列、失败重试、运行中进度和全量重建入口。实现时要重点处理自动刷新、失败原因、危险操作确认。

本步骤目标：

1. 完成索引任务列表页。
2. 完成任务状态筛选。
3. 完成任务类型筛选。
4. 完成文档名称筛选。
5. 完成任务时间筛选。
6. 完成运行中任务进度展示。
7. 完成失败原因查看。
8. 完成单个失败任务重试。
9. 完成批量失败任务重试。
10. 完成全量重建入口。
11. 完成运行中任务自动刷新。
12. 完成 loading、empty、error、permission denied 状态。

建议文件：

```text
src
├── api
│   └── index-task.ts
├── constants
│   └── index-task.ts
├── components
│   └── index-task
│       └── IndexTaskStatusTag.vue
├── types
│   └── index-task.ts
└── views
    └── index-task
        └── IndexTaskList.vue
```

### 13.9.1 定义索引任务类型

```typescript
export type IndexTaskStatus = 'PENDING' | 'RUNNING' | 'SUCCESS' | 'FAILED';

export type IndexTaskType = 'BUILD' | 'REBUILD' | 'DELETE';

export type IndexTask = {
  id: string;
  spaceId?: string;
  documentId: string;
  documentTitle: string;
  taskType: IndexTaskType;
  status: IndexTaskStatus;
  progress?: number;
  retryCount: number;
  errorMsg?: string;
  startedAt?: string;
  finishedAt?: string;
  createdAt?: string;
};
```

字段说明：

1. `taskType` 区分构建、重建、删除索引。
2. `status` 用于状态标签和自动刷新判断。
3. `progress` 用于运行中任务进度展示。
4. `retryCount` 用于判断任务是否反复失败。
5. `errorMsg` 只在失败时展示。

### 13.9.2 封装索引任务接口

`src/api/index-task.ts`：

```typescript
export function listIndexTasks(params: IndexTaskQuery) {
  return request.get<PageResult<IndexTask>>('/api/index/tasks', { params });
}

export function retryIndexTask(taskId: string) {
  return request.post(`/api/index/tasks/${taskId}/retry`);
}

export function batchRetryIndexTasks(taskIds: string[]) {
  return request.post('/api/index/tasks/batch-retry', { taskIds });
}

export function rebuildAllIndexes(spaceId?: string) {
  return request.post('/api/index/tasks/rebuild-all', { spaceId });
}
```

接口规则：

1. 任务列表必须支持分页。
2. 失败任务才能重试。
3. 批量重试只提交失败任务 ID。
4. 全量重建必须二次确认。
5. 403 时展示无权限状态。

### 13.9.3 实现任务状态映射

```typescript
export const indexTaskStatusMap = {
  PENDING: { text: '待处理', type: 'info' },
  RUNNING: { text: '运行中', type: 'primary' },
  SUCCESS: { text: '成功', type: 'success' },
  FAILED: { text: '失败', type: 'danger' },
} as const;

export const indexTaskTypeMap = {
  BUILD: '构建索引',
  REBUILD: '重建索引',
  DELETE: '删除索引',
} as const;
```

状态展示要求：

1. `PENDING` 灰色。
2. `RUNNING` 蓝色，并展示进度条。
3. `SUCCESS` 绿色。
4. `FAILED` 红色，并提供失败原因入口。

### 13.9.4 实现索引任务列表

列表页包含：

1. 筛选表单。
2. 批量重试按钮。
3. 全量重建按钮。
4. 任务表格。
5. 分页。
6. 自动刷新状态提示。
7. 空状态。
8. 错误重试。

筛选条件：

1. 文档名称。
2. 任务状态。
3. 任务类型。
4. 任务时间范围。

表格字段：

| 字段 | 说明 |
|---|---|
| documentTitle | 文档标题 |
| taskType | 任务类型 |
| status | 任务状态 |
| progress | 运行进度 |
| retryCount | 重试次数 |
| errorMsg | 失败原因 |
| startedAt | 开始时间 |
| finishedAt | 完成时间 |
| actions | 操作 |

### 13.9.5 实现失败任务重试

单个重试规则：

1. 只有 `FAILED` 状态展示重试按钮。
2. 点击重试前二次确认。
3. 重试成功后刷新列表。
4. 重试失败展示错误提示。

批量重试规则：

1. 表格支持多选。
2. 只允许选择失败任务进入批量重试。
3. 批量重试前二次确认。
4. 提交成功后清空选择并刷新列表。

### 13.9.6 实现全量重建入口

全量重建属于危险操作：

1. 必须二次确认。
2. 文案必须明确“会重新构建当前知识库或全部知识库索引”。
3. 提交中按钮 loading。
4. 成功后刷新任务列表。
5. 第一版可不做进度详情，任务列表中能看到新任务即可。

### 13.9.7 实现自动刷新

自动刷新建议：

1. 页面可见时每 5 秒刷新。
2. 页面隐藏时停止刷新。
3. 离开页面时清理定时器。
4. 只有存在 `PENDING` 或 `RUNNING` 任务时自动刷新。
5. 用户正在操作筛选表单时不要频繁重置查询条件。

### 13.9.8 索引任务完成后的验收标准

功能验收：

1. 菜单可以进入索引任务页。
2. 首次进入自动加载任务列表。
3. 可以按文档名称筛选。
4. 可以按任务状态筛选。
5. 可以按任务类型筛选。
6. 可以按时间范围筛选。
7. 运行中任务展示进度。
8. 失败任务可以查看失败原因。
9. 失败任务可以单个重试。
10. 失败任务可以批量重试。
11. 可以触发全量重建。
12. 运行中任务能自动刷新。

权限验收：

1. 无 `index:manage` 权限时不展示索引治理菜单。
2. 无权限访问路由时进入 403。
3. 重试和全量重建按钮必须受权限控制。
4. 后端仍必须校验所有索引任务接口权限。

体验验收：

1. 首次加载有 loading。
2. 无任务时展示 empty。
3. 请求失败时有重试入口。
4. 批量重试没有选择失败任务时不可提交。
5. 危险操作都有确认弹窗。
6. 页面隐藏时停止自动刷新。
7. 离开页面时清理定时器。

新手常见问题：

1. 一次性定时刷新没有在页面离开时清理。
2. 页面隐藏后仍持续请求接口。
3. 所有任务都允许重试，导致状态冲突。
4. 全量重建没有二次确认。
5. 失败原因只在控制台打印，没有在页面展示。
6. 状态文案和颜色散落在模板里。

本步骤完成后，再进入评测闭环。评测闭环用于验证问答效果、定位 badcase，并推动知识库和检索策略优化。

## 13.10 第 10 步：实现评测闭环

质量评测用于验证 RAG 问答效果，形成“发现问题 -> 标注原因 -> 修复知识库或检索策略 -> 再次评测”的闭环。实现时不要只做一张报表，要把评测用例、评测运行、评测报告和 badcase 处理串起来。

本步骤目标：

1. 完成评测用例列表。
2. 完成新增评测问题。
3. 完成执行评测。
4. 完成评测运行列表。
5. 完成评测报告页。
6. 完成指标卡片展示。
7. 完成 badcase 列表。
8. 完成 badcase 原因标注。
9. 完成 badcase 修复状态流转。
10. 完成 loading、empty、error、permission denied 状态。

建议文件：

```text
src
├── api
│   └── evaluation.ts
├── constants
│   └── evaluation.ts
├── components
│   └── evaluation
│       ├── MetricCard.vue
│       ├── EvalCaseDialog.vue
│       └── BadcaseReasonTag.vue
├── types
│   └── evaluation.ts
└── views
    └── evaluation
        ├── EvalCaseList.vue
        ├── EvalRunList.vue
        ├── EvalReport.vue
        └── BadcaseList.vue
```

### 13.10.1 定义评测类型

```typescript
export type EvalRunStatus = 'PENDING' | 'RUNNING' | 'SUCCESS' | 'FAILED';

export type BadcaseReason =
  | 'RETRIEVAL_MISS'
  | 'WRONG_CITATION'
  | 'HALLUCINATION'
  | 'NO_PERMISSION'
  | 'OUTDATED_DOCUMENT'
  | 'QUESTION_AMBIGUOUS';

export type EvalCase = {
  id: string;
  question: string;
  expectedAnswer?: string;
  tags?: string[];
  enabled: boolean;
  createdByName: string;
  updatedAt: string;
};

export type EvalRun = {
  id: string;
  name: string;
  status: EvalRunStatus;
  caseCount: number;
  recallAt5?: number;
  citationAccuracy?: number;
  hallucinationRate?: number;
  noAnswerRate?: number;
  avgLatencyMs?: number;
  avgTokenCost?: number;
  failedCaseCount?: number;
  startedAt?: string;
  finishedAt?: string;
};
```

### 13.10.2 封装评测接口

`src/api/evaluation.ts`：

```typescript
export function listEvalCases(params: EvalCaseQuery) {
  return request.get<PageResult<EvalCase>>('/api/evaluation/cases', { params });
}

export function createEvalCase(data: CreateEvalCasePayload) {
  return request.post('/api/evaluation/cases', data);
}

export function deleteEvalCase(caseId: string) {
  return request.delete(`/api/evaluation/cases/${caseId}`);
}

export function runEvaluation(data: RunEvaluationPayload) {
  return request.post<EvalRun>('/api/evaluation/runs', data);
}

export function listEvalRuns(params: EvalRunQuery) {
  return request.get<PageResult<EvalRun>>('/api/evaluation/runs', { params });
}

export function getEvalReport(runId: string) {
  return request.get<EvalReport>(`/api/evaluation/reports/${runId}`);
}

export function listBadcases(params: BadcaseQuery) {
  return request.get<PageResult<Badcase>>('/api/evaluation/badcases', { params });
}
```

接口规则：

1. 评测用例支持分页和关键字筛选。
2. 执行评测必须二次确认。
3. 评测运行列表支持状态筛选。
4. 报告页根据 `runId` 查询。
5. badcase 支持原因、状态、关键字筛选。

### 13.10.3 实现评测用例列表

页面包含：

1. 查询表单。
2. 新增用例按钮。
3. 执行评测按钮。
4. 评测用例表格。
5. 分页。
6. 删除确认。

表格字段：

| 字段 | 说明 |
|---|---|
| question | 问题 |
| expectedAnswer | 期望答案 |
| tags | 标签 |
| enabled | 是否启用 |
| createdByName | 创建人 |
| updatedAt | 更新时间 |
| actions | 操作 |

### 13.10.4 实现评测运行列表

页面包含：

1. 运行名称筛选。
2. 状态筛选。
3. 运行表格。
4. 指标摘要。
5. 查看报告入口。

运行状态：

1. `PENDING`：待执行。
2. `RUNNING`：执行中。
3. `SUCCESS`：执行成功。
4. `FAILED`：执行失败。

运行中任务后续可以参考索引任务页做自动刷新。

### 13.10.5 实现评测报告页

报告页展示：

1. Recall@5。
2. 引用准确率。
3. 无答案率。
4. 幻觉率。
5. 平均响应时间。
6. 平均 token 消耗。
7. 失败用例数。
8. badcase 表格。

第一版可以先用指标卡片和表格，图表后续增强。

### 13.10.6 实现 badcase 管理

badcase 页面包含：

1. 问题关键字筛选。
2. 原因筛选。
3. 状态筛选。
4. badcase 表格。
5. 原因标注。
6. 标记已修复。

badcase 原因：

```text
RETRIEVAL_MISS       召回遗漏
WRONG_CITATION       引用错误
HALLUCINATION        模型幻觉
NO_PERMISSION        权限误杀
OUTDATED_DOCUMENT    命中过期文档
QUESTION_AMBIGUOUS   用户问题模糊
```

### 13.10.7 评测闭环完成后的验收标准

功能验收：

1. 菜单可以进入评测用例页。
2. 可以新增评测问题。
3. 可以删除评测用例。
4. 可以执行评测。
5. 可以查看评测运行列表。
6. 可以进入评测报告页。
7. 报告页能展示核心指标。
8. 报告页能展示 badcase。
9. badcase 可以标注原因。
10. badcase 可以标记已修复。

权限验收：

1. 无 `eval:manage` 权限时不展示质量评测菜单。
2. 无权限访问评测管理页面时进入 403。
3. 新增、删除、执行评测、标注 badcase 按钮必须受权限控制。
4. 后端仍必须校验所有评测接口权限。

体验验收：

1. 首次加载有 loading。
2. 空数据展示 empty。
3. 请求失败有重试入口。
4. 执行评测前必须二次确认。
5. 删除用例前必须二次确认。
6. 表格长问题和答案不撑破布局。
7. 指标缺失时展示 `-`，不要显示 `NaN`。

新手常见问题：

1. 只做指标报表，没有评测用例和 badcase 闭环。
2. 指标字段缺失时页面显示异常。
3. 执行评测没有二次确认。
4. badcase 原因文案散落在模板里。
5. 运行中状态没有明确提示用户等待。
6. 评测报告和 badcase 没有关联。

本步骤完成后，再进入统一体验补齐。统一体验阶段要集中检查 loading、empty、error、permission denied、submitting、retry 和确认弹窗。

## 13.11 第 11 步：统一体验

最后统一补齐：

1. loading。
2. empty。
3. error。
4. permission denied。
5. submitting。
6. retry。
7. 表单校验。
8. 删除确认。
9. 批量操作确认。

---

## 14. 前后端联调顺序

推荐联调顺序：

1. 登录接口。
2. 当前用户接口。
3. 知识库列表接口。
4. 文档上传接口。
5. 文档列表接口。
6. 触发索引接口。
7. 索引任务列表接口。
8. 普通问答接口。
9. SSE 问答接口。
10. 引用详情接口。
11. 反馈接口。
12. 评测集接口。
13. 评测报告接口。
14. 审计日志接口。

原因：

1. 登录和权限是所有页面基础。
2. 文档上传和索引是 RAG 基础。
3. 问答依赖索引完成。
4. 评测和审计属于后置增强。

---

## 15. 前端接口契约建议

所有接口统一返回：

```typescript
type ApiResponse<T> = {
  code: number;
  message: string;
  data: T;
  requestId: string;
};
```

分页返回：

```typescript
type PageResult<T> = {
  records: T[];
  total: number;
  page: number;
  pageSize: number;
};
```

错误码建议：

| code | 说明 |
|---|---|
| 0 | 成功 |
| 400 | 参数错误 |
| 401 | 未登录 |
| 403 | 无权限 |
| 404 | 资源不存在 |
| 409 | 状态冲突 |
| 429 | 请求过于频繁 |
| 500 | 系统异常 |
| 9001 | 模型服务不可用 |
| 9002 | 检索服务不可用 |
| 9003 | 索引任务失败 |

---

## 16. 前端验收标准

## 16.1 问答工作台

1. 用户可以选择知识库并发起提问。
2. 回答能够流式展示。
3. 回答完成后展示引用来源。
4. 点击引用可以打开原文片段。
5. 生成中可以停止。
6. 网络异常时展示重试入口。
7. 用户无知识库权限时不可提问。

## 16.2 文档管理

1. 可以上传支持格式文档。
2. 上传时展示进度。
3. 上传成功后列表刷新。
4. 文档状态可正确展示。
5. 索引失败时可以查看失败原因。
6. 可以触发重试。
7. 无管理权限时不能看到上传和删除按钮。

## 16.3 索引治理

1. 可以查看索引任务列表。
2. 可以按状态筛选。
3. 运行中任务能自动刷新。
4. 失败任务可以重试。
5. 执行危险操作前必须二次确认。

## 16.4 质量评测

1. 可以新增评测用例。
2. 可以执行评测。
3. 可以查看评测报告。
4. 指标图表展示正常。
5. badcase 可以标注原因。

---

## 17. 前端风险点与解决方案

## 17.1 SSE 连接不稳定

风险：

浏览器网络波动、代理超时、后端异常都可能导致流中断。

解决：

1. 前端监听 `onerror`。
2. 展示“生成中断，请重试”。
3. 保留已生成内容。
4. 支持重新生成。
5. 企业版改用 POST fetch stream。

## 17.2 权限只做前端控制

风险：

用户可以绕过前端菜单直接请求接口。

解决：

1. 前端只做体验控制。
2. 后端必须校验所有接口权限。
3. 403 状态统一处理。
4. 不在前端保存敏感权限数据之外的业务秘密。

## 17.3 引用展示与回答不一致

风险：

模型回答内容和引用卡片不匹配，用户不信任。

解决：

1. 前端明确展示引用片段。
2. 后端返回进入 Prompt 的 chunk。
3. 回答中引用编号和引用卡片对应。
4. 对无引用答案做低可信提示。

## 17.4 上传大文件体验差

风险：

文件上传慢，用户不知道是否成功。

解决：

1. 显示上传进度。
2. 限制文件大小。
3. 上传成功后展示“等待索引”。
4. 索引过程通过任务状态展示。
5. 大文件后续支持分片上传。

## 17.5 页面状态遗漏

风险：

只处理成功状态，遇到空数据、无权限、失败时页面难用。

解决：

每个页面必须覆盖：

1. loading。
2. empty。
3. error。
4. permission denied。
5. submitting。
6. retry。

## 17.6 过期请求覆盖新结果

风险：

用户连续筛选或快速切换页面，旧请求后返回，覆盖新数据。

解决：

1. 使用请求序号。
2. 或使用 `AbortController` 取消旧请求。
3. 表格查询时禁用重复提交。

## 17.7 Markdown XSS 风险

风险：

模型返回内容如果直接渲染 HTML，可能产生 XSS。

解决：

1. markdown-it 禁用 HTML。
2. 必要时使用 DOMPurify。
3. 不直接使用 `v-html` 渲染未清洗内容。

---

## 18. 前端升级路线

## 18.1 第一版：能演示

目标：

1. 登录。
2. 问答工作台。
3. 文档上传。
4. 文档列表。
5. 索引状态。
6. 引用展示。

## 18.2 第二版：能内部试用

目标：

1. 权限菜单。
2. 会话历史。
3. SSE 停止生成。
4. 文档详情。
5. 索引任务治理。
6. 反馈功能。

## 18.3 第三版：能运营

目标：

1. 评测集。
2. 评测报告。
3. badcase 管理。
4. 审计日志。
5. 指标图表。

## 18.4 第四版：企业产品化

目标：

1. SSO 登录。
2. 多租户切换。
3. 主题配置。
4. 企业 IM 嵌入。
5. 国际化。
6. 操作审计导出。
7. 大文件分片上传。

---

## 19. 推荐前端开发顺序

按下面顺序推进最稳：

1. 创建 Vite + Vue3 + TypeScript 项目。
2. 安装 Element Plus、Router、Pinia、Axios。
3. 配置全局样式和布局。
4. 实现登录和路由守卫。
5. 实现请求封装和错误处理。
6. 实现知识库选择。
7. 实现问答工作台静态页面。
8. 接入普通问答接口。
9. 接入 SSE 流式接口。
10. 实现引用来源卡片。
11. 实现文档列表。
12. 实现文档上传。
13. 实现文档索引状态。
14. 实现索引任务页。
15. 实现文档详情页。
16. 实现评测集页面。
17. 实现评测报告图表。
18. 实现 badcase 页面。
19. 实现审计日志。
20. 补齐 loading、empty、error、permission denied 状态。
21. 运行构建和基础联调。

---

## 20. 与后端总方案的关系

本前端方案对应后端核心能力：

1. `auth` 模块对应登录、权限菜单、路由守卫。
2. `kb` 模块对应知识库列表、空间选择、权限配置。
3. `document` 模块对应文档上传、文档列表、详情、版本。
4. `index` 模块对应索引任务、重试、重建、回滚。
5. `chat` 模块对应问答工作台、SSE、引用来源、反馈。
6. `evaluation` 模块对应评测集、评测报告、badcase。
7. `audit` 模块对应审计日志。

前端第一目标是把后端 RAG 链路“可视化、可操作、可验证”。企业客户真正看重的是：上传后是否能看到索引状态，问答后是否能看到引用，效果差时是否能定位 badcase，权限是否真的生效。

---

## 21. 最终建议

如果你要把这个项目做成完整作品，前端不要只写一个聊天框。建议至少完成以下页面：

1. 登录页。
2. 问答工作台。
3. 文档管理页。
4. 文档上传弹窗。
5. 索引任务页。
6. 评测报告页。
7. badcase 管理页。

这 7 个页面能完整体现项目价值：普通用户能问，管理员能管，系统能评测，问题能追踪。配合后端 RAG 链路，项目就不再像玩具 Demo，而是一个真正具备企业落地形态的 AI 应用。
