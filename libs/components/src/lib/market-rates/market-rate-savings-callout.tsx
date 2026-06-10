import './market-rate-savings-callout.scss';
import { MarketRateData } from '@energy-broker/shared';

interface MarketRateSavingsCalloutProps {
  effectiveRatePerKwh: number
  marketRate: MarketRateData
  totalConsumptionKwh: number
  type: 'electrical' | 'gas'
}

export function MarketRateSavingsCallout({
  effectiveRatePerKwh,
  marketRate,
  totalConsumptionKwh,
  type,
}: MarketRateSavingsCalloutProps) {
  if (marketRate.areaRatePerKwh === null) return null;

  const unit = type === 'gas' ? 'therm' : 'kWh';
  const rateDelta = effectiveRatePerKwh - marketRate.areaRatePerKwh;
  // 3-month window × 4 = annualized
  const annualizedDollars = Math.abs(rateDelta * totalConsumptionKwh * 4);
  const isSaving = rateDelta < 0;

  const headline = isSaving
    ? `You're saving ~$${annualizedDollars.toFixed(0)}/yr vs. your area average`
    : `You're paying ~$${annualizedDollars.toFixed(0)}/yr more than your area average`;

  return (
    <div className={`market-rate-savings-callout market-rate-savings-callout--${isSaving ? 'saving' : 'overpaying'}`}>
      <div aria-hidden="true" className="market-rate-savings-callout__icon">{isSaving ? '💚' : '📈'}</div>
      <div>
        <div className="market-rate-savings-callout__headline">{headline}</div>
        <div className="market-rate-savings-callout__footnote">
          {`Based on last 3 months · $${Math.abs(rateDelta).toFixed(3)}/${unit} vs. area avg`}
        </div>
      </div>
    </div>
  );
}
