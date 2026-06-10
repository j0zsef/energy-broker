import { MarketRateResponse } from '@energy-broker/shared';
import { apiClient } from '../../api-client';
import { useQuery } from '@tanstack/react-query';

export function useMarketRate(zip: string | null, type: 'electrical' | 'gas') {
  return useQuery({
    enabled: zip !== null && zip.length === 5,
    queryFn: () => apiClient<MarketRateResponse>(`v1/market-rates?zip=${zip}&type=${type}`),
    queryKey: ['marketRate', zip, type],
    staleTime: 1000 * 60 * 60 * 24, // 24hr — matches server cache TTL
  });
}
