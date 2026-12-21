/**
 * layouts/Topbar.tsx
 * ----------------------------------------------------------------------------
 * The frosted top bar: a hamburger (below md) to open the sidebar, the theme
 * toggle, and a user menu with an avatar.
 */

import { useState } from 'react';
import { LogOut, Menu, Sparkles } from 'lucide-react';
import { Button } from '../components/ui/button';
import { ThemeToggle } from '../components/shared/ThemeToggle';
import { useAuth } from '../features/auth/AuthContext';

/** Up to two initials from a display name, e.g. "Demo Driver" -> "DD". */
function initialsOf(name?: string) {
  if (!name) return '?';
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join('');
}

export function Topbar({ onOpenSidebar }: { onOpenSidebar: () => void }) {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  // Animations are on unless the user turned them off (kept in localStorage, applied via <html data-motion>).
  const [motionOn, setMotionOn] = useState(() => document.documentElement.dataset.motion !== 'off');

  function toggleMotion() {
    const next = !motionOn;
    setMotionOn(next);
    if (next) delete document.documentElement.dataset.motion;
    else document.documentElement.dataset.motion = 'off';
    localStorage.setItem('carcare-motion', next ? 'on' : 'off');
  }

  return (
    <header className="glass sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border/60 px-4 md:px-8">
      {/* Hamburger: only below md, where the sidebar is a drawer. */}
      <Button variant="ghost" size="icon" className="md:hidden" onClick={onOpenSidebar} aria-label="Open menu">
        <Menu className="h-5 w-5" />
      </Button>

      <div className="ml-auto flex items-center gap-2">
        <ThemeToggle />

        {/* User menu: avatar with initials, opens a small panel. */}
        <div className="relative">
          <button
            onClick={() => setMenuOpen((o) => !o)}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            className="flex items-center gap-2.5 rounded-xl py-1 pl-1 pr-2.5 transition-colors duration-200 hover:bg-muted/70"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary ring-1 ring-primary/30">
              {initialsOf(user?.name)}
            </span>
            <span className="hidden text-sm font-medium md:inline">{user?.name}</span>
          </button>

          {menuOpen && (
            <>
              {/* Click-away backdrop. */}
              <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
              <div
                role="menu"
                className="absolute right-0 z-20 mt-2 w-56 origin-top-right animate-scale-in rounded-xl border border-border bg-card p-1.5 shadow-xl shadow-black/20"
              >
                <div className="px-3 py-2">
                  <p className="text-sm font-medium">{user?.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
                </div>
                <div className="my-1 h-px bg-border" />
                <button
                  role="menuitemcheckbox"
                  aria-checked={motionOn}
                  onClick={toggleMotion}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-muted"
                >
                  <Sparkles className="h-4 w-4" />
                  Animations
                  <span className="ml-auto text-xs text-muted-foreground">{motionOn ? 'On' : 'Off'}</span>
                </button>
                <button
                  role="menuitem"
                  onClick={logout}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-destructive transition-colors hover:bg-destructive/10"
                >
                  <LogOut className="h-4 w-4" />
                  Log out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
