import { fetchEiaRate, fetchOpenEiRate } from '@energy-broker/energy-market-client';
import { serializerCompiler, validatorCompiler } from 'fastify-type-provider-zod';
import Fastify from 'fastify';
import { MarketRateData } from '@energy-broker/shared';
import marketRatesRoute from './market-rates.js';

jest.mock('@energy-broker/energy-market-client', () => ({
  fetchEiaRate: jest.fn(),
  fetchOpenEiRate: jest.fn(),
}));

const mockFetchOpenEiRate = fetchOpenEiRate as jest.Mock;
const mockFetchEiaRate = fetchEiaRate as jest.Mock;

const OPENEI_RESULT = { ratePerKwh: 0.142, utilityName: 'PG&E' };
const EIA_RESULT = { nationalRatePerKwh: 0.164, stateName: 'California', stateRatePerKwh: 0.251 };

function buildApp() {
  const app = Fastify({ logger: false });
  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);
  app.decorate('requireSession', () => async (request: unknown) => {
    (request as { user: { sub: string } }).user = { sub: 'user-123' };
  });
  app.decorate('marketRateCache', new Map());
  app.register(marketRatesRoute);
  return app;
}

afterEach(() => jest.clearAllMocks());

describe('GET /market-rates', () => {
  it('returns rate data on cache miss', async () => {
    mockFetchOpenEiRate.mockResolvedValue(OPENEI_RESULT);
    mockFetchEiaRate.mockResolvedValue(EIA_RESULT);
    const app = buildApp();

    const res = await app.inject({ method: 'GET', url: '/?zip=94102&type=electrical' });

    expect(res.statusCode).toBe(200);
    const body = res.json() as MarketRateData;
    expect(body.available).toBe(true);
    expect(body.areaRatePerKwh).toBe(0.142);
    expect(body.stateRatePerKwh).toBe(0.251);
    expect(body.nationalRatePerKwh).toBe(0.164);
    expect(body.utilityName).toBe('PG&E');
    expect(body.zip).toBe('94102');
    expect(body.type).toBe('electrical');
    expect(body.source).toBe('openei+eia');
  });

  it('returns cached data on cache hit', async () => {
    const app = buildApp();
    const cachedData: MarketRateData = {
      areaRatePerKwh: 0.1,
      available: true,
      fetchedAt: new Date().toISOString(),
      nationalRatePerKwh: 0.16,
      source: 'openei+eia',
      stateName: 'California',
      stateRatePerKwh: 0.25,
      type: 'electrical',
      utilityName: 'PG&E',
      zip: '94102',
    };
    // Inject a fresh cache entry
    (app as unknown as { marketRateCache: Map<string, { data: MarketRateData, fetchedAt: number }> })
      .marketRateCache.set('94102:electrical', { data: cachedData, fetchedAt: Date.now() });

    const res = await app.inject({ method: 'GET', url: '/?zip=94102&type=electrical' });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ areaRatePerKwh: 0.1, available: true });
    expect(mockFetchOpenEiRate).not.toHaveBeenCalled();
  });

  it('returns available:false when both fetchers return null', async () => {
    mockFetchOpenEiRate.mockResolvedValue(null);
    mockFetchEiaRate.mockResolvedValue(null);
    const app = buildApp();

    const res = await app.inject({ method: 'GET', url: '/?zip=94102&type=electrical' });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ available: false });
  });

  it('returns available:false on fetch exception', async () => {
    mockFetchOpenEiRate.mockRejectedValue(new Error('Network error'));
    mockFetchEiaRate.mockResolvedValue(EIA_RESULT);
    const app = buildApp();

    const res = await app.inject({ method: 'GET', url: '/?zip=94102&type=electrical' });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ available: false });
  });

  it('returns 400 for invalid zip', async () => {
    const app = buildApp();
    const res = await app.inject({ method: 'GET', url: '/?zip=123&type=electrical' });
    expect(res.statusCode).toBe(400);
  });

  it('returns 400 for invalid type', async () => {
    const app = buildApp();
    const res = await app.inject({ method: 'GET', url: '/?zip=94102&type=solar' });
    expect(res.statusCode).toBe(400);
  });
});
