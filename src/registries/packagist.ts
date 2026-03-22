/**
 * Packagist 注册中心实现
 * 使用 Packagist API 获取 PHP 包版本信息
 */

import { Registry, PackageInfo, VersionHistory } from './base.js';
import { fetchWithRetry } from '../infrastructure/retry.js';
import { globalCache, createVersionCacheKey, createHistoryCacheKey } from '../infrastructure/cache.js';
import { getRateLimiter } from '../infrastructure/rate-limiter.js';
import { PackageNotFoundError, NetworkError } from '../infrastructure/error-handler.js';

export class PackagistRegistry implements Registry {
  name = 'packagist';
  private baseUrl = 'https://packagist.org';
  private rateLimiter = getRateLimiter('packagist');

  async getLatestVersion(packageName: string): Promise<string> {
    const cacheKey = createVersionCacheKey('packagist', packageName);
    const cached = globalCache.get(cacheKey) as string | undefined;
    if (cached) return cached;

    const version = await this.rateLimiter.execute(`packagist:${packageName}`, async () => {
      const response = await fetchWithRetry(
        `${this.baseUrl}/packages/${encodeURIComponent(packageName)}.json`,
        { retries: 3, timeout: 10000 }
      );

      if (!response.ok) {
        if (response.status === 404) {
          throw new PackageNotFoundError('packagist', packageName);
        }
        throw new NetworkError(
          `Failed to fetch package: ${response.statusText}`,
          'packagist',
          packageName,
          response.status
        );
      }

      const data = await response.json() as { package: { latest_version: string } };
      return data.package.latest_version;
    });

    globalCache.set(cacheKey, version, 1000 * 60 * 15);
    return version;
  }

  async getPackageInfo(packageName: string): Promise<PackageInfo> {
    const cacheKey = `info:packagist:${packageName}`;
    const cached = globalCache.get(cacheKey) as PackageInfo | undefined;
    if (cached) return cached;

    const response = await this.rateLimiter.execute(`packagist:${packageName}`, async () => {
      return fetchWithRetry(
        `${this.baseUrl}/packages/${encodeURIComponent(packageName)}.json`,
        { retries: 3, timeout: 10000 }
      );
    });

    if (!response.ok) {
      if (response.status === 404) {
        throw new PackageNotFoundError('packagist', packageName);
      }
      throw new NetworkError(
        `Failed to fetch package info: ${response.statusText}`,
        'packagist',
        packageName,
        response.status
      );
    }

    const data = await response.json() as {
      package: {
        name: string;
        latest_version: string;
        latest_release_date?: string;
        homepage?: string;
        description?: string;
        license?: string[];
        repository?: string;
        downloads?: { total?: number };
        maintainers?: Array<{ name: string }>;
      };
    };
    const pkg = data.package;
    const info: PackageInfo = {
      name: pkg.name,
      latestVersion: pkg.latest_version,
      registry: 'packagist',
      releaseDate: pkg.latest_release_date,
      homepage: pkg.homepage,
      description: pkg.description,
      license: pkg.license?.[0],
      repository: pkg.repository,
      downloads: pkg.downloads?.total,
      maintainers: pkg.maintainers?.length,
    };

    globalCache.set(cacheKey, info, 1000 * 60 * 30);
    return info;
  }

  async getVersionHistory(packageName: string, limit: number = 10): Promise<VersionHistory[]> {
    const cacheKey = createHistoryCacheKey('packagist', packageName);
    const cached = globalCache.get(cacheKey) as VersionHistory[] | undefined;
    if (cached) return cached.slice(0, limit);

    const response = await this.rateLimiter.execute(`packagist:${packageName}`, async () => {
      return fetchWithRetry(
        `${this.baseUrl}/packages/${encodeURIComponent(packageName)}.json`,
        { retries: 3, timeout: 10000 }
      );
    });

    if (!response.ok) {
      throw new NetworkError(
        `Failed to fetch version history: ${response.statusText}`,
        'packagist',
        packageName,
        response.status
      );
    }

    const data = await response.json() as {
      package: {
        versions?: Record<string, { time?: string; description?: string }>;
      };
    };
    const versions: VersionHistory[] = [];

    if (data.package.versions) {
      Object.keys(data.package.versions).forEach((version) => {
        const v = data.package.versions[version];
        versions.push({
          version,
          date: v.time,
          releaseNotes: v.description,
        });
      });
    }

    versions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    globalCache.set(cacheKey, versions, 1000 * 60 * 30);
    return versions.slice(0, limit);
  }

  async getReleaseNotes(packageName: string, version?: string): Promise<string | undefined> {
    const targetVersion = version || (await this.getLatestVersion(packageName));

    const response = await this.rateLimiter.execute(`packagist:${packageName}`, async () => {
      return fetchWithRetry(
        `${this.baseUrl}/packages/${encodeURIComponent(packageName)}.json`,
        { retries: 3, timeout: 10000 }
      );
    });

    if (!response.ok) {
      return undefined;
    }

    const data = await response.json() as {
      package: {
        versions?: Record<string, { description?: string }>;
      };
    };
    const versionData = data.package.versions?.[targetVersion];
    return versionData?.description;
  }
}

export const packagistRegistry = new PackagistRegistry();
