import './market-rate-nudge.scss';
import { Button, Card } from 'react-bootstrap';
import { EnergyProviderConnectionResponse, MarketRateData } from '@energy-broker/shared';
import { DashboardStats } from '../shared/use-energy-dashboard';

interface MarketRateNudgeProps {
  connection: EnergyProviderConnectionResponse
  dashboardStats: DashboardStats
  marketRate: MarketRateData
}

export function MarketRateNudge({ connection, dashboardStats, marketRate }: MarketRateNudgeProps) {
  if (dashboardStats.totalConsumptionKwh <= 0) return null;
  if (!marketRate.areaRatePerKwh) return null;

  const effectiveRate = dashboardStats.totalCostDollars / dashboardStats.totalConsumptionKwh;
  const deltaPct = ((effectiveRate - marketRate.areaRatePerKwh) / marketRate.areaRatePerKwh) * 100;
  const providerName = connection.energyProvider.fullName || connection.energyProvider.name;
  const absDelta = Math.abs(deltaPct).toFixed(0);

  const bodyText = deltaPct < 0
    ? `Your ${providerName} rate is ${absDelta}% below your area average.`
    : `Your ${providerName} rate is ${absDelta}% above your area average.`;

  return (
    <Card className="market-rate-nudge">
      <Card.Body className="d-flex align-items-center gap-3">
        <div className="market-rate-nudge__icon">⚡</div>
        <div className="flex-grow-1">
          <div className="market-rate-nudge__headline">How does your rate compare?</div>
          <div className="market-rate-nudge__body">{bodyText}</div>
        </div>
        <Button as="a" href="/market-rates" size="sm" variant="primary">See breakdown</Button>
      </Card.Body>
    </Card>
  );
}
