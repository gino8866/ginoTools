/**
 * 注册中心基础接口
 * 定义统一的包版本查询接口
 */
export interface PackageInfo {
    name: string;
    latestVersion: string;
    registry: string;
    ltsVersion?: string;
    releaseDate?: string;
    releaseNotes?: string;
    engineRequirements?: string;
    homepage?: string;
    description?: string;
    license?: string;
    downloads?: number;
    maintainers?: number;
    repository?: string;
}
export interface VersionHistory {
    version: string;
    date: string;
    releaseNotes?: string;
}
export interface CompatibilityInfo {
    packageName: string;
    targetVersion: string;
    runtime: string;
    runtimeVersion: string;
    isCompatible: boolean;
    warnings?: string[];
    requirements?: string[];
}
export interface ReleaseInfo {
    version: string;
    date: string;
    releaseNotes?: string;
    downloadUrl?: string;
    size?: number;
    shasum?: string;
}
export interface Registry {
    name: string;
    getLatestVersion(packageName: string): Promise<string>;
    getPackageInfo(packageName: string): Promise<PackageInfo>;
    getVersionHistory(packageName: string, limit?: number): Promise<VersionHistory[]>;
    getReleaseNotes(packageName: string, version?: string): Promise<string | undefined>;
    checkLTS?(packageName: string): Promise<string | undefined>;
}
export declare enum RegistryType {
    NPM = "npm",
    PYPI = "pypi",
    MAVEN = "maven",
    CRATES = "crates",
    PACKAGIST = "packagist",
    GITHUB = "github"
}
export interface RegistryConfig {
    baseUrl: string;
    timeout: number;
    headers?: Record<string, string>;
}
export declare abstract class RegistryFactory {
    abstract create(): Registry;
}
export declare const registryNames: Record<string, string>;
//# sourceMappingURL=base.d.ts.map