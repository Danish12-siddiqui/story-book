// Simple in-memory cache for story generation optimization
interface CacheEntry<T> {
  data: T;
  timestamp: number;
  expiresAt: number;
}

class CacheService {
  private cache = new Map<string, CacheEntry<any>>();
  private defaultTTL = 5 * 60 * 1000; // 5 minutes

  set<T>(key: string, data: T, ttl: number = this.defaultTTL): void {
    const now = Date.now();
    this.cache.set(key, {
      data,
      timestamp: now,
      expiresAt: now + ttl
    });
  }

  get<T>(key: string): T | null {
    const entry = this.cache.get(key);
    if (!entry) return null;

    if (Date.now() > entry.expiresAt) {
      this.cache.delete(key);
      return null;
    }

    return entry.data;
  }

  has(key: string): boolean {
    return this.get(key) !== null;
  }

  clear(): void {
    this.cache.clear();
  }

  // Generate cache key for character descriptions
  generateCharacterCacheKey(images: Array<{ name: string, file: File }>): string {
    const imageHashes = images.map(img =>
      `${img.name}-${img.file.size}-${img.file.lastModified}`
    ).join('|');
    return `character-desc-${btoa(imageHashes)}`;
  }

  // Generate cache key for story pages
  generateStoryCacheKey(plot: string, characterDesc: string): string {
    return `story-pages-${btoa(plot + '|' + characterDesc)}`;
  }
}

export const cacheService = new CacheService();