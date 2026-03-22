/**
 * GitHub Releases 注册中心实现
 * 使用 GitHub API 获取仓库的最新 releases 信息
 */
import { Registry, PackageInfo, VersionHistory } from './base.js';
export declare class GitHubRegistry implements Registry {
    private token?;
    name: string;
    private baseUrl;
    private rateLimiter;
    /**
     * 创建 GitHub 注册中心实例
     */
    constructor(token?: string);
    /**
     * 获取请求头
     */
    private getHeaders;
    getLatestVersion(packageName: string): Promise<string>;
    getPackageInfo(packageName: string): Promise<PackageInfo>;
    getVersionHistory(packageName: string, limit?: number): Promise<VersionHistory[]>;
    getReleaseNotes(packageName: string, version?: string): Promise<string | undefined>;
}
export declare const githubRegistry: GitHubRegistry;
//# sourceMappingURL=github.d.ts.map