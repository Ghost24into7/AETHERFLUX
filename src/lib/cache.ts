// ============================================================================
// AETHERFLUX - LRU Memory Cache
// In-memory cache for ultra-fast recommendations (<50ms)
// ============================================================================

import { CacheEntry, CacheStats } from '@/types';

export class AetherCache<T> {
  private cache: Map<string, CacheEntry<T>>;
  private readonly maxSize: number;
  private stats: CacheStats;

  constructor(maxSize = 1000) {
    this.cache = new Map();
    this.maxSize = maxSize;
    this.stats = {
      hits: 0,
      misses: 0,
      size: 0,
      entries: 0,
    };
  }

  /**
   * Get value from cache
   */
  get(key: string): T | null {
    const entry = this.cache.get(key);

    if (!entry) {
      this.stats.misses++;
      return null;
    }

    // Check expiration
    if (entry.expiresAt < new Date()) {
      this.cache.delete(key);
      this.stats.misses++;
      this.updateStats();
      return null;
    }

    // Move to end (LRU)
    this.cache.delete(key);
    this.cache.set(key, entry);

    this.stats.hits++;
    return entry.value;
  }

  /**
   * Set value in cache
   */
  set(key: string, value: T, ttl = 3600000): void {
    // Check if we need to evict
    if (this.cache.size >= this.maxSize && !this.cache.has(key)) {
      // Remove oldest entry (first in map)
      const firstKey = this.cache.keys().next().value;
      if (firstKey) {
        this.cache.delete(firstKey);
      }
    }

    const entry: CacheEntry<T> = {
      key,
      value,
      timestamp: new Date(),
      expiresAt: new Date(Date.now() + ttl),
      size: this.estimateSize(value),
    };

    this.cache.set(key, entry);
    this.updateStats();
  }

  /**
   * Delete from cache
   */
  delete(key: string): boolean {
    const deleted = this.cache.delete(key);
    if (deleted) {
      this.updateStats();
    }
    return deleted;
  }

  /**
   * Clear entire cache
   */
  clear(): void {
    this.cache.clear();
    this.updateStats();
  }

  /**
   * Check if key exists
   */
  has(key: string): boolean {
    const entry = this.cache.get(key);
    if (!entry) return false;

    // Check expiration
    if (entry.expiresAt < new Date()) {
      this.cache.delete(key);
      this.updateStats();
      return false;
    }

    return true;
  }

  /**
   * Get cache statistics
   */
  getStats(): CacheStats {
    return { ...this.stats };
  }

  /**
   * Get hit rate
   */
  getHitRate(): number {
    const total = this.stats.hits + this.stats.misses;
    return total === 0 ? 0 : this.stats.hits / total;
  }

  /**
   * Clean expired entries
   */
  cleanExpired(): void {
    const now = new Date();
    for (const [key, entry] of this.cache.entries()) {
      if (entry.expiresAt < now) {
        this.cache.delete(key);
      }
    }
    this.updateStats();
  }

  /**
   * Get all keys
   */
  keys(): string[] {
    return Array.from(this.cache.keys());
  }

  /**
   * Get cache size in entries
   */
  size(): number {
    return this.cache.size;
  }

  /**
   * Estimate size of value in bytes
   */
  private estimateSize(value: T): number {
    try {
      return new Blob([JSON.stringify(value)]).size;
    } catch {
      return 0;
    }
  }

  /**
   * Update cache statistics
   */
  private updateStats(): void {
    let totalSize = 0;
    for (const entry of this.cache.values()) {
      totalSize += entry.size;
    }

    this.stats.size = totalSize;
    this.stats.entries = this.cache.size;
  }
}

/**
 * Tiered cache system: Memory LRU -> IndexedDB -> localStorage
 */
export class TieredCache<T> {
  private l1Cache: AetherCache<T>; // Memory
  private l2Key: string; // IndexedDB key
  private l3Key: string; // localStorage key

  constructor(name: string, l1Size = 1000) {
    this.l1Cache = new AetherCache<T>(l1Size);
    this.l2Key = `aether_cache_${name}`;
    this.l3Key = `aether_fallback_${name}`;
  }

  /**
   * Get value from tiered cache
   */
  async get(key: string): Promise<T | null> {
    // L1: Memory cache
    let value = this.l1Cache.get(key);
    if (value !== null) {
      return value;
    }

    // L2: IndexedDB (encrypted)
    try {
      const { storage } = await import('./storage');
      value = await storage.get<T>('cache', `${this.l2Key}:${key}`);
      if (value !== null) {
        // Promote to L1
        this.l1Cache.set(key, value);
        return value;
      }
    } catch (error) {
      console.error('L2 cache error:', error);
    }

    // L3: localStorage (fallback, not encrypted)
    try {
      const stored = localStorage.getItem(`${this.l3Key}:${key}`);
      if (stored) {
        value = JSON.parse(stored);
        // Promote to L1 and L2
        this.l1Cache.set(key, value);
        return value;
      }
    } catch (error) {
      console.error('L3 cache error:', error);
    }

    return null;
  }

  /**
   * Set value in tiered cache
   */
  async set(key: string, value: T, ttl = 3600000): Promise<void> {
    // Set in L1
    this.l1Cache.set(key, value, ttl);

    // Set in L2 (async, don't wait)
    try {
      const { storage } = await import('./storage');
      await storage.set('cache', `${this.l2Key}:${key}`, value, {
        encrypted: true,
        persistent: true,
        maxSize: ttl,
      });
    } catch (error) {
      console.error('L2 cache set error:', error);
    }

    // Set in L3 (fallback)
    try {
      localStorage.setItem(`${this.l3Key}:${key}`, JSON.stringify(value));
    } catch (error) {
      console.error('L3 cache set error:', error);
    }
  }

  /**
   * Delete from all cache tiers
   */
  async delete(key: string): Promise<void> {
    this.l1Cache.delete(key);

    try {
      const { storage } = await import('./storage');
      await storage.delete('cache', `${this.l2Key}:${key}`);
    } catch (error) {
      console.error('L2 cache delete error:', error);
    }

    try {
      localStorage.removeItem(`${this.l3Key}:${key}`);
    } catch (error) {
      console.error('L3 cache delete error:', error);
    }
  }

  /**
   * Clear all cache tiers
   */
  async clear(): Promise<void> {
    this.l1Cache.clear();

    try {
      const { storage } = await import('./storage');
      const keys = await storage.getAllKeys('cache');
      for (const key of keys) {
        if (key.startsWith(this.l2Key)) {
          await storage.delete('cache', key);
        }
      }
    } catch (error) {
      console.error('L2 cache clear error:', error);
    }

    try {
      const keys = Object.keys(localStorage);
      for (const key of keys) {
        if (key.startsWith(this.l3Key)) {
          localStorage.removeItem(key);
        }
      }
    } catch (error) {
      console.error('L3 cache clear error:', error);
    }
  }

  /**
   * Get L1 cache stats
   */
  getStats(): CacheStats {
    return this.l1Cache.getStats();
  }
}

// Export cache instances
export const recommendationCache = new TieredCache<any>('recommendations', 1000);
export const contentCache = new TieredCache<any>('content', 500);
export const userCache = new TieredCache<any>('user', 100);
