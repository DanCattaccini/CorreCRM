"use client";

import { useCallback, useEffect, useRef } from "react";
import { offlineQueueStorage, isOnline } from "@/lib/offline-queue";
import type { QueuedMutation } from "@correcrm/shared";

const genId = () => Math.random().toString(36).slice(2) + Date.now();

export function useOfflineQueue(apiRequest: (mutation: QueuedMutation) => Promise<unknown>) {
  const processing = useRef(false);

  const processQueue = useCallback(async () => {
    if (!isOnline() || processing.current) return;
    processing.current = true;
    try {
      const items = await offlineQueueStorage.getAll();
      for (const mutation of items) {
        try {
          await apiRequest(mutation);
          await offlineQueueStorage.remove(mutation.id);
        } catch {
          break;
        }
      }
    } finally {
      processing.current = false;
    }
  }, [apiRequest]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onOnline = () => processQueue();
    window.addEventListener("online", onOnline);
    return () => window.removeEventListener("online", onOnline);
  }, [processQueue]);

  const enqueue = useCallback(
    async (method: "POST" | "PATCH" | "DELETE", path: string, body?: unknown) => {
      const mutation: QueuedMutation = {
        id: genId(),
        method,
        path,
        body,
        createdAt: Date.now(),
        retries: 0,
      };
      await offlineQueueStorage.add(mutation);
    },
    []
  );

  return { enqueue, processQueue, isOnline };
}
