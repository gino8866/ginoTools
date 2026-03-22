/**
 * GitHub Releases 注册中心实现
 * 使用 GitHub API 获取仓库的最新 releases 信息
 */

import { Registry, PackageInfo, VersionHistory } from './base.js';
import { fetchWithRetry } from '../infrastructure/retry.js';
import { globalCache, createVersionCacheKey, createHistoryCacheKey } from '../infrastructure/cache.js';
import { getRateLimiter } from '../infrastructure/rate-limiter.js';
import { PackageNotFoundError, NetworkError, RateLimitError } from '../infrastructure/error-handler.js';

export class GitHubRegistry implements Registry {
  name = 'github';
  private baseUrl = 'https://api.github.com';
  private rateLimiter = getRateLimiter('github');

  /**
   * 创建 GitHub 注册中心实例
   */
  constructor(private token?: string) {
    if (token) {
      this.token = token;
    } else {
      this.token = process.env.GITHUB_TOKEN;
    }
  }

  /**
   * 获取请求头
   */
  private getHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Accept': 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    return headers;
  }

  async getLatestVersion(packageName: string): Promise<string> {
    const cacheKey = createVersionCacheKey('github', packageName);
    const cached = globalCache.get(cacheKey) as string | undefined;
    if (cached) return cached;

    const version = await this.rateLimiter.execute(`github:${packageName}`, async () => {
      const response = await fetchWithRetry(
        `${this.baseUrl}/repos/${packageName}/releases/latest`,
        {
          retries: 3,
          timeout: 10000,
          headers: this.getHeaders(),
        }
      );

      if (response.status === 403) {
        const resetHeader = response.headers.get('X-RateLimit-Reset');
        const resetTime = resetHeader ? parseInt(resetHeader, 10) : undefined;
        throw new RateLimitError('github', resetTime);
      }

      if (response.status === 404) {
        throw new PackageNotFoundError('github', packageName);
      }

      if (!response.ok) {
        throw new NetworkError(
          `Failed to fetch release: ${response.statusText}`,
          'github',
          packageName,
          response.status
        );
      }

      const data = await response.json() as { tag_name: string };
      return data.tag_name;
    });

    globalCache.set(cacheKey, version, 1000 * 60 * 15);
    return version;
  }

  async getPackageInfo(packageName: string): Promise<PackageInfo> {
    const cacheKey = `info:github:${packageName}`;
    const cached = globalCache.get(cacheKey) as PackageInfo | undefined;
    if (cached) return cached;

    // 并行获取 release 和仓库信息
    const [releaseResponse, repoResponse] = await Promise.all([
      this.rateLimiter.execute(`github:${packageName}`, async () => {
        return fetchWithRetry(
          `${this.baseUrl}/repos/${packageName}/releases/latest`,
          {
            retries: 3,
            timeout: 10000,
            headers: this.getHeaders(),
          }
        );
      }),
      this.rateLimiter.execute(`github:${packageName}`, async () => {
        return fetchWithRetry(
          `${this.baseUrl}/repos/${packageName}`,
          {
            retries: 3,
            timeout: 10000,
            headers: this.getHeaders(),
          }
        );
      }),
    ]);

    if (releaseResponse.status === 404 || repoResponse.status === 404) {
      throw new PackageNotFoundError('github', packageName);
    }

    if (releaseResponse.status === 403) {
      const resetHeader = releaseResponse.headers.get('X-RateLimit-Reset');
      const resetTime = resetHeader ? parseInt(resetHeader, 10) : undefined;
      throw new RateLimitError('github', resetTime);
    }

    if (!releaseResponse.ok || !repoResponse.ok) {
      throw new NetworkError(
        `Failed to fetch package info`,
        'github',
        packageName
      );
    }

    const [releaseData, repoData] = await Promise.all([
      releaseResponse.json() as Promise<{
        tag_name: string;
        published_at?: string;
        body?: string;
        assets?: Array<{ download_count?: number }>;
      }>,
      repoResponse.json() as Promise<{
        full_name: string;
        html_url: string;
        description?: string;
        license?: { spdx_id?: string };
      }>,
    ]);

    const info: PackageInfo = {
      name: repoData.full_name,
      latestVersion: releaseData.tag_name,
      registry: 'github',
      releaseDate: releaseData.published_at,
      homepage: repoData.html_url,
      description: repoData.description,
      license: repoData.license?.spdx_id,
      repository: repoData.html_url,
      downloads: releaseData.assets?.reduce(
        (sum, asset) => sum + (asset.download_count || 0),
        0
      ),
    };

    globalCache.set(cacheKey, info, 1000 * 60 * 30);
    return info;
  }

  async getVersionHistory(packageName: string, limit: number = 10): Promise<VersionHistory[]> {
    const cacheKey = createHistoryCacheKey('github', packageName);
    const cached = globalCache.get(cacheKey) as VersionHistory[] | undefined;
    if (cached) return cached.slice(0, limit);

    const response = await this.rateLimiter.execute(`github:${packageName}`, async () => {
      return fetchWithRetry(
        `${this.baseUrl}/repos/${packageName}/releases?per_page=${limit}`,
        {
          retries: 3,
          timeout: 10000,
          headers: this.getHeaders(),
        }
      );
    });

    if (response.status === 404) {
      throw new PackageNotFoundError('github', packageName);
    }

    if (response.status === 403) {
      const resetHeader = response.headers.get('X-RateLimit-Reset');
      const resetTime = resetHeader ? parseInt(resetHeader, 10) : undefined;
      throw new RateLimitError('github', resetTime);
    }

    if (!response.ok) {
      throw new NetworkError(
        `Failed to fetch version history: ${response.statusText}`,
        'github',
        packageName,
        response.status
      );
    }

    const data = await response.json() as Array<{
      tag_name: string;
      published_at?: string;
      body?: string;
    }>;
    const versions: VersionHistory[] = (data || []).map((release) => ({
      version: release.tag_name,
      date: release.published_at,
      releaseNotes: release.body?.substring(0, 200),
    }));

    globalCache.set(cacheKey, versions, 1000 * 60 * 30);
    return versions;
  }

  async getReleaseNotes(packageName: string, version?: string): Promise<string | undefined> {
    if (!version) {
      const release = await fetch(
        `${this.baseUrl}/repos/${packageName}/releases/latest`,
        { headers: this.getHeaders() }
      );
      if (!release.ok) return undefined;
      const data = await release.json() as { body?: string };
      return data.body;
    }

    // 获取指定版本的 release
    const response = await this.rateLimiter.execute(`github:${packageName}`, async () => {
      return fetchWithRetry(
        `${this.baseUrl}/repos/${packageName}/releases/tags/${encodeURIComponent(version)}`,
        {
          retries: 3,
          timeout: 10000,
          headers: this.getHeaders(),
        }
      );
    });

    if (!response.ok) {
      return undefined;
    }

    const data = await response.json() as { body?: string };
    return data.body;
  }
}

export const githubRegistry = new GitHubRegistry();
