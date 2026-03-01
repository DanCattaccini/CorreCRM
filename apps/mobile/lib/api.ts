import { useAuth } from "@clerk/clerk-expo";
import { useMemo } from "react";
import { ApiClient } from "@correcrm/shared";

const baseUrl = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:3000";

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
