import './market-rate-hero.scss';
import { Card } from 'react-bootstrap';
import { MarketRateData } from '@energy-broker/shared';
import { UnitTooltip } from '../shared/unit-tooltip';

interface MarketRateHeroProps {
  effectiveRatePerKwh: number | null
  marketRate: MarketRateData
  type: 'electrical' | 'gas'
}

export function MarketRateHero({ effectiveRatePerKwh, marketRate, type }: MarketRateHeroProps) {
  const unit = type === 'gas' ? 'therm' : 'kWh';

  return (
    <Card className="market-rate-hero">
      <Card.Body className="py-4">
        <div className="market-rate-hero__label">
          {effectiveRatePerKwh !== null ? 'Your effective rate' : `Area rates · ${marketRate.zip}`}
        </div>

        {effectiveRatePerKwh !== null
          ? (
              <div className="market-rate-hero__rate">
                {`$${effectiveRatePerKwh.toFixed(3)}`}
                <span className="market-rate-hero__rate-unit">{`/${unit}`}</span>
              </div>
            )
          : (
              <div className="market-rate-hero__no-data">
                Connect a provider to compare your personal rate
              </div>
            )}

        <div className="market-rate-hero__secondary">
          {marketRate.areaRatePerKwh !== null && (
            <div>
              <div className="market-rate-hero__secondary-label">Area avg (OpenEI)</div>
              <div className="market-rate-hero__secondary-value">
                {`$${marketRate.areaRatePerKwh.toFixed(3)}/`}
                <UnitTooltip unit={unit} />
              </div>
            </div>
          )}
          {marketRate.stateRatePerKwh !== null && (
            <div>
              <div className="market-rate-hero__secondary-label">
                {`${marketRate.stateName} avg (EIA)`}
              </div>
              <div className="market-rate-hero__secondary-value">
                {`$${marketRate.stateRatePerKwh.toFixed(3)}/`}
                <UnitTooltip unit={unit} />
              </div>
            </div>
          )}
          {marketRate.nationalRatePerKwh !== null && (
            <div>
              <div className="market-rate-hero__secondary-label">National avg (EIA)</div>
              <div className="market-rate-hero__secondary-value">
                {`$${marketRate.nationalRatePerKwh.toFixed(3)}/`}
                <UnitTooltip unit={unit} />
              </div>
            </div>
          )}
          {marketRate.utilityName && (
            <div>
              <div className="market-rate-hero__secondary-label">Area utility</div>
              <div className="market-rate-hero__secondary-value">{marketRate.utilityName}</div>
            </div>
          )}
        </div>
      </Card.Body>
    </Card>
  );
}
