export interface QueuedMutation {
  id: string;
  method: "POST" | "PATCH" | "DELETE";
  path: string;
  body?: unknown;
  createdAt: number;
  retries: number;
}

export interface OfflineQueueStorage {
  getAll(): Promise<QueuedMutation[]>;
  add(mutation: QueuedMutation): Promise<void>;
  remove(id: string): Promise<void>;
  clear(): Promise<void>;
}

export const OFFLINE_QUEUE_KEY = "correcrm_offline_queue";
