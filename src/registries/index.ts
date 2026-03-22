/**
 * 注册中心工厂
 * 提供统一的注册中心实例获取接口
 */

import { Registry, RegistryType } from './base.js';
import { NPMRegistry } from './npm.js';
import { PyPIRegistry } from './pypi.js';
import { MavenRegistry } from './maven.js';
import { CratesRegistry } from './crates.js';
import { PackagistRegistry } from './packagist.js';
import { GitHubRegistry } from './github.js';

// 注册中心实例映射
const registries = new Map<string, Registry>();
registries.set('npm', new NPMRegistry());
registries.set('pypi', new PyPIRegistry());
registries.set('maven', new MavenRegistry());
registries.set('crates', new CratesRegistry());
registries.set('packagist', new PackagistRegistry());

// GitHub 注册中心需要特殊处理（需要 token）
let githubRegistry: GitHubRegistry | null = null;

/**
 * 获取注册中心实例
 */
export function getRegistry(type: string, options?: { githubToken?: string }): Registry {
  const normalizedType = type.toLowerCase();

  // 处理 GitHub
  if (normalizedType === 'github') {
    if (!githubRegistry) {
      githubRegistry = new GitHubRegistry(options?.githubToken);
    } else if (options?.githubToken) {
      githubRegistry = new GitHubRegistry(options.githubToken);
    }
    return githubRegistry;
  }

  const registry = registries.get(normalizedType);
  if (!registry) {
    throw new Error(`Unsupported registry type: ${type}`);
  }

  return registry;
}

/**
 * 获取所有支持的注册中心类型
 */
export function getSupportedRegistries(): string[] {
  return ['npm', 'pypi', 'maven', 'crates', 'packagist', 'github'];
}

/**
 * 批量获取注册中心实例
 */
export function getRegistries(types: string[]): Registry[] {
  return types.map((type) => getRegistry(type));
}

// 导出所有注册中心类型
export { RegistryType } from './base.js';
export type { Registry, PackageInfo, VersionHistory, CompatibilityInfo, ReleaseInfo } from './base.js';
export { npmRegistry } from './npm.js';
export { pypiRegistry } from './pypi.js';
export { mavenRegistry } from './maven.js';
export { cratesRegistry } from './crates.js';
export { packagistRegistry } from './packagist.js';
export { GitHubRegistry } from './github.js';
