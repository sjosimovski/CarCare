/**
 * layouts/AuthLayout.tsx
 * ----------------------------------------------------------------------------
 * The layout for the login + register pages: a brand panel on wide screens and
 * the form card beside it (stacked on phones). If the user is already logged
 * in, it bounces them to the dashboard.
 */

import { Navigate, Outlet } from 'react-router-dom';
import { Car, Gauge, Receipt, Wrench } from 'lucide-react';
import { useAuth } from '../features/auth/AuthContext';
import { FullPageSpinner } from '../components/shared/Spinner';

const HIGHLIGHTS = [
  { icon: Car, text: 'Every vehicle in one garage' },
  { icon: Wrench, text: 'Services, repairs and parts logged' },
  { icon: Receipt, text: 'Spend tracked per car and per type' },
  { icon: Gauge, text: 'Mileage kept current at each visit' },
];

export function AuthLayout() {
  const { user, loading } = useAuth();

  if (loading) return <FullPageSpinner />;
  if (user) return <Navigate to="/" replace />;

  return (
    <div className="aurora grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      {/* Brand panel: wide screens only. */}
      <aside className="relative hidden flex-col justify-between overflow-hidden border-r border-border/60 bg-sidebar p-12 lg:flex">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/30">
            <Car className="h-5 w-5" />
          </div>
          <span className="text-lg font-semibold tracking-tight">CarCare</span>
        </div>

        <div className="stagger max-w-md">
          <h2 className="text-4xl font-semibold leading-tight tracking-tight">
            Keep every service on record.
          </h2>
          <p className="mt-4 text-base text-muted-foreground">
            Costs, mileage and service history for all your vehicles.
          </p>
          <ul className="mt-10 flex flex-col gap-4">
            {HIGHLIGHTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-sm text-foreground/90">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/12 text-primary">
                  <Icon className="h-4 w-4" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-muted-foreground/70">Vehicle Service History Management System</p>
      </aside>

      {/* Form column. */}
      <div className="flex flex-col items-center justify-center gap-8 p-6">
        <div className="flex items-center gap-2.5 lg:hidden">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-md shadow-primary/30">
            <Car className="h-5 w-5" />
          </div>
          <span className="text-lg font-semibold tracking-tight">CarCare</span>
        </div>

        <div className="animate-fade-up w-full max-w-sm">
          <Outlet />
        </div>

        <p className="text-xs text-muted-foreground lg:hidden">Vehicle Service History Management System</p>
      </div>
    </div>
  );
}
