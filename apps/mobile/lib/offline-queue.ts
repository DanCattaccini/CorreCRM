import AsyncStorage from "@react-native-async-storage/async-storage";
import type { QueuedMutation, OfflineQueueStorage } from "@correcrm/shared";
import { OFFLINE_QUEUE_KEY } from "@correcrm/shared";

async function getStored(): Promise<QueuedMutation[]> {
  try {
    const raw = await AsyncStorage.getItem(OFFLINE_QUEUE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

async function setStored(items: QueuedMutation[]) {
  try {
    await AsyncStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(items));
  } catch {}
}

export const offlineQueueStorage: OfflineQueueStorage = {
  async getAll() {
    return getStored();
  },
  async add(mutation: QueuedMutation) {
    const items = await getStored();
    items.push(mutation);
    await setStored(items);
  },
  async remove(id: string) {
    const items = (await getStored()).filter((m) => m.id !== id);
    await setStored(items);
  },
  async clear() {
    await AsyncStorage.removeItem(OFFLINE_QUEUE_KEY);
  },
};
