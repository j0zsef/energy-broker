import '../../../types/session.js';
import { fetchEiaRate, fetchOpenEiRate } from '@energy-broker/energy-market-client';
import { FastifyInstance } from 'fastify';
import { MarketRateData } from '@energy-broker/shared';
import { ZodTypeProvider } from 'fastify-type-provider-zod';
import z from 'zod';

const CACHE_TTL_MS = 24 * 60 * 60 * 1000;

const marketRates = async (fastify: FastifyInstance) => {
  const opts = {
    preHandler: fastify.requireSession(),
    schema: {
      querystring: z.object({
        type: z.enum(['electrical', 'gas']),
        zip: z.string().regex(/^\d{5}$/),
      }),
    },
  };

  fastify.withTypeProvider<ZodTypeProvider>().get('/', opts, async (request, reply) => {
    const { type, zip } = request.query;
    const cacheKey = `${zip}:${type}`;
    const cached = fastify.marketRateCache.get(cacheKey);

    if (cached && Date.now() - cached.fetchedAt < CACHE_TTL_MS) {
      return cached.data;
    }

    try {
      const [openEiResult, eiaResult] = await Promise.all([
        fetchOpenEiRate(zip, type, process.env.OPENEI_API_KEY ?? ''),
        fetchEiaRate(zip, type, process.env.EIA_API_KEY ?? ''),
      ]);

      if (!openEiResult && !eiaResult) {
        return reply.status(200).send({ available: false });
      }

      const data: MarketRateData = {
        areaRatePerKwh: openEiResult?.ratePerKwh ?? null,
        available: true,
        fetchedAt: new Date().toISOString(),
        nationalRatePerKwh: eiaResult?.nationalRatePerKwh ?? null,
        source: 'openei+eia',
        stateName: eiaResult?.stateName ?? '',
        stateRatePerKwh: eiaResult?.stateRatePerKwh ?? null,
        type,
        utilityName: openEiResult?.utilityName ?? null,
        zip,
      };

      fastify.marketRateCache.set(cacheKey, { data, fetchedAt: Date.now() });
      return data;
    }
    catch {
      fastify.log.error('Failed to fetch market rates for zip %s', zip);
      return reply.status(200).send({ available: false });
    }
  });
};

export default marketRates;
