"use client";

import { useMutation } from "@tanstack/react-query";
import { useApiClient } from "@/lib/api";
import type { ExtractedDraft } from "@correcrm/shared";
import type { ExtractRequestInput } from "@correcrm/shared";

export function useExtract() {
  const api = useApiClient();
  return useMutation({
    mutationFn: (data: ExtractRequestInput) =>
      api.post<ExtractedDraft>("/api/extract", data),
  });
}
