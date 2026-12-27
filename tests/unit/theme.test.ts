import { describe, expect, it } from 'vitest';
import { applyThemeToDocument, nextTheme, saveTheme, themeFromStorage } from '../../src/theme';

describe('theme module', () => {
  it('toggles and reads/saves theme', () => {
    expect(nextTheme('dark')).toBe('light');
    expect(nextTheme('light')).toBe('dark');
    const data = new Map<string, string>();
    const storage = {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => {
        data.set(key, value);
      },
    };
    expect(themeFromStorage(storage)).toBe('dark');
    saveTheme(storage, 'light');
    expect(themeFromStorage(storage)).toBe('light');
  });

  it('applies theme to root and meta', () => {
    const root = { dataset: {} as DOMStringMap } as HTMLElement;
    let metaContent = '';
    const meta = {
      setAttribute: (_name: string, value: string) => {
        metaContent = value;
      },
    } as unknown as Element;
    applyThemeToDocument('light', root, meta);
    expect(root.dataset.theme).toBe('light');
    expect(metaContent).toBe('#f2f2f8');
    applyThemeToDocument('dark', root, meta);
    expect(root.dataset.theme).toBeUndefined();
    expect(metaContent).toBe('#16161f');
  });
});
