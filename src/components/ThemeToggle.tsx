import { useSyncExternalStore } from 'react';
import { applyTheme, getAppliedTheme, type Theme } from '@/utils/theme';
import styles from '@/styles/components.themeToggle.module.css';

function subscribe(onStoreChange: () => void) {
  const el = document.documentElement;
  const obs = new MutationObserver(() => onStoreChange());
  obs.observe(el, { attributes: true, attributeFilter: ['data-theme'] });
  return () => obs.disconnect();
}

function getServerSnapshot(): Theme {
  return 'light';
}

export default function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, getAppliedTheme, getServerSnapshot);

  return (
    <button
      type="button"
      className={styles.toggle}
      onClick={() => {
        const next = getAppliedTheme() === 'dark' ? 'light' : 'dark';
        applyTheme(next);
      }}
      aria-pressed={theme === 'dark'}
      aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
      title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
    >
      <span className={styles.icon} aria-hidden>
        {theme === 'dark' ? '☀️' : '🌙'}
      </span>
      <span className={styles.label}>{theme === 'dark' ? 'Light' : 'Dark'}</span>
    </button>
  );
}
