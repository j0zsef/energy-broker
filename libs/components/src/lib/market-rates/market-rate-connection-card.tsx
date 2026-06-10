import './market-rate-connection-card.scss';
import { EnergyProviderConnectionResponse, MarketRateResponse } from '@energy-broker/shared';
import { DeltaBadge } from '../shared/delta-badge';

interface MarketRateConnectionCardProps {
  connection: EnergyProviderConnectionResponse
  effectiveRatePerKwh: number | null
  marketRate: MarketRateResponse | undefined
  totalConsumptionKwh: number
  type: 'electrical' | 'gas'
}

export function MarketRateConnectionCard({
  connection,
  effectiveRatePerKwh,
  marketRate,
  totalConsumptionKwh,
  type,
}: MarketRateConnectionCardProps) {
  const providerName = connection.energyProvider.fullName || connection.energyProvider.name;
  const unit = type === 'gas' ? 'therm' : 'kWh';

  const deltaPct = (effectiveRatePerKwh !== null && marketRate?.available && marketRate.areaRatePerKwh)
    ? ((effectiveRatePerKwh - marketRate.areaRatePerKwh) / marketRate.areaRatePerKwh) * 100
    : null;

  const annualizedDollars = (deltaPct !== null && marketRate?.available && marketRate.areaRatePerKwh)
    ? Math.abs((effectiveRatePerKwh! - marketRate.areaRatePerKwh) * totalConsumptionKwh * 4)
    : null;

  return (
    <div className="market-rate-connection-card">
      <div className="market-rate-connection-card__header">
        <div className="market-rate-connection-card__name">
          {providerName}
        </div>
        {deltaPct !== null && (
          <DeltaBadge
            invertColor
            value={deltaPct}
          />
        )}
      </div>
      <div className="market-rate-connection-card__meta">
        {`${connection.energyProvider.type} · ZIP ${connection.primaryZip ?? '—'}`}
      </div>

      {(!marketRate || !marketRate.available)
        ? (
            <div className="market-rate-connection-card__unavailable">
              Rate data temporarily unavailable
            </div>
          )
        : (
            <div className="market-rate-connection-card__rates">
              {effectiveRatePerKwh !== null && (
                <div>
                  <div className="market-rate-connection-card__rate-label">
                    Your rate
                  </div>
                  <div className="market-rate-connection-card__rate-value">
                    {`$${effectiveRatePerKwh.toFixed(3)}/${unit}`}
                  </div>
                </div>
              )}
              {marketRate.areaRatePerKwh !== null && (
                <div>
                  <div className="market-rate-connection-card__rate-label">
                    Area avg
                  </div>
                  <div className="market-rate-connection-card__rate-value">
                    {`$${marketRate.areaRatePerKwh.toFixed(3)}/${unit}`}
                  </div>
                </div>
              )}
              {marketRate.stateRatePerKwh !== null && (
                <div>
                  <div className="market-rate-connection-card__rate-label">
                    {`${marketRate.stateName} avg`}
                  </div>
                  <div className="market-rate-connection-card__rate-value">
                    {`$${marketRate.stateRatePerKwh.toFixed(3)}/${unit}`}
                  </div>
                </div>
              )}
              {annualizedDollars !== null && (
                <div>
                  <div className="market-rate-connection-card__rate-label">
                    Annual impact
                  </div>
                  <div className="market-rate-connection-card__rate-value">
                    {deltaPct! < 0
                      ? `−$${annualizedDollars.toFixed(0)}/yr`
                      : `+$${annualizedDollars.toFixed(0)}/yr`}
                  </div>
                </div>
              )}
            </div>
          )}
    </div>
  );
}
