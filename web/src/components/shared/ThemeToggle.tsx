/**
 * components/shared/ThemeToggle.tsx — the sun/moon button in the top bar.
 * Clicking it ripples the new theme outward from the button; the icon swaps
 * with a small spin so the button itself feels responsive too.
 */

import { Moon, Sun } from 'lucide-react';
import { Button } from '../ui/button';
import { useTheme } from '../../app/theme';

export function ThemeToggle() {
  const { theme, toggle } = useTheme();
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label="Toggle theme"
      onClick={(e) => {
        // Start the ripple from the centre of the button (also right for keyboard use).
        const rect = e.currentTarget.getBoundingClientRect();
        toggle({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
      }}
    >
      {/* key={theme} remounts the icon on change, which replays its entrance animation. */}
      {theme === 'dark' ? (
        <Sun key="sun" className="h-5 w-5 animate-icon-swap" />
      ) : (
        <Moon key="moon" className="h-5 w-5 animate-icon-swap" />
      )}
    </Button>
  );
}
