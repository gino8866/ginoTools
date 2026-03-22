/**
 * 缓存层实现
 * 支持内存缓存和 TTL（Time To Live）过期策略
 */
interface CacheStats {
    hits: number;
    misses: number;
    sets: number;
    deletes: number;
    evictions: number;
}
export declare class Cache<T = unknown> {
    private defaultTtl;
    private maxSize;
    private store;
    private stats;
    constructor(defaultTtl?: number, maxSize?: number);
    /**
     * 设置缓存值
     */
    set(key: string, value: T, ttl?: number): void;
    /**
     * 获取缓存值
     */
    get(key: string): T | undefined;
    /**
     * 获取缓存值（带类型参数，用于类型推断）
     */
    getTyped<U extends T = T>(key: string): U | undefined;
    /**
     * 检查键是否存在（未过期）
     */
    has(key: string): boolean;
    /**
     * 删除指定键
     */
    delete(key: string): boolean;
    /**
     * 清空所有缓存
     */
    clear(): void;
    /**
     * 清理过期条目
     */
    evictExpired(): number;
    /**
     * 获取缓存统计信息
     */
    getStats(): CacheStats & {
        size: number;
        hitRate: number;
    };
    /**
     * 获取缓存大小
     */
    get size(): number;
}
export declare const globalCache: Cache<unknown>;
export declare function createVersionCacheKey(registry: string, packageName: string, version?: string): string;
export declare function createHistoryCacheKey(registry: string, packageName: string): string;
export {};
//# sourceMappingURL=cache.d.ts.map