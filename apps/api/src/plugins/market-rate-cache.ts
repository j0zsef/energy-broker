import { FastifyInstance } from 'fastify';
import { MarketRateData } from '@energy-broker/shared';
import fp from 'fastify-plugin';

interface MarketRateCacheEntry {
  data: MarketRateData
  fetchedAt: number
}

declare module 'fastify' {
  interface FastifyInstance {
    marketRateCache: Map<string, MarketRateCacheEntry>
  }
}

async function marketRateCachePlugin(fastify: FastifyInstance) {
  fastify.decorate('marketRateCache', new Map<string, MarketRateCacheEntry>());
}

export default fp(marketRateCachePlugin, { name: 'market-rate-cache' });
