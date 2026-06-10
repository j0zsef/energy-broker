import { STATE_NAMES, zipToState } from './zip-to-state.js';

export interface EiaRateResult {
  nationalRatePerKwh: number
  stateName: string
  stateRatePerKwh: number
}

interface EiaElectricDataPoint {
  price?: string
}

interface EiaGasDataPoint {
  value?: string
}

interface EiaResponse<T> {
  response?: { data?: T[] }
}

function buildElecUrl(stateId: string, apiKey: string): string {
  const url = new URL('https://api.eia.gov/v2/electricity/retail-sales/data');
  url.searchParams.set('api_key', apiKey);
  url.searchParams.set('frequency', 'monthly');
  url.searchParams.append('data[]', 'price');
  url.searchParams.append('facets[sectorName][]', 'residential');
  url.searchParams.append('facets[stateid][]', stateId);
  url.searchParams.append('sort[0][column]', 'period');
  url.searchParams.append('sort[0][direction]', 'desc');
  url.searchParams.set('length', '1');
  url.searchParams.set('offset', '0');
  return url.toString();
}

function buildGasUrl(duoarea: string, apiKey: string): string {
  const url = new URL('https://api.eia.gov/v2/natural-gas/pri/sum/data');
  url.searchParams.set('api_key', apiKey);
  url.searchParams.set('frequency', 'monthly');
  url.searchParams.append('data[]', 'value');
  url.searchParams.append('facets[process][]', 'PRS');
  url.searchParams.append('facets[duoarea][]', duoarea);
  url.searchParams.append('sort[0][column]', 'period');
  url.searchParams.append('sort[0][direction]', 'desc');
  url.searchParams.set('length', '1');
  url.searchParams.set('offset', '0');
  return url.toString();
}

async function fetchEiaElectricalRate(stateCode: string, apiKey: string): Promise<EiaRateResult | null> {
  const [stateRes, nationalRes] = await Promise.all([
    fetch(buildElecUrl(stateCode, apiKey)),
    fetch(buildElecUrl('US', apiKey)),
  ]);

  if (!stateRes.ok || !nationalRes.ok) return null;

  const [stateJson, nationalJson] = await Promise.all([
    stateRes.json() as Promise<EiaResponse<EiaElectricDataPoint>>,
    nationalRes.json() as Promise<EiaResponse<EiaElectricDataPoint>>,
  ]);

  const statePrice = stateJson.response?.data?.[0]?.price;
  const nationalPrice = nationalJson.response?.data?.[0]?.price;
  if (statePrice == null || nationalPrice == null) return null;

  const stateRate = Math.round(Number(statePrice) / 100 * 1e10) / 1e10;
  const nationalRate = Math.round(Number(nationalPrice) / 100 * 1e10) / 1e10;
  if (!Number.isFinite(stateRate) || !Number.isFinite(nationalRate)) return null;

  return {
    nationalRatePerKwh: nationalRate,
    stateName: STATE_NAMES[stateCode] ?? stateCode,
    stateRatePerKwh: stateRate,
  };
}

async function fetchEiaGasRate(stateCode: string, apiKey: string): Promise<EiaRateResult | null> {
  const stateDuoarea = `S${stateCode}`;
  const [stateRes, nationalRes] = await Promise.all([
    fetch(buildGasUrl(stateDuoarea, apiKey)),
    fetch(buildGasUrl('US', apiKey)),
  ]);

  if (!stateRes.ok || !nationalRes.ok) return null;

  const [stateJson, nationalJson] = await Promise.all([
    stateRes.json() as Promise<EiaResponse<EiaGasDataPoint>>,
    nationalRes.json() as Promise<EiaResponse<EiaGasDataPoint>>,
  ]);

  const stateValue = stateJson.response?.data?.[0]?.value;
  const nationalValue = nationalJson.response?.data?.[0]?.value;
  if (stateValue == null || nationalValue == null) return null;

  const stateRate = Math.round(Number(stateValue) / 10 * 1e10) / 1e10;
  const nationalRate = Math.round(Number(nationalValue) / 10 * 1e10) / 1e10;
  if (!Number.isFinite(stateRate) || !Number.isFinite(nationalRate)) return null;

  // EIA gas prices in $/MCF; 1 MCF ≈ 10 therms
  return {
    nationalRatePerKwh: nationalRate,
    stateName: STATE_NAMES[stateCode] ?? stateCode,
    stateRatePerKwh: stateRate,
  };
}

export async function fetchEiaRate(
  zip: string,
  type: 'electrical' | 'gas',
  apiKey: string,
): Promise<EiaRateResult | null> {
  const stateCode = zipToState(zip);
  if (!stateCode) return null;

  try {
    return await (type === 'electrical'
      ? fetchEiaElectricalRate(stateCode, apiKey)
      : fetchEiaGasRate(stateCode, apiKey));
  }
  catch {
    return null;
  }
}
