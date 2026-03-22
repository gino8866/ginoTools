/**
 * Packagist 注册中心实现
 * 使用 Packagist API 获取 PHP 包版本信息
 */
import { Registry, PackageInfo, VersionHistory } from './base.js';
export declare class PackagistRegistry implements Registry {
    name: string;
    private baseUrl;
    private rateLimiter;
    getLatestVersion(packageName: string): Promise<string>;
    getPackageInfo(packageName: string): Promise<PackageInfo>;
    getVersionHistory(packageName: string, limit?: number): Promise<VersionHistory[]>;
    getReleaseNotes(packageName: string, version?: string): Promise<string | undefined>;
}
export declare const packagistRegistry: PackagistRegistry;
//# sourceMappingURL=packagist.d.ts.map