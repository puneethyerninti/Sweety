import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '../lib/api';
import type { Reading, ReadingSlot } from '../types';

export interface ReadingsFilter {
  date?: string;
  from?: string;
  to?: string;
  slot?: ReadingSlot | '';
  page?: number;
  limit?: number;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedReadingsResponse {
  readings: Reading[];
  pagination?: PaginationMeta;
}

export interface CreateReadingPayload {
  date: string;
  slot: ReadingSlot;
  value: number;
}

export interface UpdateReadingPayload {
  id: string;
  date?: string;
  slot?: ReadingSlot;
  value?: number;
}

function buildReadingsQuery(filter: ReadingsFilter): string {
  const params = new URLSearchParams();
  if (filter.date) params.set('date', filter.date);
  if (filter.from) params.set('from', filter.from);
  if (filter.to) params.set('to', filter.to);
  if (filter.slot) params.set('slot', filter.slot);
  if (filter.page !== undefined) params.set('page', String(filter.page));
  if (filter.limit !== undefined) params.set('limit', String(filter.limit));
  const qs = params.toString();
  return qs ? `/readings?${qs}` : '/readings';
}

export function useReadings(filter: ReadingsFilter = {}, options: { enabled?: boolean } = {}) {
  return useQuery<Reading[]>({
    queryKey: ['readings', filter],
    queryFn: async () => {
      const res = await apiRequest<PaginatedReadingsResponse>(buildReadingsQuery(filter));
      return res.readings;
    },
    enabled: options.enabled ?? true,
  });
}

export function usePaginatedReadings(
  filter: ReadingsFilter & { page: number; limit: number },
  options: { enabled?: boolean } = {},
) {
  return useQuery<PaginatedReadingsResponse>({
    queryKey: ['readings', 'paginated', filter],
    queryFn: () => apiRequest<PaginatedReadingsResponse>(buildReadingsQuery(filter)),
    enabled: options.enabled ?? true,
  });
}

export function useCreateReading() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateReadingPayload) =>
      apiRequest<{ reading: Reading }>('/readings', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['readings'] });
      queryClient.invalidateQueries({ queryKey: ['reports'] });
    },
  });
}

export function useUpdateReading() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...body }: UpdateReadingPayload) =>
      apiRequest<{ reading: Reading }>(`/readings/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(body),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['readings'] });
      queryClient.invalidateQueries({ queryKey: ['reports'] });
    },
  });
}

export function useDeleteReading() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      apiRequest<{ message: string }>(`/readings/${id}`, {
        method: 'DELETE',
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['readings'] });
      queryClient.invalidateQueries({ queryKey: ['reports'] });
    },
  });
}
