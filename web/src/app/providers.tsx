/**
 * app/providers.tsx
 * ----------------------------------------------------------------------------
 * Wraps the app in every global context, in the right order:
 *   QueryClientProvider → data fetching/caching (TanStack Query)
 *   ThemeProvider       → light/dark
 *   ToastProvider       → notifications
 *   AuthProvider        → the logged-in user (depends on toast/query being up)
 */

import { useState, type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from './theme';
import { ToastProvider } from '../components/ui/toast';
import { AuthProvider } from '../features/auth/AuthContext';

export function AppProviders({ children }: { children: ReactNode }) {
  // Create the QueryClient once (useState initialiser), not on every render.
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            // Don't refetch just because the window regained focus — calmer UX.
            refetchOnWindowFocus: false,
            // Treat data as fresh for 30s to avoid redundant refetches.
            staleTime: 30_000,
            retry: 1,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>{children}</AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
