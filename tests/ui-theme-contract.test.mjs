import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const root = process.cwd();
const read = (path) => readFileSync(join(root, path), 'utf8');

const themePages = {
  login: [
    'src/views/login/themes/SmallBusinessLogin.vue',
    'src/views/login/themes/GrowthLogin.vue',
    'src/views/login/themes/EnterpriseLogin.vue',
  ],
  home: [
    'src/views/home/themes/SmallBusinessHome.vue',
    'src/views/home/themes/GrowthHome.vue',
    'src/views/home/themes/EnterpriseHome.vue',
  ],
  chat: [
    'src/views/chat/themes/SmallBusinessChat.vue',
    'src/views/chat/themes/GrowthChat.vue',
    'src/views/chat/themes/EnterpriseChat.vue',
  ],
};

test('defaults to the small-business theme and persists theme changes', () => {
  const storage = read('src/utils/storage.ts');
  const store = read('src/stores/ui.ts');

  assert.match(storage, /\? value : 'small'/);
  assert.match(store, /setUiTheme\(theme\)/);
});

test('login, home, and chat each render three independent theme views', () => {
  for (const [page, files] of Object.entries(themePages)) {
    const entry = read(`src/views/${page === 'chat' ? 'chat/ChatWorkbench' : `${page}/${page === 'login' ? 'LoginView' : 'HomeView'}`}.vue`);
    for (const file of files) {
      assert.equal(existsSync(join(root, file)), true, `${file} should exist`);
      const componentName = file.split('/').at(-1).replace('.vue', '');
      assert.match(entry, new RegExp(componentName), `${page} entry should use ${componentName}`);
    }
  }
});

test('the three products expose distinct structural signatures', () => {
  const expectedSignatures = new Map([
    ['src/views/login/themes/SmallBusinessLogin.vue', 'small-login__conversation'],
    ['src/views/login/themes/GrowthLogin.vue', 'growth-login__workflow'],
    ['src/views/login/themes/EnterpriseLogin.vue', 'enterprise-login__trust-grid'],
    ['src/views/home/themes/SmallBusinessHome.vue', 'small-home__ask-first'],
    ['src/views/home/themes/GrowthHome.vue', 'growth-home__journey'],
    ['src/views/home/themes/EnterpriseHome.vue', 'enterprise-home__control-grid'],
    ['src/views/chat/themes/SmallBusinessChat.vue', 'small-chat__recent-strip'],
    ['src/views/chat/themes/GrowthChat.vue', 'growth-chat__collaboration'],
    ['src/views/chat/themes/EnterpriseChat.vue', 'enterprise-chat__evidence'],
  ]);

  for (const [file, signature] of expectedSignatures) {
    assert.equal(existsSync(join(root, file)), true, `${file} should exist`);
    assert.match(read(file), new RegExp(signature));
  }
});

test('every theme view defines desktop, tablet, and phone adaptation', () => {
  for (const files of Object.values(themePages)) {
    for (const file of files) {
      assert.equal(existsSync(join(root, file)), true, `${file} should exist`);
      const source = read(file);
      assert.match(source, /@media\s*\(max-width:\s*1180px\)/, `${file} needs a desktop breakpoint`);
      assert.match(source, /@media\s*\(max-width:\s*900px\)/, `${file} needs a tablet breakpoint`);
      assert.match(source, /@media\s*\(max-width:\s*600px\)/, `${file} needs a phone breakpoint`);
    }
  }
});

test('theme switching updates the root theme attribute without navigation', () => {
  const app = read('src/App.vue');
  const switcher = read('src/components/layout/ThemeSwitcher.vue');
  const store = read('src/stores/ui.ts');

  assert.match(app, /data-ui-theme/);
  assert.match(store, /小微企业/);
  assert.match(store, /中型企业/);
  assert.match(store, /大型企业/);
  assert.doesNotMatch(switcher, /router\.(push|replace)/);
});

test('authenticated layout exposes a mobile navigation before the sidebar disappears', () => {
  const layout = read('src/layouts/AppLayout.vue');
  const header = read('src/components/layout/AppHeader.vue');

  assert.match(layout, /@media\s*\(max-width:\s*900px\)/);
  assert.match(header, /app-header__mobile-nav/);
  assert.match(header, /知识空间/);
  assert.match(header, /文档中心/);
});
