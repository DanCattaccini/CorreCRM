import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useApiClient } from "@/lib/api";
import { queryKeys } from "@correcrm/shared";
import type { Contact } from "@correcrm/shared";
import type { CreateContactInput } from "@correcrm/shared";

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
