"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useApiClient } from "@/lib/api";
import { queryKeys } from "@correcrm/shared";
import type { Contact } from "@correcrm/shared";
import type { CreateContactInput, UpdateContactInput } from "@correcrm/shared";

export function useContacts(params?: { search?: string; page?: number; pageSize?: number }) {
  const api = useApiClient();
  return useQuery({
    queryKey: queryKeys.contacts.list(params),
    queryFn: () =>
      api.get<{ data: Contact[]; total: number; page: number; pageSize: number }>(
        "/api/contacts",
        params as Record<string, string | number | undefined>
      ),
  });
}

export function useContact(id: string | null) {
  const api = useApiClient();
  return useQuery({
    queryKey: queryKeys.contacts.detail(id ?? ""),
    queryFn: () => api.get<Contact>(`/api/contacts/${id}`),
    enabled: !!id,
  });
}

export function useCreateContact() {
  const qc = useQueryClient();
  const api = useApiClient();
  return useMutation({
    mutationFn: (data: CreateContactInput) =>
      api.post<Contact>("/api/contacts", data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.contacts.all });
    },
  });
}

export function useUpdateContact(id: string) {
  const qc = useQueryClient();
  const api = useApiClient();
  return useMutation({
    mutationFn: (data: UpdateContactInput) =>
      api.patch<Contact>(`/api/contacts/${id}`, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.contacts.detail(id) });
      qc.invalidateQueries({ queryKey: queryKeys.contacts.all });
    },
  });
}

export function useDeleteContact(id: string) {
  const qc = useQueryClient();
  const api = useApiClient();
  return useMutation({
    mutationFn: () => api.delete(`/api/contacts/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.contacts.all });
    },
  });
}
