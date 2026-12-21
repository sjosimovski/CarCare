/**
 * features/service-records/ServiceTimeline.tsx
 * ----------------------------------------------------------------------------
 * A vertical timeline of a single vehicle's service history, newest at the top.
 * Each entry can be edited or deleted via the buttons passed up to the parent.
 */

import { Pencil, Trash2 } from 'lucide-react';
import { SERVICE_TYPE_LABELS, type ServiceRecord } from '@carcare/shared';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { formatDate, formatMileage, formatMoney } from '../../lib/formatters';

export function ServiceTimeline({
  records,
  onEdit,
  onDelete,
}: {
  records: ServiceRecord[];
  onEdit: (record: ServiceRecord) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <ol className="stagger relative flex flex-col gap-3 before:absolute before:bottom-4 before:left-[15px] before:top-4 before:w-px before:bg-gradient-to-b before:from-primary/50 before:via-border before:to-transparent">
      {records.map((r) => (
        <li
          key={r.id}
          className="group relative ml-9 rounded-xl border border-border/70 bg-background/40 p-4 transition-[border-color,background-color] duration-200 hover:border-primary/35 hover:bg-muted/30"
        >
          {/* The node on the timeline line. */}
          <span className="absolute -left-[27px] top-5 h-3 w-3 rounded-full bg-primary ring-4 ring-background transition-transform duration-300 group-hover:scale-125" />

          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="primary">{SERVICE_TYPE_LABELS[r.serviceType]}</Badge>
                <span className="text-sm text-muted-foreground tnum">{formatDate(r.date)}</span>
              </div>
              <p className="mt-2 font-medium">{r.description}</p>
              <p className="mt-0.5 text-sm text-muted-foreground tnum">
                {formatMileage(r.mileage)}
                {r.shopName ? ` · ${r.shopName}` : ''}
              </p>
            </div>

            <div className="flex flex-col items-end gap-1">
              <span className="text-base font-semibold tnum">{formatMoney(r.totalCost)}</span>
              <div className="flex gap-0.5 opacity-70 transition-opacity duration-200 group-hover:opacity-100">
                <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Edit" onClick={() => onEdit(r)}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Delete" onClick={() => onDelete(r.id)}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
