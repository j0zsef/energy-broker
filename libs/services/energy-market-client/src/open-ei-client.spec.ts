import { fetchOpenEiRate } from './open-ei-client.js';

const ELECTRICAL_ITEM = {
  energyratestructure: [[{ rate: 0.142 }]],
  servicetype: 'Electric',
  utility: 'Pacific Gas & Electric Co.',
};

const GAS_ITEM = {
  energyratestructure: [[{ rate: 1.41 }]],
  servicetype: 'Gas',
  utility: 'SoCalGas',
};

function mockFetch(body: unknown, ok = true) {
  jest.spyOn(global, 'fetch').mockResolvedValueOnce({
    json: () => Promise.resolve(body),
    ok,
  } as Response);
}

afterEach(() => {
  jest.restoreAllMocks();
});

describe('fetchOpenEiRate', () => {
  it('returns rate and utility name for electrical', async () => {
    mockFetch({ items: [ELECTRICAL_ITEM, GAS_ITEM] });
    const result = await fetchOpenEiRate('94102', 'electrical', 'test-key');
    expect(result).toEqual({ ratePerKwh: 0.142, utilityName: 'Pacific Gas & Electric Co.' });
  });

  it('returns rate and utility name for gas', async () => {
    mockFetch({ items: [ELECTRICAL_ITEM, GAS_ITEM] });
    const result = await fetchOpenEiRate('94102', 'gas', 'test-key');
    expect(result).toEqual({ ratePerKwh: 1.41, utilityName: 'SoCalGas' });
  });

  it('returns null when no matching servicetype found', async () => {
    mockFetch({ items: [GAS_ITEM] });
    const result = await fetchOpenEiRate('94102', 'electrical', 'test-key');
    expect(result).toBeNull();
  });

  it('returns null when items is empty', async () => {
    mockFetch({ items: [] });
    const result = await fetchOpenEiRate('94102', 'electrical', 'test-key');
    expect(result).toBeNull();
  });

  it('returns null when energyratestructure is missing', async () => {
    mockFetch({ items: [{ servicetype: 'Electric', utility: 'PG&E' }] });
    const result = await fetchOpenEiRate('94102', 'electrical', 'test-key');
    expect(result).toBeNull();
  });

  it('returns null on HTTP error', async () => {
    mockFetch({}, false);
    const result = await fetchOpenEiRate('94102', 'electrical', 'test-key');
    expect(result).toBeNull();
  });

  it('returns null on network error', async () => {
    jest.spyOn(global, 'fetch').mockRejectedValueOnce(new Error('Network error'));
    const result = await fetchOpenEiRate('94102', 'electrical', 'test-key');
    expect(result).toBeNull();
  });

  it('returns rate for a zero-rate tier', async () => {
    mockFetch({ items: [{ energyratestructure: [[{ rate: 0 }]], servicetype: 'Electric', utility: 'PG&E' }] });
    const result = await fetchOpenEiRate('94102', 'electrical', 'test-key');
    expect(result).toEqual({ ratePerKwh: 0, utilityName: 'PG&E' });
  });

  it('returns null for a NaN rate', async () => {
    mockFetch({ items: [{ energyratestructure: [[{ rate: NaN }]], servicetype: 'Electric', utility: 'PG&E' }] });
    const result = await fetchOpenEiRate('94102', 'electrical', 'test-key');
    expect(result).toBeNull();
  });
});
