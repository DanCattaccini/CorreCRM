"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useApiClient } from "@/lib/api";
import { queryKeys } from "@correcrm/shared";
import type { Template } from "@correcrm/shared";
import type { CreateTemplateInput, UpdateTemplateInput } from "@correcrm/shared";

export function useTemplates(params?: { type?: string }) {
  const api = useApiClient();
  return useQuery({
    queryKey: queryKeys.templates.list(params),
    queryFn: () =>
      api.get<{
        data: Template[];
        total: number;
        page: number;
        pageSize: number;
      }>("/api/templates", params as Record<string, string | number | undefined>),
  });
}

export function useTemplate(id: string | null) {
  const api = useApiClient();
  return useQuery({
    queryKey: queryKeys.templates.detail(id ?? ""),
    queryFn: () => api.get<Template>(`/api/templates/${id}`),
    enabled: !!id,
  });
}

export function useCreateTemplate() {
  const qc = useQueryClient();
  const api = useApiClient();
  return useMutation({
    mutationFn: (data: CreateTemplateInput) =>
      api.post<Template>("/api/templates", data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.templates.all });
    },
  });
}

export function useUpdateTemplate(id: string) {
  const qc = useQueryClient();
  const api = useApiClient();
  return useMutation({
    mutationFn: (data: UpdateTemplateInput) =>
      api.patch<Template>(`/api/templates/${id}`, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.templates.detail(id) });
      qc.invalidateQueries({ queryKey: queryKeys.templates.all });
    },
  });
}

export function useDeleteTemplate() {
  const qc = useQueryClient();
  const api = useApiClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/api/templates/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.templates.all });
    },
  });
}
