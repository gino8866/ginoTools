/**
 * NPM 注册中心实现
 * 使用 npm registry API 获取包版本信息
 */
import { fetchWithRetry } from '../infrastructure/retry.js';
import { globalCache, createVersionCacheKey, createHistoryCacheKey } from '../infrastructure/cache.js';
import { getRateLimiter } from '../infrastructure/rate-limiter.js';
import { PackageNotFoundError, NetworkError } from '../infrastructure/error-handler.js';
export class NPMRegistry {
    name = 'npm';
    baseUrl = 'https://registry.npmjs.org';
    rateLimiter = getRateLimiter('npm');
    async getLatestVersion(packageName) {
        // 检查缓存
        const cacheKey = createVersionCacheKey('npm', packageName);
        const cached = globalCache.get(cacheKey);
        if (cached)
            return cached;
        // 使用限流器执行请求
        const version = await this.rateLimiter.execute(`npm:${packageName}`, async () => {
            const response = await fetchWithRetry(`${this.baseUrl}/${encodeURIComponent(packageName)}/latest`, { retries: 3, timeout: 10000 });
            if (!response.ok) {
                if (response.status === 404) {
                    throw new PackageNotFoundError('npm', packageName);
                }
                throw new NetworkError(`Failed to fetch package: ${response.statusText}`, 'npm', packageName, response.status);
            }
            const data = await response.json();
            return data.version;
        });
        // 存入缓存
        globalCache.set(cacheKey, version, 1000 * 60 * 15); // 15 分钟缓存
        return version;
    }
    async getPackageInfo(packageName) {
        const cacheKey = `info:npm:${packageName}`;
        const cached = globalCache.get(cacheKey);
        if (cached)
            return cached;
        const response = await this.rateLimiter.execute(`npm:${packageName}`, async () => {
            return fetchWithRetry(`${this.baseUrl}/${encodeURIComponent(packageName)}`, { retries: 3, timeout: 10000 });
        });
        if (!response.ok) {
            if (response.status === 404) {
                throw new PackageNotFoundError('npm', packageName);
            }
            throw new NetworkError(`Failed to fetch package info: ${response.statusText}`, 'npm', packageName, response.status);
        }
        const data = await response.json();
        const info = {
            name: data.name,
            latestVersion: data['dist-tags']?.latest || 'unknown',
            registry: 'npm',
            ltsVersion: data['dist-tags']?.next ? undefined : undefined, // npm 不直接支持 LTS
            releaseDate: data.time?.latest,
            homepage: data.homepage,
            description: data.description,
            license: data.license,
            repository: data.repository?.url,
            maintainers: data.maintainers?.length,
        };
        globalCache.set(cacheKey, info, 1000 * 60 * 30); // 30 分钟缓存
        return info;
    }
    async getVersionHistory(packageName, limit = 10) {
        const cacheKey = createHistoryCacheKey('npm', packageName);
        const cached = globalCache.get(cacheKey);
        if (cached)
            return cached.slice(0, limit);
        const response = await this.rateLimiter.execute(`npm:${packageName}`, async () => {
            return fetchWithRetry(`${this.baseUrl}/${encodeURIComponent(packageName)}`, { retries: 3, timeout: 10000 });
        });
        if (!response.ok) {
            throw new NetworkError(`Failed to fetch version history: ${response.statusText}`, 'npm', packageName, response.status);
        }
        const data = await response.json();
        const versions = [];
        if (data.versions) {
            Object.keys(data.versions).forEach((version) => {
                const versionData = data.versions[version];
                versions.push({
                    version,
                    date: versionData.created || versionData.date || '',
                    releaseNotes: versionData.description,
                });
            });
        }
        // 按日期排序（最新的在前）
        versions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        globalCache.set(cacheKey, versions, 1000 * 60 * 30);
        return versions.slice(0, limit);
    }
    async getReleaseNotes(packageName, version) {
        const targetVersion = version || (await this.getLatestVersion(packageName));
        const response = await this.rateLimiter.execute(`npm:${packageName}`, async () => {
            return fetchWithRetry(`${this.baseUrl}/${encodeURIComponent(packageName)}/${targetVersion}`, { retries: 3, timeout: 10000 });
        });
        if (!response.ok) {
            return undefined;
        }
        const data = await response.json();
        return data.description || data.releaseNotes;
    }
}
// 导出单例
export const npmRegistry = new NPMRegistry();
//# sourceMappingURL=npm.js.map