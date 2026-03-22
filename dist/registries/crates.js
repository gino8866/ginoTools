/**
 * crates.io 注册中心实现
 * 使用 crates.io API 获取 Rust 包版本信息
 */
import { fetchWithRetry } from '../infrastructure/retry.js';
import { globalCache, createVersionCacheKey, createHistoryCacheKey } from '../infrastructure/cache.js';
import { getRateLimiter } from '../infrastructure/rate-limiter.js';
import { PackageNotFoundError, NetworkError } from '../infrastructure/error-handler.js';
export class CratesRegistry {
    name = 'crates';
    baseUrl = 'https://crates.io/api/v1/crates';
    rateLimiter = getRateLimiter('crates');
    async getLatestVersion(packageName) {
        const cacheKey = createVersionCacheKey('crates', packageName);
        const cached = globalCache.get(cacheKey);
        if (cached)
            return cached;
        const version = await this.rateLimiter.execute(`crates:${packageName}`, async () => {
            const response = await fetchWithRetry(`${this.baseUrl}/${encodeURIComponent(packageName)}`, { retries: 3, timeout: 10000 });
            if (!response.ok) {
                if (response.status === 404) {
                    throw new PackageNotFoundError('crates', packageName);
                }
                throw new NetworkError(`Failed to fetch package: ${response.statusText}`, 'crates', packageName, response.status);
            }
            const data = await response.json();
            return data.crate.max_version;
        });
        globalCache.set(cacheKey, version, 1000 * 60 * 15);
        return version;
    }
    async getPackageInfo(packageName) {
        const cacheKey = `info:crates:${packageName}`;
        const cached = globalCache.get(cacheKey);
        if (cached)
            return cached;
        const response = await this.rateLimiter.execute(`crates:${packageName}`, async () => {
            return fetchWithRetry(`${this.baseUrl}/${encodeURIComponent(packageName)}`, { retries: 3, timeout: 10000 });
        });
        if (!response.ok) {
            if (response.status === 404) {
                throw new PackageNotFoundError('crates', packageName);
            }
            throw new NetworkError(`Failed to fetch package info: ${response.statusText}`, 'crates', packageName, response.status);
        }
        const data = await response.json();
        const info = {
            name: data.crate.name,
            latestVersion: data.crate.max_version,
            registry: 'crates',
            releaseDate: data.crate.updated_at,
            homepage: data.crate.homepage,
            description: data.crate.description,
            license: data.crate.license,
            repository: data.crate.repository,
            downloads: data.crate.downloads,
            maintainers: data.crate.maintainers?.length,
        };
        globalCache.set(cacheKey, info, 1000 * 60 * 30);
        return info;
    }
    async getVersionHistory(packageName, limit = 10) {
        const cacheKey = createHistoryCacheKey('crates', packageName);
        const cached = globalCache.get(cacheKey);
        if (cached)
            return cached.slice(0, limit);
        const response = await this.rateLimiter.execute(`crates:${packageName}`, async () => {
            return fetchWithRetry(`${this.baseUrl}/${encodeURIComponent(packageName)}/versions`, { retries: 3, timeout: 10000 });
        });
        if (!response.ok) {
            throw new NetworkError(`Failed to fetch version history: ${response.statusText}`, 'crates', packageName, response.status);
        }
        const data = await response.json();
        const versions = (data.versions || [])
            .slice(0, limit)
            .map((v) => ({
            version: v.num,
            date: v.created_at,
            releaseNotes: v.checksum,
        }));
        globalCache.set(cacheKey, versions, 1000 * 60 * 30);
        return versions;
    }
    async getReleaseNotes(packageName, version) {
        // crates.io 不直接提供 release notes，需要查看 crate 的文档
        return undefined;
    }
}
export const cratesRegistry = new CratesRegistry();
//# sourceMappingURL=crates.js.map