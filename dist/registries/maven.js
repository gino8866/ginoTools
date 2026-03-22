/**
 * Maven Central 注册中心实现
 * 使用 Maven Central Repository API 获取包版本信息
 */
import { fetchWithRetry } from '../infrastructure/retry.js';
import { globalCache, createVersionCacheKey } from '../infrastructure/cache.js';
import { getRateLimiter } from '../infrastructure/rate-limiter.js';
import { PackageNotFoundError, NetworkError } from '../infrastructure/error-handler.js';
export class MavenRegistry {
    name = 'maven';
    baseUrl = 'https://repo1.maven.org/maven2';
    metadataUrl = 'https://repo1.maven.org/maven2';
    rateLimiter = getRateLimiter('maven');
    /**
     * 解析 Maven 坐标
     */
    parseCoordinates(packageName) {
        const parts = packageName.split(':');
        if (parts.length === 2) {
            return { groupId: parts[0], artifactId: parts[1] };
        }
        return { groupId: packageName, artifactId: packageName };
    }
    async getLatestVersion(packageName) {
        const cacheKey = createVersionCacheKey('maven', packageName);
        const cached = globalCache.get(cacheKey);
        if (cached)
            return cached;
        const { groupId, artifactId } = this.parseCoordinates(packageName);
        const groupPath = groupId.replace(/\./g, '/');
        const metadataUrl = `${this.metadataUrl}/${groupPath}/${artifactId}/maven-metadata.xml`;
        const version = await this.rateLimiter.execute(`maven:${packageName}`, async () => {
            const response = await fetchWithRetry(metadataUrl, { retries: 3, timeout: 15000 });
            if (!response.ok) {
                if (response.status === 404) {
                    throw new PackageNotFoundError('maven', packageName);
                }
                throw new NetworkError(`Failed to fetch metadata: ${response.statusText}`, 'maven', packageName, response.status);
            }
            const xml = await response.text();
            // 解析 XML 获取最新版本
            const latestMatch = xml.match(/<latest>([^<]+)<\/latest>/);
            const versionsMatch = xml.match(/<versions>([\s\S]*?)<\/versions>/);
            if (latestMatch) {
                return latestMatch[1];
            }
            if (versionsMatch) {
                const versions = [];
                const versionMatches = versionsMatch[1].match(/<version>([^<]+)<\/version>/g);
                if (versionMatches) {
                    versionMatches.forEach((v) => {
                        versions.push(v.replace(/<\/?version>/g, ''));
                    });
                }
                // 返回最后一个版本
                return versions[versions.length - 1] || 'unknown';
            }
            return 'unknown';
        });
        globalCache.set(cacheKey, version, 1000 * 60 * 15);
        return version;
    }
    async getPackageInfo(packageName) {
        const cacheKey = `info:maven:${packageName}`;
        const cached = globalCache.get(cacheKey);
        if (cached)
            return cached;
        const { groupId, artifactId } = this.parseCoordinates(packageName);
        const groupPath = groupId.replace(/\./g, '/');
        // 获取 POM 文件
        const pomUrl = `${this.baseUrl}/${groupPath}/${artifactId}/maven-metadata.xml`;
        const response = await this.rateLimiter.execute(`maven:${packageName}`, async () => {
            return fetchWithRetry(pomUrl, { retries: 3, timeout: 15000 });
        });
        if (!response.ok) {
            if (response.status === 404) {
                throw new PackageNotFoundError('maven', packageName);
            }
            throw new NetworkError(`Failed to fetch package info: ${response.statusText}`, 'maven', packageName, response.status);
        }
        const xml = await response.text();
        // 简单解析版本信息
        const latestMatch = xml.match(/<latest>([^<]+)<\/latest>/);
        const releaseMatch = xml.match(/<release>([^<]+)<\/release>/);
        const info = {
            name: `${groupId}:${artifactId}`,
            latestVersion: latestMatch?.[1] || releaseMatch?.[1] || 'unknown',
            registry: 'maven',
        };
        globalCache.set(cacheKey, info, 1000 * 60 * 30);
        return info;
    }
    async getVersionHistory(packageName, limit = 10) {
        const { groupId, artifactId } = this.parseCoordinates(packageName);
        const groupPath = groupId.replace(/\./g, '/');
        const metadataUrl = `${this.metadataUrl}/${groupPath}/${artifactId}/maven-metadata.xml`;
        const response = await this.rateLimiter.execute(`maven:${packageName}`, async () => {
            return fetchWithRetry(metadataUrl, { retries: 3, timeout: 15000 });
        });
        if (!response.ok) {
            throw new NetworkError(`Failed to fetch version history: ${response.statusText}`, 'maven', packageName, response.status);
        }
        const xml = await response.text();
        const versions = [];
        const versionMatches = xml.match(/<version>([^<]+)<\/version>/g);
        if (versionMatches) {
            versionMatches.forEach((v) => {
                const version = v.replace(/<\/?version>/g, '');
                versions.push({
                    version,
                    date: '', // Maven metadata 不包含版本发布日期
                });
            });
        }
        return versions.slice(0, limit);
    }
    async getReleaseNotes(packageName, version) {
        // Maven 不直接支持 release notes，需要额外的处理
        return undefined;
    }
}
export const mavenRegistry = new MavenRegistry();
//# sourceMappingURL=maven.js.map