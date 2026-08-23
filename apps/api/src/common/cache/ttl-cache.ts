type CacheEntry = {
  expiresAt: number;
  value: Promise<unknown>;
};

/**
 * Small process-local cache for public catalog reads.
 * Promises are cached as well so concurrent misses share the same database query.
 */
export class TtlCache {
  private readonly entries = new Map<string, CacheEntry>();

  constructor(private readonly maxEntries = 100) {}

  getOrCreate<T>(key: string, ttlMs: number, factory: () => Promise<T>): Promise<T> {
    const now = Date.now();
    const cached = this.entries.get(key);

    if (cached && cached.expiresAt > now) {
      return cached.value as Promise<T>;
    }

    if (cached) this.entries.delete(key);
    this.evictOldestEntryIfNeeded();

    const value = factory().catch((error) => {
      if (this.entries.get(key)?.value === value) this.entries.delete(key);
      throw error;
    });

    this.entries.set(key, { expiresAt: now + ttlMs, value });
    return value;
  }

  clear(): void {
    this.entries.clear();
  }

  private evictOldestEntryIfNeeded(): void {
    if (this.entries.size < this.maxEntries) return;
    const oldestKey = this.entries.keys().next().value as string | undefined;
    if (oldestKey) this.entries.delete(oldestKey);
  }
}
