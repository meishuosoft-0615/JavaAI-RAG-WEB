import {
  ChatDotRound,
  Collection,
  DataAnalysis,
  Document,
  HomeFilled,
  Operation,
  Tickets,
} from '@element-plus/icons-vue';
import type { Component } from 'vue';

import { hasPermission } from '@/utils/permission';

export type AppMenuItem = {
  title: string;
  path: string;
  icon: Component;
  permission?: string;
  children?: AppMenuItem[];
};

export const appMenus: AppMenuItem[] = [
  {
    title: '工作台',
    path: '/home',
    icon: HomeFilled,
  },
  {
    title: '知识问答',
    path: '/chat',
    icon: ChatDotRound,
  },
  {
    title: '知识库管理',
    path: '/admin/kb/spaces',
    icon: Collection,
    permission: 'kb:manage',
  },
  {
    title: '文档管理',
    path: '/admin/kb/documents',
    icon: Document,
    permission: 'document:manage',
  },
  {
    title: '索引治理',
    path: '/admin/index/tasks',
    icon: Operation,
    permission: 'index:manage',
  },
  {
    title: '质量评测',
    path: '/admin/evaluation/cases',
    icon: DataAnalysis,
    permission: 'eval:manage',
  },
  {
    title: '审计日志',
    path: '/admin/audit/logs',
    icon: Tickets,
    permission: 'audit:read',
  },
];

export function filterMenusByPermission(menus: AppMenuItem[]): AppMenuItem[] {
  return menus
    .filter((menu) => hasPermission(menu.permission))
    .map((menu) => ({
      ...menu,
      children: menu.children ? filterMenusByPermission(menu.children) : undefined,
    }))
    .filter((menu) => !menu.children || menu.children.length > 0);
}
