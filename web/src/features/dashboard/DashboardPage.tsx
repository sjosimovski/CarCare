/**
 * features/dashboard/DashboardPage.tsx
 * ----------------------------------------------------------------------------
 * The landing page: four stat cards, three charts, and a recent-services list.
 * A vehicle filter and a date range narrow everything at once (the backend does
 * the aggregation; this page only renders the returned numbers).
 */

import { useState } from 'react';
import { CalendarX, Car, Coins, Receipt, Wrench, X } from 'lucide-react';
import { SERVICE_TYPE_LABELS } from '@carcare/shared';
import { PageHeader } from '../../components/shared/PageHeader';
import { EmptyState } from '../../components/shared/EmptyState';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Select } from '../../components/ui/select';
import { Input } from '../../components/ui/input';
import { Badge } from '../../components/ui/badge';
import { Skeleton } from '../../components/ui/skeleton';
import { formatDate, formatMoney } from '../../lib/formatters';
import { useVehicles } from '../vehicles/vehicles.hooks';
import { useServiceRecords } from '../service-records/service-records.hooks';
import { StatCard } from './StatCard';
import { SpendOverTimeChart } from './charts/SpendOverTimeChart';
import { SpendByTypeChart } from './charts/SpendByTypeChart';
import { SpendByVehicleChart } from './charts/SpendByVehicleChart';
import { useDashboardSummary } from './dashboard.hooks';

export function DashboardPage() {
  // Filters applied to the whole dashboard.
  const [vehicleId, setVehicleId] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  const { data: vehicles = [] } = useVehicles();
  const { data: summary, isLoading } = useDashboardSummary({
    vehicleId: vehicleId || undefined,
    from: from || undefined,
    to: to || undefined,
  });
  // Five most recent services for the side list, narrowed by the same filters as the charts.
  const { data: recent } = useServiceRecords({
    vehicleId: vehicleId || undefined,
    from: from || undefined,
    to: to || undefined,
    pageSize: 5,
  });

  const hasFilters = Boolean(vehicleId || from || to);
  function clearFilters() {
    setVehicleId('');
    setFrom('');
    setTo('');
  }

  const vehicleOptions = vehicles.map((v) => ({ value: v.id, label: `${v.make} ${v.model}` }));

  // Before any vehicles exist, guide the user instead of showing empty charts.
  if (!isLoading && vehicles.length === 0) {
    return (
      <div>
        <PageHeader title="Dashboard" subtitle="Your maintenance overview" />
        <EmptyState
          icon={Car}
          title="Welcome to CarCare"
          description="Add your first vehicle and log a service to see your costs analysed here."
        />
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Dashboard" subtitle="Your maintenance overview" />

      {/* Filters */}
      <div className="animate-fade-up mb-6 flex flex-wrap items-end gap-3">
        <Select
          options={vehicleOptions}
          placeholder="All vehicles"
          value={vehicleId}
          onChange={(e) => setVehicleId(e.target.value)}
          className="w-48"
        />
        <div>
          <label className="mb-1 block text-xs text-muted-foreground">From</label>
          <Input
            type="date"
            value={from}
            max={to || undefined}
            onChange={(e) => setFrom(e.target.value)}
            className="w-40"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-muted-foreground">To</label>
          <Input
            type="date"
            value={to}
            min={from || undefined}
            onChange={(e) => setTo(e.target.value)}
            className="w-40"
          />
        </div>
        {hasFilters && (
          <Button variant="ghost" onClick={clearFilters}>
            <X className="h-4 w-4" />
            Clear filters
          </Button>
        )}
      </div>

      {isLoading || !summary ? (
        <DashboardSkeleton />
      ) : summary.totals.serviceCount === 0 && hasFilters ? (
        // The filters are valid but nothing matches: say so, and offer a way out.
        <EmptyState
          icon={CalendarX}
          title="No services in this selection"
          description="Try a wider date range or a different vehicle."
          action={
            <Button variant="outline" onClick={clearFilters}>
              Clear filters
            </Button>
          }
        />
      ) : (
        <>
          {/* Stat cards */}
          <div className="stagger mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Total spend" value={formatMoney(summary.totals.totalSpend)} icon={Coins} />
            <StatCard label="Services" value={String(summary.totals.serviceCount)} icon={Wrench} />
            <StatCard label="Avg / service" value={formatMoney(summary.totals.averageCost)} icon={Receipt} />
            <StatCard label="Vehicles" value={String(summary.totals.vehicleCount)} icon={Car} />
          </div>

          {/* Charts */}
          <div className="stagger grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Spend over time</CardTitle>
              </CardHeader>
              <CardContent>
                {summary.spendOverTime.length ? (
                  <SpendOverTimeChart data={summary.spendOverTime} />
                ) : (
                  <NoData />
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>By service type</CardTitle>
              </CardHeader>
              <CardContent>
                {summary.spendByType.length ? <SpendByTypeChart data={summary.spendByType} /> : <NoData />}
              </CardContent>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Spend per vehicle</CardTitle>
              </CardHeader>
              <CardContent>
                {summary.spendByVehicle.length ? <SpendByVehicleChart data={summary.spendByVehicle} /> : <NoData />}
              </CardContent>
            </Card>

            {/* Recent services */}
            <Card>
              <CardHeader>
                <CardTitle>Recent services</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                {recent && recent.items.length > 0 ? (
                  recent.items.map((r) => (
                    <div key={r.id} className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{r.description}</p>
                        <p className="text-xs text-muted-foreground tnum">{formatDate(r.date)}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge tone="muted">{SERVICE_TYPE_LABELS[r.serviceType]}</Badge>
                        <span className="text-sm font-medium tnum">{formatMoney(r.totalCost)}</span>
                      </div>
                    </div>
                  ))
                ) : (
                  <NoData />
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}

/** Placeholder when a chart/list has no data for the current filters. */
function NoData() {
  return <p className="py-8 text-center text-sm text-muted-foreground">No data for this selection</p>;
}

/** Loading skeleton that mirrors the real layout. */
function DashboardSkeleton() {
  return (
    <>
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-24" />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Skeleton className="h-72 lg:col-span-2" />
        <Skeleton className="h-72" />
      </div>
    </>
  );
}
