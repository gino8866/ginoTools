/**
 * 注册中心工厂
 * 提供统一的注册中心实例获取接口
 */
import { Registry } from './base.js';
/**
 * 获取注册中心实例
 */
export declare function getRegistry(type: string, options?: {
    githubToken?: string;
}): Registry;
/**
 * 获取所有支持的注册中心类型
 */
export declare function getSupportedRegistries(): string[];
/**
 * 批量获取注册中心实例
 */
export declare function getRegistries(types: string[]): Registry[];
export { RegistryType } from './base.js';
export type { Registry, PackageInfo, VersionHistory, CompatibilityInfo, ReleaseInfo } from './base.js';
export { npmRegistry } from './npm.js';
export { pypiRegistry } from './pypi.js';
export { mavenRegistry } from './maven.js';
export { cratesRegistry } from './crates.js';
export { packagistRegistry } from './packagist.js';
export { GitHubRegistry } from './github.js';
//# sourceMappingURL=index.d.ts.map