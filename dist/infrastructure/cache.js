/**
 * 缓存层实现
 * 支持内存缓存和 TTL（Time To Live）过期策略
 */
export class Cache {
    defaultTtl;
    maxSize;
    store = new Map();
    stats = {
        hits: 0,
        misses: 0,
        sets: 0,
        deletes: 0,
        evictions: 0,
    };
    constructor(defaultTtl = 1000 * 60 * 15, maxSize = 1000) {
        this.defaultTtl = defaultTtl;
        this.maxSize = maxSize;
    }
    /**
     * 设置缓存值
     */
    set(key, value, ttl) {
        if (this.store.size >= this.maxSize) {
            this.evictExpired();
            if (this.store.size >= this.maxSize) {
                const keys = Array.from(this.store.keys());
                const deleteCount = Math.floor(this.maxSize * 0.1);
                for (let i = 0; i < deleteCount; i++) {
                    const randomKey = keys[Math.floor(Math.random() * keys.length)];
                    this.store.delete(randomKey);
                    this.stats.evictions++;
                }
            }
        }
        const entry = {
            value,
            timestamp: Date.now(),
            ttl: ttl ?? this.defaultTtl,
        };
        this.store.set(key, entry);
        this.stats.sets++;
    }
    /**
     * 获取缓存值
     */
    get(key) {
        const entry = this.store.get(key);
        if (!entry) {
            this.stats.misses++;
            return undefined;
        }
        if (Date.now() - entry.timestamp > entry.ttl) {
            this.store.delete(key);
            this.stats.misses++;
            this.stats.evictions++;
            return undefined;
        }
        this.stats.hits++;
        return entry.value;
    }
    /**
     * 获取缓存值（带类型参数，用于类型推断）
     */
    getTyped(key) {
        return this.get(key);
    }
    /**
     * 检查键是否存在（未过期）
     */
    has(key) {
        const entry = this.store.get(key);
        if (!entry)
            return false;
        if (Date.now() - entry.timestamp > entry.ttl) {
            this.store.delete(key);
            this.stats.evictions++;
            return false;
        }
        return true;
    }
    /**
     * 删除指定键
     */
    delete(key) {
        this.stats.deletes++;
        return this.store.delete(key);
    }
    /**
     * 清空所有缓存
     */
    clear() {
        this.store.clear();
        this.stats = {
            hits: 0,
            misses: 0,
            sets: 0,
            deletes: 0,
            evictions: 0,
        };
    }
    /**
     * 清理过期条目
     */
    evictExpired() {
        const now = Date.now();
        let evicted = 0;
        for (const [key, entry] of this.store.entries()) {
            if (now - entry.timestamp > entry.ttl) {
                this.store.delete(key);
                evicted++;
            }
        }
        this.stats.evictions += evicted;
        return evicted;
    }
    /**
     * 获取缓存统计信息
     */
    getStats() {
        const size = this.store.size;
        const total = this.stats.hits + this.stats.misses;
        const hitRate = total > 0 ? this.stats.hits / total : 0;
        return {
            ...this.stats,
            size,
            hitRate: Math.round(hitRate * 100) / 100,
        };
    }
    /**
     * 获取缓存大小
     */
    get size() {
        return this.store.size;
    }
}
// 创建全局缓存实例（使用 unknown 类型以支持多种数据类型）
export const globalCache = new Cache(1000 * 60 * 15, 500);
// 版本信息缓存键生成
export function createVersionCacheKey(registry, packageName, version) {
    return `version:${registry}:${packageName}${version ? `:${version}` : ''}`;
}
// 版本历史缓存键生成
export function createHistoryCacheKey(registry, packageName) {
    return `history:${registry}:${packageName}`;
}
//# sourceMappingURL=cache.js.map