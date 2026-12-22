import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '../lib/api';
import type { ReportsResponse } from '../types';

export function useReports(date: string) {
  return useQuery<ReportsResponse>({
    queryKey: ['reports', date],
    queryFn: () => apiRequest<ReportsResponse>(`/reports?date=${encodeURIComponent(date)}`),
    enabled: Boolean(date),
  });
}
