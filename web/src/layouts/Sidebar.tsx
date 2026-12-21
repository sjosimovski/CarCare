/**
 * layouts/Sidebar.tsx
 * ----------------------------------------------------------------------------
 * The left navigation. Labelled items with a sliding-in accent bar on the active
 * route. Below the md breakpoint it is a drawer (controlled by `open` from
 * AppLayout); from md up it is a permanent, sticky sidebar.
 */

import { NavLink } from 'react-router-dom';
import { Car, LayoutDashboard, Wrench } from 'lucide-react';
import { cn } from '../lib/cn';

// The navigation items, declared as data so the list is easy to extend.
const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/vehicles', label: 'Vehicles', icon: Car, end: false },
  { to: '/service-history', label: 'Service history', icon: Wrench, end: false },
];

export function Sidebar({ open, onNavigate }: { open: boolean; onNavigate: () => void }) {
  return (
    <>
      {/* Mobile backdrop: tap to close the drawer. */}
      <div
        className={cn(
          'fixed inset-0 z-30 bg-black/50 backdrop-blur-[2px] transition-opacity duration-300 md:hidden',
          open ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
        onClick={onNavigate}
        aria-hidden="true"
      />

      <aside
        className={cn(
          // Phones: a fixed full-height drawer that slides in and out.
          'fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-border/60 bg-sidebar p-4 transition-transform duration-300 ease-out',
          // md and up: a permanent, sticky rail spanning the viewport height.
          'md:sticky md:top-0 md:h-screen md:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        {/* Brand */}
        <div className="mb-8 flex items-center gap-3 px-2 pt-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-md shadow-primary/30">
            <Car className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <p className="text-base font-semibold tracking-tight">CarCare</p>
            <p className="text-xs text-muted-foreground">Service history</p>
          </div>
        </div>

        <p className="mb-2 px-3 text-[11px] font-medium uppercase tracking-wider text-muted-foreground/80">Menu</p>

        {/* Nav links: icon + label, active item marked by an accent bar. */}
        <nav className="flex flex-col gap-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-[background-color,color] duration-200',
                  isActive
                    ? 'bg-primary/12 text-foreground'
                    : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
                )
              }
            >
              {({ isActive }) => (
                <>
                  {/* Accent bar on the active item. */}
                  <span
                    className={cn(
                      'absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-primary transition-all duration-300',
                      isActive ? 'opacity-100' : 'opacity-0',
                    )}
                  />
                  <Icon
                    className={cn(
                      'h-5 w-5 transition-transform duration-200 group-hover:scale-110',
                      isActive && 'text-primary',
                    )}
                  />
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <p className="mt-auto px-3 text-xs text-muted-foreground/70">Vehicle Service History</p>
      </aside>
    </>
  );
}
