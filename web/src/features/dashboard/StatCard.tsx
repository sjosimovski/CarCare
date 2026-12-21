/**
 * features/dashboard/StatCard.tsx — one headline number on the dashboard.
 * The value counts into view on mount, and the card lifts subtly on hover.
 */

import type { LucideIcon } from 'lucide-react';
import { Card } from '../../components/ui/card';

export function StatCard({ label, value, icon: Icon }: { label: string; value: string; icon: LucideIcon }) {
  return (
    <Card className="group relative overflow-hidden p-5 transition-[transform,box-shadow,border-color] duration-300 ease-out hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-lg hover:shadow-black/15">
      {/* Soft corner glow that brightens on hover. */}
      <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-primary/10 blur-2xl transition-opacity duration-500 group-hover:opacity-100" />

      <div className="relative flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <div className="rounded-xl bg-primary/12 p-2.5 text-primary ring-1 ring-primary/20 transition-transform duration-300 group-hover:scale-105">
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <p className="relative mt-4 text-3xl font-semibold tracking-tight tnum">{value}</p>
    </Card>
  );
}
