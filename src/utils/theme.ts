export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'wp-creditor-theme';

export function getStoredTheme(): Theme | null {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    if (v === 'light' || v === 'dark') return v;
  } catch {
    /* ignore */
  }
  return null;
}

export function getAppliedTheme(): Theme {
  const attr = document.documentElement.getAttribute('data-theme');
  if (attr === 'dark' || attr === 'light') return attr;
  return 'light';
}

export function applyTheme(theme: Theme) {
  document.documentElement.setAttribute('data-theme', theme);
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    /* ignore */
  }
}

export function toggleTheme(): Theme {
  const next: Theme = getAppliedTheme() === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  return next;
}

/** Re-apply saved preference (e.g. after HMR). Inline script in `index.html` handles first paint. */
export function syncThemeFromStorage() {
  const stored = getStoredTheme();
  if (stored) document.documentElement.setAttribute('data-theme', stored);
  else document.documentElement.removeAttribute('data-theme');
}
