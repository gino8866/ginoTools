/**
 * crates.io 注册中心实现
 * 使用 crates.io API 获取 Rust 包版本信息
 */
import { Registry, PackageInfo, VersionHistory } from './base.js';
export declare class CratesRegistry implements Registry {
    name: string;
    private baseUrl;
    private rateLimiter;
    getLatestVersion(packageName: string): Promise<string>;
    getPackageInfo(packageName: string): Promise<PackageInfo>;
    getVersionHistory(packageName: string, limit?: number): Promise<VersionHistory[]>;
    getReleaseNotes(packageName: string, version?: string): Promise<string | undefined>;
}
export declare const cratesRegistry: CratesRegistry;
//# sourceMappingURL=crates.d.ts.map