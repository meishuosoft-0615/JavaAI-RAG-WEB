const TOKEN_KEY = 'rag-web-token';
const UI_THEME_KEY = 'rag-web-ui-theme';

export function getToken() {
  return localStorage.getItem(TOKEN_KEY) || '';
}

export function setToken(token: string) {
  if (!token) {
    removeToken();
    return;
  }

  localStorage.setItem(TOKEN_KEY, token);
}

export function removeToken() {
  localStorage.removeItem(TOKEN_KEY);
}

export type UiThemeVariant = 'small' | 'growth' | 'enterprise';

export function getUiTheme(): UiThemeVariant {
  const value = localStorage.getItem(UI_THEME_KEY);
  return value === 'growth' || value === 'enterprise' ? value : 'small';
}

export function setUiTheme(theme: UiThemeVariant) {
  localStorage.setItem(UI_THEME_KEY, theme);
}
