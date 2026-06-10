export interface OpenEiRateResult {
  ratePerKwh: number
  utilityName: string
}

interface OpenEiItem {
  energyratestructure?: Array<Array<{ rate?: number | string }>>
  servicetype?: string
  utility?: string
}

interface OpenEiResponse {
  items?: OpenEiItem[]
}

export async function fetchOpenEiRate(
  zip: string,
  type: 'electrical' | 'gas',
  apiKey: string,
): Promise<OpenEiRateResult | null> {
  const serviceType = type === 'electrical' ? 'Electric' : 'Gas';
  const url = new URL('https://api.openei.org/utility_rates');
  url.searchParams.set('address', zip);
  url.searchParams.set('api_key', apiKey);
  url.searchParams.set('approved', 'true');
  url.searchParams.set('format', 'json');
  url.searchParams.set('is_default', 'true');
  url.searchParams.set('sector', 'Residential');
  url.searchParams.set('version', '7');

  try {
    const response = await fetch(url.toString());
    if (!response.ok) return null;

    const json = await response.json() as OpenEiResponse;
    const item = json.items?.find(i => i.servicetype === serviceType);
    if (!item) return null;

    const raw = item.energyratestructure?.[0]?.[0]?.rate;
    const rate = typeof raw === 'number' ? raw : Number(raw);
    if (!isFinite(rate)) return null;

    return {
      ratePerKwh: rate,
      utilityName: item.utility ?? '',
    };
  }
  catch {
    return null;
  }
}
