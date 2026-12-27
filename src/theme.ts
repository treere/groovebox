export type Theme = 'dark' | 'light';

export const THEME_KEY = 'groovebox/theme';

export function nextTheme(current: Theme): Theme {
  return current === 'light' ? 'dark' : 'light';
}

export function themeFromStorage(storage: Pick<Storage, 'getItem'>): Theme {
  try {
    return storage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export function saveTheme(storage: Pick<Storage, 'setItem'>, theme: Theme): void {
  try {
    storage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore storage errors.
  }
}

export function applyThemeToDocument(theme: Theme, root: HTMLElement, meta?: Element | null): void {
  if (theme === 'light') {
    root.dataset.theme = 'light';
  } else {
    delete root.dataset.theme;
  }
  meta?.setAttribute('content', theme === 'light' ? '#f2f2f8' : '#16161f');
}
