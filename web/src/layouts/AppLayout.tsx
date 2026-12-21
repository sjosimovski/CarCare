/**
 * layouts/AppLayout.tsx
 * ----------------------------------------------------------------------------
 * The shell around every signed-in page: sidebar + top bar + the routed page
 * content (<Outlet/>). Owns the mobile sidebar open/close state.
 */

import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

export function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  // Re-running the page entrance on every route change keeps navigation feeling alive.
  const { pathname } = useLocation();

  return (
    <div className="aurora flex min-h-screen">
      <Sidebar open={sidebarOpen} onNavigate={() => setSidebarOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onOpenSidebar={() => setSidebarOpen(true)} />
        {/* Content: max-w keeps it readable on wide screens; the key replays the entrance per route. */}
        <main key={pathname} className="mx-auto w-full max-w-6xl flex-1 p-4 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
