import { useEffect, useLayoutEffect, useState } from 'react';

type Theme = 'light' | 'dark';

const THEME_KEY = 'novaskill.theme';
const DARK_SCHEME = '(prefers-color-scheme: dark)';

const getSavedTheme = (): Theme | null => {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === 'light' || saved === 'dark' ? saved : null;
  } catch {
    return null;
  }
};

const saveTheme = (theme: Theme) => {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // При запрете записи выбор действует до перезагрузки.
  }
};

export const useTheme = () => {
  const [preference, setPreference] = useState(getSavedTheme);
  const [scheme] = useState(() => window.matchMedia?.(DARK_SCHEME));
  const [isSystemDark, setSystemDark] = useState(scheme?.matches);
  const theme = preference ?? (isSystemDark ? 'dark' : 'light');

  useEffect(() => {
    if (preference || !scheme) return;

    const handleChange = () => setSystemDark(scheme.matches);
    scheme.addEventListener('change', handleChange);
    return () => scheme.removeEventListener('change', handleChange);
  }, [preference, scheme]);

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setPreference(next);
    saveTheme(next);
  };

  return { theme, toggleTheme };
};
