import { defineStore } from 'pinia';

import { getUiTheme, setUiTheme, type UiThemeVariant } from '@/utils/storage';

export type ThemeOption = {
  value: UiThemeVariant;
  label: string;
  shortLabel: string;
  description: string;
};

export const themeOptions: ThemeOption[] = [
  { value: 'small', label: '小微企业 · AI 知识搭档', shortLabel: 'AI 知识搭档', description: '提问优先、轻量上手' },
  { value: 'growth', label: '中型企业 · 知识运营增长台', shortLabel: '知识运营增长台', description: '协作建设、团队成效' },
  { value: 'enterprise', label: '大型企业 · 可信智能控制塔', shortLabel: '可信智能控制塔', description: '治理审计、证据链' },
];

export const useUiStore = defineStore('ui', {
  state: () => ({
    sidebarCollapsed: false,
    themeVariant: getUiTheme() as UiThemeVariant,
  }),
  getters: {
    themeOption: (state) => themeOptions.find((item) => item.value === state.themeVariant) || themeOptions[0],
    isSmallBusiness: (state) => state.themeVariant === 'small',
  },
  actions: {
    toggleSidebar() {
      this.sidebarCollapsed = !this.sidebarCollapsed;
    },
    setTheme(theme: UiThemeVariant) {
      this.themeVariant = theme;
      setUiTheme(theme);
    },
  },
});
