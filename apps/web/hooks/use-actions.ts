"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useApiClient } from "@/lib/api";
import { queryKeys } from "@correcrm/shared";
import type { NextAction } from "@correcrm/shared";
import type { CreateActionInput, UpdateActionInput } from "@correcrm/shared";

type ActionWithOpportunity = NextAction & {
  opportunity: {
    id: string;
    title: string;
    contact: { name: string; phone: string } | null;
  };
};

export function useActionsByDueRange(tab: "hoje" | "atrasados" | "semana") {
  const api = useApiClient();
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfToday = new Date(startOfToday);
  endOfToday.setDate(endOfToday.getDate() + 1);
  const endOfWeek = new Date(startOfToday);
  endOfWeek.setDate(endOfWeek.getDate() + 7);

  const params =
    tab === "hoje"
      ? { from: startOfToday.toISOString(), to: endOfToday.toISOString(), status: "OPEN" }
      : tab === "atrasados"
        ? { to: startOfToday.toISOString(), status: "OPEN" }
        : {
            from: startOfToday.toISOString(),
            to: endOfWeek.toISOString(),
            status: "OPEN",
          };

  return useQuery({
    queryKey: queryKeys.actions.byDueRange(tab),
    queryFn: () =>
      api.get<{
        data: ActionWithOpportunity[];
        total: number;
        page: number;
        pageSize: number;
      }>("/api/actions", params as Record<string, string | number | undefined>),
  });
}

export function useActionsByOpportunity(opportunityId: string | null) {
  const api = useApiClient();
  return useQuery({
    queryKey: queryKeys.actions.byOpportunity(opportunityId ?? ""),
    queryFn: () =>
      api.get<{ data: ActionWithOpportunity[] }>("/api/actions", {
        opportunityId: opportunityId ?? undefined,
        pageSize: 100,
      }),
    enabled: !!opportunityId,
  });
}

export function useCreateAction() {
  const qc = useQueryClient();
  const api = useApiClient();
  return useMutation({
    mutationFn: (data: CreateActionInput) =>
      api.post<NextAction>("/api/actions", data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.actions.all });
    },
  });
}

export function useUpdateAction(id: string) {
  const qc = useQueryClient();
  const api = useApiClient();
  return useMutation({
    mutationFn: (data: UpdateActionInput) =>
      api.patch<NextAction>(`/api/actions/${id}`, data),
    onSuccess: (_, variables) => {
      qc.invalidateQueries({ queryKey: queryKeys.actions.detail(id) });
      qc.invalidateQueries({ queryKey: queryKeys.actions.all });
      if (variables.opportunityId) {
        qc.invalidateQueries({
          queryKey: queryKeys.actions.byOpportunity(variables.opportunityId),
        });
      }
    },
  });
}

export function useMarkActionDone(id: string) {
  const update = useUpdateAction(id);
  return useMutation({
    mutationFn: () => update.mutateAsync({ status: "DONE" }),
    onSuccess: update.onSuccess,
  });
}
