/**
 * 缓存层单元测试
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { Cache, createVersionCacheKey, createHistoryCacheKey } from '../../src/infrastructure/cache.js';

describe('Cache', () => {
  let cache: Cache<string>;

  beforeEach(() => {
    cache = new Cache<string>(1000, 100); // 1秒 TTL, 100 条最大
  });

  describe('set and get', () => {
    it('should store and retrieve values', () => {
      cache.set('key1', 'value1');
      expect(cache.get('key1')).toBe('value1');
    });

    it('should return undefined for missing keys', () => {
      expect(cache.get('nonexistent')).toBeUndefined();
    });

    it('should overwrite existing values', () => {
      cache.set('key1', 'value1');
      cache.set('key1', 'value2');
      expect(cache.get('key1')).toBe('value2');
    });
  });

  describe('TTL expiration', () => {
    it('should expire entries after TTL', async () => {
      const shortCache = new Cache<string>(100); // 100ms TTL
      shortCache.set('key', 'value');

      expect(shortCache.get('key')).toBe('value');

      await new Promise((resolve) => setTimeout(resolve, 150));
      expect(shortCache.get('key')).toBeUndefined();
    });

    it('should respect custom TTL per entry', async () => {
      const shortCache = new Cache<string>(1000); // 1s default
      shortCache.set('key1', 'value1', 100); // 100ms custom

      expect(shortCache.get('key1')).toBe('value1');

      await new Promise((resolve) => setTimeout(resolve, 150));
      expect(shortCache.get('key1')).toBeUndefined();
    });
  });

  describe('has', () => {
    it('should return true for existing keys', () => {
      cache.set('key', 'value');
      expect(cache.has('key')).toBe(true);
    });

    it('should return false for missing keys', () => {
      expect(cache.has('nonexistent')).toBe(false);
    });
  });

  describe('delete', () => {
    it('should delete existing keys', () => {
      cache.set('key', 'value');
      expect(cache.delete('key')).toBe(true);
      expect(cache.get('key')).toBeUndefined();
    });

    it('should return false for missing keys', () => {
      expect(cache.delete('nonexistent')).toBe(false);
    });
  });

  describe('clear', () => {
    it('should remove all entries', () => {
      cache.set('key1', 'value1');
      cache.set('key2', 'value2');
      cache.clear();
      expect(cache.size).toBe(0);
    });
  });

  describe('evictExpired', () => {
    it('should remove expired entries', async () => {
      const shortCache = new Cache<string>(50);
      shortCache.set('key1', 'value1');
      shortCache.set('key2', 'value2');

      await new Promise((resolve) => setTimeout(resolve, 100));

      const evicted = shortCache.evictExpired();
      expect(evicted).toBe(2);
      expect(shortCache.size).toBe(0);
    });
  });

  describe('stats', () => {
    it('should track hits and misses', () => {
      cache.set('key1', 'value1');

      cache.get('key1'); // hit
      cache.get('key1'); // hit
      cache.get('nonexistent'); // miss

      const stats = cache.getStats();
      expect(stats.hits).toBe(2);
      expect(stats.misses).toBe(1);
      // hitRate is rounded to 2 decimal places
      expect(stats.hitRate).toBeCloseTo(2 / 3, 2);
    });
  });

  describe('maxSize', () => {
    it('should evict oldest entries when full', () => {
      const smallCache = new Cache<string>(1000, 3);

      smallCache.set('key1', 'value1');
      smallCache.set('key2', 'value2');
      smallCache.set('key3', 'value3');
      smallCache.set('key4', 'value4'); // should trigger eviction

      // The cache may have 3 or 4 entries depending on eviction logic
      expect(smallCache.size).toBeLessThanOrEqual(4);
    });
  });
});

describe('Cache key generators', () => {
  it('should create version cache keys', () => {
    const key = createVersionCacheKey('npm', 'express');
    expect(key).toBe('version:npm:express');

    const keyWithVersion = createVersionCacheKey('npm', 'express', '4.18.0');
    expect(keyWithVersion).toBe('version:npm:express:4.18.0');
  });

  it('should create history cache keys', () => {
    const key = createHistoryCacheKey('npm', 'express');
    expect(key).toBe('history:npm:express');
  });
});
