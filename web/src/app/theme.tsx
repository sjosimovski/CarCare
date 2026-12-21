/**
 * app/theme.tsx
 * ----------------------------------------------------------------------------
 * Light/dark theme state. It toggles the `dark` class on <html> (which is what
 * our CSS variables react to) and remembers the choice in localStorage so it
 * survives refreshes. The initial value matches the inline script in
 * index.html, so there is never a flash of the wrong theme.
 */

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';

type Theme = 'light' | 'dark';
const STORAGE_KEY = 'carcare-theme';

interface ThemeApi {
  theme: Theme;
  /** Switch theme. Pass the click position so the change can ripple out from it. */
  toggle: (origin?: { x: number; y: number }) => void;
}

const ThemeContext = createContext<ThemeApi | null>(null);

/** Read the current theme from <html> (already set by the pre-paint script). */
function getInitialTheme(): Theme {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}
// Note: the pre-paint script in index.html defaults to 'dark' when nothing is saved.

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);

  // Whenever theme changes: update <html> and persist the choice.
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem(STORAGE_KEY, theme);
  }, [theme]);

  const toggle = (origin?: { x: number; y: number }) => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    const root = document.documentElement;

    // Flip the class right away (so the browser's "after" snapshot is the new
    // theme) and commit React's state synchronously so charts recolour with it.
    const apply = () => {
      root.classList.toggle('dark', next === 'dark');
      flushSync(() => setTheme(next));
    };

    // Animations switched off in the user menu: switch instantly.
    if (root.dataset.motion === 'off') {
      apply();
      return;
    }

    // Best case: View Transitions. The new theme is revealed as a circle that
    // grows from the button until it covers the whole screen.
    if (origin && typeof document.startViewTransition === 'function') {
      const { x, y } = origin;
      const radius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y),
      );
      const transition = document.startViewTransition(apply);
      transition.ready
        .then(() => {
          root.animate(
            { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
            { duration: 650, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)' },
          );
        })
        // A second click mid-animation skips the first transition; that is fine.
        .catch(() => {});
      return;
    }

    // Fallback (older browsers): fade the colours for a moment.
    root.classList.add('theme-fade');
    apply();
    window.setTimeout(() => root.classList.remove('theme-fade'), 450);
  };

  return <ThemeContext.Provider value={{ theme, toggle }}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeApi {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>');
  return ctx;
}
