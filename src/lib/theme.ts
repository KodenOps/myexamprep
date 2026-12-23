import { useCallback, useEffect, useState } from 'react';
import type { Theme } from '../types';

export type { Theme };

function systemTheme(): Theme {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme === 'dark' ? '#121722' : '#6c4cf1');
}

/** Set the system theme before the app renders so there is no flash of the wrong colors. */
export function initTheme(): Theme {
  const theme = systemTheme();
  applyTheme(theme);
  return theme;
}

export function useTheme(storedTheme: Theme | null, onSave: (theme: Theme) => Promise<void>) {
  const [system, setSystem] = useState<Theme>(() => systemTheme());
  const theme = storedTheme ?? system;

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    if (storedTheme) return;
    const media = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!media) return;
    const sync = () => setSystem(media.matches ? 'dark' : 'light');
    media.addEventListener?.('change', sync);
    return () => media.removeEventListener?.('change', sync);
  }, [storedTheme]);

  const toggleTheme = useCallback(() => {
    const previous = theme;
    const next: Theme = previous === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    void onSave(next).catch(() => applyTheme(previous));
  }, [theme, onSave]);

  return { theme, toggleTheme };
}
