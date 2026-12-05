import { useEffect } from 'react';
import { useTheme } from '../lib/theme';

/**
 * Keeps browser chrome in step with the active theme (light | dark).
 * The theme itself lives on <html data-theme> and is applied before first
 * paint by index.html; toggle it with useTheme() from src/lib/theme.js.
 */
export function ThemeProvider({ children }) {
  const { theme } = useTheme();
  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) return;
    meta.setAttribute('content', getComputedStyle(document.documentElement).getPropertyValue('--background').trim());
  }, [theme]);
  return children;
}
