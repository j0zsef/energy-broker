import { fetchEiaRate } from './eia-client.js';

// Mock zip-to-state so tests don't depend on the real mapping
jest.mock('./zip-to-state.js', () => ({
  STATE_NAMES: { CA: 'California' },
  zipToState: (zip: string) => zip === '94102' ? 'CA' : null,
}));

function mockFetchSequence(responses: Array<{ body: unknown, ok?: boolean }>) {
  responses.forEach(({ body, ok = true }) => {
    jest.spyOn(global, 'fetch').mockResolvedValueOnce({
      json: () => Promise.resolve(body),
      ok,
    } as Response);
  });
}

afterEach(() => {
  jest.restoreAllMocks();
});

const ELEC_STATE_RESPONSE = { response: { data: [{ price: '25.08' }] } };
const ELEC_NATIONAL_RESPONSE = { response: { data: [{ price: '16.40' }] } };
const GAS_STATE_RESPONSE = { response: { data: [{ value: '1.41' }] } };
const GAS_NATIONAL_RESPONSE = { response: { data: [{ value: '1.10' }] } };

describe('fetchEiaRate — electrical', () => {
  it('returns state and national rates divided by 100', async () => {
    mockFetchSequence([
      { body: ELEC_STATE_RESPONSE },
      { body: ELEC_NATIONAL_RESPONSE },
    ]);
    const result = await fetchEiaRate('94102', 'electrical', 'test-key');
    expect(result).toEqual({
      nationalRatePerKwh: 0.164,
      stateName: 'California',
      stateRatePerKwh: 0.2508,
    });
  });

  it('returns null when zip maps to no state', async () => {
    const result = await fetchEiaRate('00000', 'electrical', 'test-key');
    expect(result).toBeNull();
  });

  it('returns null on HTTP error', async () => {
    mockFetchSequence([{ body: {}, ok: false }, { body: ELEC_NATIONAL_RESPONSE }]);
    const result = await fetchEiaRate('94102', 'electrical', 'test-key');
    expect(result).toBeNull();
  });

  it('returns null when data array is empty', async () => {
    mockFetchSequence([
      { body: { response: { data: [] } } },
      { body: ELEC_NATIONAL_RESPONSE },
    ]);
    const result = await fetchEiaRate('94102', 'electrical', 'test-key');
    expect(result).toBeNull();
  });
});

describe('fetchEiaRate — gas', () => {
  it('returns state and national rates divided by 10', async () => {
    mockFetchSequence([
      { body: GAS_STATE_RESPONSE },
      { body: GAS_NATIONAL_RESPONSE },
    ]);
    const result = await fetchEiaRate('94102', 'gas', 'test-key');
    expect(result).toEqual({
      nationalRatePerKwh: 0.11,
      stateName: 'California',
      stateRatePerKwh: 0.141,
    });
  });
});

describe('fetchEiaRate — network error', () => {
  it('returns null on network error', async () => {
    jest.spyOn(global, 'fetch').mockRejectedValueOnce(new Error('Network error'));
    const result = await fetchEiaRate('94102', 'electrical', 'test-key');
    expect(result).toBeNull();
  });
});
