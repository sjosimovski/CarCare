/**
 * features/vehicles/VehicleCard.tsx — one vehicle shown as a card in the grid.
 * Clicking it navigates to the vehicle's detail page. Hover lifts the card and
 * brightens its accent edge.
 */

import { useNavigate } from 'react-router-dom';
import { Car, ChevronRight, Gauge } from 'lucide-react';
import { ENGINE_TYPE_LABELS, type Vehicle } from '@carcare/shared';
import { Card, CardContent } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { formatMileage } from '../../lib/formatters';

export function VehicleCard({ vehicle }: { vehicle: Vehicle }) {
  const navigate = useNavigate();

  return (
    <Card
      role="link"
      tabIndex={0}
      onClick={() => navigate(`/vehicles/${vehicle.id}`)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') navigate(`/vehicles/${vehicle.id}`);
      }}
      className="group cursor-pointer overflow-hidden transition-[transform,box-shadow,border-color] duration-300 ease-out hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl hover:shadow-black/20"
    >
      {/* Accent strip that draws in on hover. */}
      <div className="h-1 origin-left scale-x-0 bg-gradient-to-r from-primary to-cyan-400 transition-transform duration-500 group-hover:scale-x-100" />

      <CardContent className="p-5">
        <div className="mb-4 flex items-start justify-between">
          <div className="rounded-xl bg-primary/12 p-2.5 text-primary ring-1 ring-primary/20">
            <Car className="h-5 w-5" />
          </div>
          <Badge tone="primary">{ENGINE_TYPE_LABELS[vehicle.engineType]}</Badge>
        </div>

        <h3 className="text-lg font-semibold tracking-tight">
          {vehicle.make} {vehicle.model}
        </h3>
        <p className="text-sm text-muted-foreground">
          {vehicle.year}
          {vehicle.nickname ? ` · ${vehicle.nickname}` : ''}
        </p>

        <div className="mt-5 flex items-center justify-between border-t border-border/70 pt-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground tnum">
            <Gauge className="h-4 w-4" />
            {formatMileage(vehicle.currentMileage)}
          </div>
          <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform duration-300 group-hover:translate-x-1 group-hover:text-primary" />
        </div>
      </CardContent>
    </Card>
  );
}
