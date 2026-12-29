type CacheEntry = { timestamp: number; value: unknown };
const store = new Map<string, CacheEntry>();
const TTL = 6 * 60 * 60 * 1000;

export function getCached<T>(key: string): T | null {
  const entry = store.get(key);
  if (!entry) return null;
  if (Date.now() - entry.timestamp > TTL) {
    store.delete(key);
    return null;
  }
  return entry.value as T;
}

export function setCached<T>(key: string, value: T): void {
  store.set(key, { timestamp: Date.now(), value });
}
