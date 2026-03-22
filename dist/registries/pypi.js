/**
 * PyPI 注册中心实现
 * 使用 PyPI JSON API 获取包版本信息
 */
import { fetchWithRetry } from '../infrastructure/retry.js';
import { globalCache, createVersionCacheKey, createHistoryCacheKey } from '../infrastructure/cache.js';
import { getRateLimiter } from '../infrastructure/rate-limiter.js';
import { PackageNotFoundError, NetworkError } from '../infrastructure/error-handler.js';
export class PyPIRegistry {
    name = 'pypi';
    baseUrl = 'https://pypi.org/pypi';
    rateLimiter = getRateLimiter('pypi');
    async getLatestVersion(packageName) {
        const cacheKey = createVersionCacheKey('pypi', packageName);
        const cached = globalCache.get(cacheKey);
        if (cached)
            return cached;
        const version = await this.rateLimiter.execute(`pypi:${packageName}`, async () => {
            const response = await fetchWithRetry(`${this.baseUrl}/${encodeURIComponent(packageName)}/json`, { retries: 3, timeout: 10000 });
            if (!response.ok) {
                if (response.status === 404) {
                    throw new PackageNotFoundError('pypi', packageName);
                }
                throw new NetworkError(`Failed to fetch package: ${response.statusText}`, 'pypi', packageName, response.status);
            }
            const data = await response.json();
            return data.info.version;
        });
        globalCache.set(cacheKey, version, 1000 * 60 * 15);
        return version;
    }
    async getPackageInfo(packageName) {
        const cacheKey = `info:pypi:${packageName}`;
        const cached = globalCache.get(cacheKey);
        if (cached)
            return cached;
        const response = await this.rateLimiter.execute(`pypi:${packageName}`, async () => {
            return fetchWithRetry(`${this.baseUrl}/${encodeURIComponent(packageName)}/json`, { retries: 3, timeout: 10000 });
        });
        if (!response.ok) {
            if (response.status === 404) {
                throw new PackageNotFoundError('pypi', packageName);
            }
            throw new NetworkError(`Failed to fetch package info: ${response.statusText}`, 'pypi', packageName, response.status);
        }
        const data = await response.json();
        const info = {
            name: data.info.name,
            latestVersion: data.info.version,
            registry: 'pypi',
            releaseDate: data.releases?.[data.info.version]?.[0]?.upload_time,
            homepage: data.info.home_page,
            description: data.info.summary,
            license: data.info.license,
            repository: data.info.project_urls?.Repository || data.info.project_urls?.Source,
            maintainers: data.info.maintainers?.length,
        };
        globalCache.set(cacheKey, info, 1000 * 60 * 30);
        return info;
    }
    async getVersionHistory(packageName, limit = 10) {
        const cacheKey = createHistoryCacheKey('pypi', packageName);
        const cached = globalCache.get(cacheKey);
        if (cached)
            return cached.slice(0, limit);
        const response = await this.rateLimiter.execute(`pypi:${packageName}`, async () => {
            return fetchWithRetry(`${this.baseUrl}/${encodeURIComponent(packageName)}/json`, { retries: 3, timeout: 10000 });
        });
        if (!response.ok) {
            throw new NetworkError(`Failed to fetch version history: ${response.statusText}`, 'pypi', packageName, response.status);
        }
        const data = await response.json();
        const versions = [];
        if (data.releases) {
            Object.keys(data.releases).forEach((version) => {
                const releases = data.releases[version];
                if (releases && releases.length > 0) {
                    versions.push({
                        version,
                        date: releases[0].upload_time,
                    });
                }
            });
        }
        versions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        globalCache.set(cacheKey, versions, 1000 * 60 * 30);
        return versions.slice(0, limit);
    }
    async getReleaseNotes(packageName, version) {
        const targetVersion = version || (await this.getLatestVersion(packageName));
        const response = await this.rateLimiter.execute(`pypi:${packageName}`, async () => {
            return fetchWithRetry(`${this.baseUrl}/${encodeURIComponent(packageName)}/${encodeURIComponent(targetVersion)}/json`, { retries: 3, timeout: 10000 });
        });
        if (!response.ok) {
            return undefined;
        }
        const data = await response.json();
        return data.info.summary;
    }
}
export const pypiRegistry = new PyPIRegistry();
//# sourceMappingURL=pypi.js.map