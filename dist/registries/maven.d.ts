/**
 * Maven Central 注册中心实现
 * 使用 Maven Central Repository API 获取包版本信息
 */
import { Registry, PackageInfo, VersionHistory } from './base.js';
export declare class MavenRegistry implements Registry {
    name: string;
    private baseUrl;
    private metadataUrl;
    private rateLimiter;
    /**
     * 解析 Maven 坐标
     */
    private parseCoordinates;
    getLatestVersion(packageName: string): Promise<string>;
    getPackageInfo(packageName: string): Promise<PackageInfo>;
    getVersionHistory(packageName: string, limit?: number): Promise<VersionHistory[]>;
    getReleaseNotes(packageName: string, version?: string): Promise<string | undefined>;
}
export declare const mavenRegistry: MavenRegistry;
//# sourceMappingURL=maven.d.ts.map