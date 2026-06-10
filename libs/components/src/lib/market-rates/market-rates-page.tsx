import { DashboardStats, TimePeriod, useEnergyDashboard } from '../shared/use-energy-dashboard';
import { useEnergyConnections, useMarketRate } from '@energy-broker/api-client';
import { Alert } from 'react-bootstrap';
import { EnergyProviderConnectionResponse } from '@energy-broker/shared';
import { MarketRateConnectionCard } from './market-rate-connection-card';
import { MarketRateHero } from './market-rate-hero';
import { MarketRateSavingsCallout } from './market-rate-savings-callout';
import { MarketRateZipForm } from './market-rate-zip-form';
import { PageSpinner } from '../shared/page-spinner';
import { useAllEnergyConnectionsMeterEntries } from '../overview/use-all-energy-connections-meter-entries';
import { useState } from 'react';

// Fetches market rate for a single connection and renders its card
interface MarketRateConnectionSectionProps {
  connection: EnergyProviderConnectionResponse
  dashboardStats: DashboardStats
  effectiveRatePerKwh: number | null
}

function MarketRateConnectionSection({
  connection,
  dashboardStats,
  effectiveRatePerKwh,
}: MarketRateConnectionSectionProps) {
  const connectionType = connection.energyProvider.type === 'gas' ? 'gas' : 'electrical';
  const { data: marketRate } = useMarketRate(connection.primaryZip, connectionType);

  return (
    <MarketRateConnectionCard
      connection={connection}
      effectiveRatePerKwh={effectiveRatePerKwh}
      marketRate={marketRate}
      totalConsumptionKwh={dashboardStats.totalConsumptionKwh}
      type={connectionType}
    />
  );
}

// Displays zip-form-submitted benchmarks with no personal rate
interface ZipLookupResultProps {
  type: 'electrical' | 'gas'
  zip: string
}

function ZipLookupResult({ type, zip }: ZipLookupResultProps) {
  const { data: marketRate, isLoading } = useMarketRate(zip, type);

  if (isLoading) return <PageSpinner label="Looking up rates..." />;
  if (!marketRate || !marketRate.available) {
    return (
      <Alert variant="warning">
        Rate data not available for ZIP
        {' '}
        {zip}
        . Try another zip code.
      </Alert>
    );
  }

  return (
    <MarketRateHero
      effectiveRatePerKwh={null}
      marketRate={marketRate}
      type={type}
    />
  );
}

// Separate component to call useMarketRate for hero (avoids conditional hook)
interface MarketRateHeroSectionProps {
  connectionType: 'electrical' | 'gas'
  effectiveRatePerKwh: number | null
  dashboardStats: DashboardStats
  zip: string
}

function MarketRateHeroSection({
  connectionType,
  dashboardStats,
  effectiveRatePerKwh,
  zip,
}: MarketRateHeroSectionProps) {
  const { data: marketRate } = useMarketRate(zip, connectionType);

  if (!marketRate || !marketRate.available) return null;

  return (
    <>
      <MarketRateHero
        effectiveRatePerKwh={effectiveRatePerKwh}
        marketRate={marketRate}
        type={connectionType}
      />
      {effectiveRatePerKwh !== null && (
        <MarketRateSavingsCallout
          effectiveRatePerKwh={effectiveRatePerKwh}
          marketRate={marketRate}
          totalConsumptionKwh={dashboardStats.totalConsumptionKwh}
          type={connectionType}
        />
      )}
    </>
  );
}

export function MarketRatesPage() {
  const [selectedPeriod] = useState<TimePeriod>('3m');
  const [lookupParams, setLookupParams] = useState<{ type: 'electrical' | 'gas', zip: string } | null>(null);

  const { data: connections = [], isLoading: connectionsLoading } = useEnergyConnections();
  const activeConnections = connections.filter(c => new Date(c.expiresAt) > new Date());

  const { meterEntries, summariesLoading, usagePointsLoading } = useAllEnergyConnectionsMeterEntries(
    activeConnections,
  );

  const { dashboardStats } = useEnergyDashboard(meterEntries, selectedPeriod);

  const firstConnection = activeConnections[0] ?? null;
  const firstConnectionType = firstConnection?.energyProvider.type === 'gas' ? 'gas' : 'electrical';

  // Computed once; passed to sub-components that need it
  const effectiveRatePerKwh = dashboardStats.totalConsumptionKwh > 0
    ? dashboardStats.totalCostDollars / dashboardStats.totalConsumptionKwh
    : null;

  if (connectionsLoading || usagePointsLoading) {
    return <PageSpinner />;
  }

  // No connections: show zip lookup form
  if (!activeConnections.length) {
    return (
      <>
        <MarketRateZipForm onSubmit={(zip, type) => setLookupParams({ type, zip })} />
        {lookupParams && (
          <ZipLookupResult type={lookupParams.type} zip={lookupParams.zip} />
        )}
      </>
    );
  }

  if (summariesLoading) {
    return <PageSpinner label="Loading energy data..." />;
  }

  return (
    <div>
      <h2 className="mb-3">Rate Comparison</h2>

      {firstConnection?.primaryZip && (
        <MarketRateHeroSection
          connectionType={firstConnectionType}
          dashboardStats={dashboardStats}
          effectiveRatePerKwh={effectiveRatePerKwh}
          zip={firstConnection.primaryZip}
        />
      )}

      {activeConnections.length > 1 && (
        <>
          <h5 className="mb-2 mt-3">By connection</h5>
          {activeConnections.map(connection => (
            <MarketRateConnectionSection
              connection={connection}
              dashboardStats={dashboardStats}
              effectiveRatePerKwh={effectiveRatePerKwh}
              key={connection.id}
            />
          ))}
        </>
      )}
    </div>
  );
}
