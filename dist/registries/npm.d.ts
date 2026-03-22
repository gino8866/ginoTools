/**
 * NPM 注册中心实现
 * 使用 npm registry API 获取包版本信息
 */
import { Registry, PackageInfo, VersionHistory } from './base.js';
export declare class NPMRegistry implements Registry {
    name: string;
    private baseUrl;
    private rateLimiter;
    getLatestVersion(packageName: string): Promise<string>;
    getPackageInfo(packageName: string): Promise<PackageInfo>;
    getVersionHistory(packageName: string, limit?: number): Promise<VersionHistory[]>;
    getReleaseNotes(packageName: string, version?: string): Promise<string | undefined>;
}
export declare const npmRegistry: NPMRegistry;
//# sourceMappingURL=npm.d.ts.map