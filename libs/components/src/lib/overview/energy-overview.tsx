import { TimePeriod, useEnergyDashboard } from '../shared/use-energy-dashboard';
import { useCarbonOrders, useEnergyConnections, useMarketRate } from '@energy-broker/api-client';
import { Alert } from 'react-bootstrap';
import { CarbonNudge } from './carbon-nudge';
import { CostTrendChart } from '../shared/cost-trend-chart';
import { EnergyEmptyState } from './energy-empty-state';
import { EnergyOverviewHero } from './energy-overview-hero';
import { EnergyProviderCards } from './energy-provider-cards';
import { EnergyProviderContext } from './energy-provider-context';
import { EnergyTimePeriodTabs } from '../shared/energy-time-period-tabs';
import { MarketRateData } from '@energy-broker/shared';
import { MarketRateNudge } from '../market-rates/market-rate-nudge';
import { PageSpinner } from '../shared/page-spinner';
import { useAllEnergyConnectionsMeterEntries } from './use-all-energy-connections-meter-entries';
import { useState } from 'react';

// EnergyOverview data pipeline:
// 1. Fetch connections & carbon orders
// 2. Fetch meter entries across all active connections (useAllEnergyConnectionsMeterEntries)
// 3. Derive stats, charts, and provider breakdowns (useEnergyDashboard)
export function EnergyOverview() {
  const [selectedPeriod, setSelectedPeriod] = useState<TimePeriod>('3m');

  // 1. Connections & orders
  const { data: connections = [], isLoading: connectionsLoading } = useEnergyConnections();
  const { data: carbonSummary } = useCarbonOrders();
  const activeConnections = connections.filter(c => new Date(c.expiresAt) > new Date());
  const firstConnection = activeConnections[0] ?? null;
  const firstConnectionType = firstConnection?.energyProvider.type === 'gas' ? 'gas' : 'electrical';
  const { data: marketRate } = useMarketRate(
    firstConnection?.primaryZip ?? null,
    firstConnectionType,
  );

  // 2. Meter entries across all active connections
  const { meterEntries, meterMetadata, summariesLoading, usagePointsLoading } = useAllEnergyConnectionsMeterEntries(
    activeConnections,
  );

  // 3. Derived dashboard data
  const { dashboardStats, filteredMeters, periodLabel, providerDetails } = useEnergyDashboard(
    meterEntries, selectedPeriod,
  );

  if (connectionsLoading || usagePointsLoading) {
    return <PageSpinner />;
  }

  if (!activeConnections.length) {
    return <EnergyEmptyState />;
  }

  if (meterMetadata.length === 0) {
    return (
      <Alert variant="warning">
        No energy usage data available for your connected providers.
      </Alert>
    );
  }

  if (summariesLoading) {
    return <PageSpinner label="Loading energy data..." />;
  }

  const showMarketRateNudge = firstConnection !== null && marketRate?.available === true;

  return (
    <div>
      <EnergyProviderContext connections={activeConnections} />
      <EnergyOverviewHero
        activeProviderCount={providerDetails.length}
        periodLabel={periodLabel}
        stats={dashboardStats}
      />
      <EnergyTimePeriodTabs onSelect={setSelectedPeriod} selectedPeriod={selectedPeriod} />
      <CostTrendChart filteredMeters={filteredMeters} />
      <EnergyProviderCards providers={providerDetails} />
      <CarbonNudge
        carbonSummary={carbonSummary}
        emissionsMtCo2={dashboardStats.emissionsMtCo2}
      />
      {showMarketRateNudge && (
        <MarketRateNudge
          connection={firstConnection}
          dashboardStats={dashboardStats}
          marketRate={marketRate as MarketRateData}
        />
      )}
    </div>
  );
}
