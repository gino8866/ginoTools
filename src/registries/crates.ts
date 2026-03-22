/**
 * crates.io 注册中心实现
 * 使用 crates.io API 获取 Rust 包版本信息
 */

import { Registry, PackageInfo, VersionHistory } from './base.js';
import { fetchWithRetry } from '../infrastructure/retry.js';
import { globalCache, createVersionCacheKey, createHistoryCacheKey } from '../infrastructure/cache.js';
import { getRateLimiter } from '../infrastructure/rate-limiter.js';
import { PackageNotFoundError, NetworkError } from '../infrastructure/error-handler.js';

export class CratesRegistry implements Registry {
  name = 'crates';
  private baseUrl = 'https://crates.io/api/v1/crates';
  private rateLimiter = getRateLimiter('crates');

  async getLatestVersion(packageName: string): Promise<string> {
    const cacheKey = createVersionCacheKey('crates', packageName);
    const cached = globalCache.get(cacheKey) as string | undefined;
    if (cached) return cached;

    const version = await this.rateLimiter.execute(`crates:${packageName}`, async () => {
      const response = await fetchWithRetry(
        `${this.baseUrl}/${encodeURIComponent(packageName)}`,
        { retries: 3, timeout: 10000 }
      );

      if (!response.ok) {
        if (response.status === 404) {
          throw new PackageNotFoundError('crates', packageName);
        }
        throw new NetworkError(
          `Failed to fetch package: ${response.statusText}`,
          'crates',
          packageName,
          response.status
        );
      }

      const data = await response.json() as { crate: { max_version: string } };
      return data.crate.max_version;
    });

    globalCache.set(cacheKey, version, 1000 * 60 * 15);
    return version;
  }

  async getPackageInfo(packageName: string): Promise<PackageInfo> {
    const cacheKey = `info:crates:${packageName}`;
    const cached = globalCache.get(cacheKey) as PackageInfo | undefined;
    if (cached) return cached;

    const response = await this.rateLimiter.execute(`crates:${packageName}`, async () => {
      return fetchWithRetry(
        `${this.baseUrl}/${encodeURIComponent(packageName)}`,
        { retries: 3, timeout: 10000 }
      );
    });

    if (!response.ok) {
      if (response.status === 404) {
        throw new PackageNotFoundError('crates', packageName);
      }
      throw new NetworkError(
        `Failed to fetch package info: ${response.statusText}`,
        'crates',
        packageName,
        response.status
      );
    }

    const data = await response.json() as {
      crate: {
        name: string;
        max_version: string;
        updated_at?: string;
        homepage?: string;
        description?: string;
        license?: string;
        repository?: string;
        downloads: number;
        maintainers?: string[];
      }
    };
    const info: PackageInfo = {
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

  async getVersionHistory(packageName: string, limit: number = 10): Promise<VersionHistory[]> {
    const cacheKey = createHistoryCacheKey('crates', packageName);
    const cached = globalCache.get(cacheKey) as VersionHistory[] | undefined;
    if (cached) return cached.slice(0, limit);

    const response = await this.rateLimiter.execute(`crates:${packageName}`, async () => {
      return fetchWithRetry(
        `${this.baseUrl}/${encodeURIComponent(packageName)}/versions`,
        { retries: 3, timeout: 10000 }
      );
    });

    if (!response.ok) {
      throw new NetworkError(
        `Failed to fetch version history: ${response.statusText}`,
        'crates',
        packageName,
        response.status
      );
    }

    const data = await response.json() as { versions?: Array<{ num: string; created_at: string; checksum?: string }> };
    const versions: VersionHistory[] = (data.versions || [])
      .slice(0, limit)
      .map((v) => ({
        version: v.num,
        date: v.created_at,
        releaseNotes: v.checksum,
      }));

    globalCache.set(cacheKey, versions, 1000 * 60 * 30);
    return versions;
  }

  async getReleaseNotes(packageName: string, version?: string): Promise<string | undefined> {
    // crates.io 不直接提供 release notes，需要查看 crate 的文档
    return undefined;
  }
}

export const cratesRegistry = new CratesRegistry();
