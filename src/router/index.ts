import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';

import { setupRouterGuards } from './guards';

export const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/LoginView.vue'),
    meta: {
      title: '登录',
      public: true,
    },
  },
  {
    path: '/',
    component: () => import('@/layouts/AppLayout.vue'),
    redirect: '/home',
    meta: { requiresAuth: true },
    children: [
      {
        path: 'home',
        name: 'Home',
        component: () => import('@/views/home/HomeView.vue'),
        meta: {
          title: '工作台',
          requiresAuth: true,
        },
      },
      {
        path: 'chat',
        name: 'ChatWorkbench',
        component: () => import('@/views/chat/ChatWorkbench.vue'),
        meta: {
          title: '知识问答',
          requiresAuth: true,
        },
      },
      {
        path: '403',
        name: 'Forbidden',
        component: () => import('@/views/error/ForbiddenView.vue'),
        meta: {
          title: '无权限',
          requiresAuth: true,
        },
      },
      {
        path: 'admin/kb/spaces',
        name: 'KnowledgeBaseList',
        component: () => import('@/views/kb/KnowledgeBaseList.vue'),
        meta: {
          title: '知识库管理',
          requiresAuth: true,
          permission: 'kb:manage',
        },
      },
      {
        path: 'admin/kb/documents',
        name: 'DocumentList',
        component: () => import('@/views/document/DocumentList.vue'),
        meta: {
          title: '文档管理',
          requiresAuth: true,
          permission: 'document:manage',
        },
      },
      {
        path: 'admin/kb/spaces/:spaceId/documents',
        name: 'SpaceDocumentList',
        component: () => import('@/views/document/DocumentList.vue'),
        meta: {
          title: '文档管理',
          requiresAuth: true,
          permission: 'document:manage',
        },
      },
      {
        path: 'admin/index/tasks',
        name: 'IndexTaskList',
        component: () => import('@/views/index-task/IndexTaskList.vue'),
        meta: {
          title: '索引治理',
          requiresAuth: true,
          permission: 'index:manage',
        },
      },
      {
        path: 'admin/evaluation/cases',
        name: 'EvalCaseList',
        component: () => import('@/views/evaluation/EvalCaseList.vue'),
        meta: {
          title: '评测用例',
          requiresAuth: true,
          permission: 'eval:manage',
        },
      },
      {
        path: 'admin/evaluation/runs',
        name: 'EvalRunList',
        component: () => import('@/views/evaluation/EvalRunList.vue'),
        meta: {
          title: '评测运行',
          requiresAuth: true,
          permission: 'eval:manage',
        },
      },
      {
        path: 'admin/evaluation/reports/:runId',
        name: 'EvalReport',
        component: () => import('@/views/evaluation/EvalReport.vue'),
        meta: {
          title: '评测报告',
          requiresAuth: true,
          permission: 'eval:read',
        },
      },
      {
        path: 'admin/evaluation/badcases',
        name: 'BadcaseList',
        component: () => import('@/views/evaluation/BadcaseList.vue'),
        meta: {
          title: 'Badcase 管理',
          requiresAuth: true,
          permission: 'eval:manage',
        },
      },
      {
        path: 'admin/audit/logs',
        name: 'AuditLogList',
        component: () => import('@/views/audit/AuditLogList.vue'),
        meta: {
          title: '审计日志',
          requiresAuth: true,
          permission: 'audit:read',
        },
      },
    ],
  },
];

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

setupRouterGuards(router);
