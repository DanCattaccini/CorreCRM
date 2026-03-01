"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useApiClient } from "@/lib/api";
import { queryKeys } from "@correcrm/shared";
import type { Opportunity } from "@correcrm/shared";
import type { CreateOpportunityInput, UpdateOpportunityInput } from "@correcrm/shared";

export function useOpportunities(params?: {
  stage?: string;
  search?: string;
  page?: number;
  pageSize?: number;
}) {
  const api = useApiClient();
  return useQuery({
    queryKey: queryKeys.opportunities.list(params),
    queryFn: () =>
      api.get<{
        data: Opportunity[];
        total: number;
        page: number;
        pageSize: number;
      }>("/api/opportunities", params as Record<string, string | number | undefined>),
  });
}

export function useOpportunity(id: string | null) {
  const api = useApiClient();
  return useQuery({
    queryKey: queryKeys.opportunities.detail(id ?? ""),
    queryFn: () =>
      api.get<Opportunity & { contact: { name: string; phone: string; email: string | null } | null }>(
        `/api/opportunities/${id}`
      ),
    enabled: !!id,
  });
}

export function useCreateOpportunity() {
  const qc = useQueryClient();
  const api = useApiClient();
  return useMutation({
    mutationFn: (data: CreateOpportunityInput) =>
      api.post<Opportunity>("/api/opportunities", data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.opportunities.all });
    },
  });
}

export function useUpdateOpportunity(id: string) {
  const qc = useQueryClient();
  const api = useApiClient();
  return useMutation({
    mutationFn: (data: UpdateOpportunityInput) =>
      api.patch<Opportunity>(`/api/opportunities/${id}`, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.opportunities.detail(id) });
      qc.invalidateQueries({ queryKey: queryKeys.opportunities.all });
    },
  });
}

export function useDeleteOpportunity(id: string) {
  const qc = useQueryClient();
  const api = useApiClient();
  return useMutation({
    mutationFn: () => api.delete(`/api/opportunities/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.opportunities.all });
    },
  });
}
