"use client";

import { useMemo } from "react";
import { useAuth } from "@clerk/nextjs";
import { ApiClient } from "@correcrm/shared";

const baseUrl =
  typeof window !== "undefined"
    ? window.location.origin
    : process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export function useApiClient(): ApiClient {
  const { getToken } = useAuth();
  return useMemo(
    () =>
      new ApiClient(baseUrl, async () => {
        const t = await getToken();
        return t;
      }),
    [getToken]
  );
}
