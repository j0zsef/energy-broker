import { FastifyInstance } from 'fastify';
import { prismaClient } from '../../../utils/prisma-client.js';

const connections = async (fastify: FastifyInstance) => {
  fastify.get('/connections', { preHandler: fastify.requireSession() },
    async function (request, reply) {
      try {
        const userId = request.user.sub;

        const authRecords = await prismaClient.energyProviderConnection.findMany({
          include: {
            energyProvider: {
              include: {
                energyProviderLocations: {
                  orderBy: { id: 'asc' },
                  take: 1,
                },
              },
            },
          },
          where: { userId },
        });

        const result = authRecords.map((record) => {
          const { energyProviderLocations, ...energyProvider } = record.energyProvider;
          return {
            ...record,
            energyProvider,
            primaryZip: energyProviderLocations[0]?.zip ?? null,
          };
        });

        return reply.status(200).send(result);
      }
      catch (error) {
        fastify.log.error(error);
        return reply.status(500).send({
          error: 'Failed to fetch energy provider connections',
        });
      }
    });
};

export default connections;
