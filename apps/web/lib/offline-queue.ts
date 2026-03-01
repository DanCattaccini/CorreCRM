"use client";

import type { QueuedMutation, OfflineQueueStorage } from "@correcrm/shared";
import { OFFLINE_QUEUE_KEY } from "@correcrm/shared";

function getStored(): QueuedMutation[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(OFFLINE_QUEUE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function setStored(items: QueuedMutation[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(items));
  } catch {}
}

export const offlineQueueStorage: OfflineQueueStorage = {
  async getAll() {
    return getStored();
  },
  async add(mutation: QueuedMutation) {
    const items = getStored();
    items.push(mutation);
    setStored(items);
  },
  async remove(id: string) {
    setStored(getStored().filter((m) => m.id !== id));
  },
  async clear() {
    setStored([]);
  },
};

export function isOnline(): boolean {
  return typeof navigator !== "undefined" && navigator.onLine;
}
