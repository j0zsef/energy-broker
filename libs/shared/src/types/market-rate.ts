export interface MarketRateData {
  available: true
  areaRatePerKwh: number | null
  fetchedAt: string
  nationalRatePerKwh: number | null
  source: 'openei+eia'
  stateName: string
  stateRatePerKwh: number | null
  type: 'electrical' | 'gas'
  utilityName: string | null
  zip: string
}

export interface MarketRateUnavailable {
  available: false
}

export type MarketRateResponse = MarketRateData | MarketRateUnavailable;
