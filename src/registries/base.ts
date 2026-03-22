/**
 * 注册中心基础接口
 * 定义统一的包版本查询接口
 */

// 包信息接口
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

// 版本历史信息
export interface VersionHistory {
  version: string;
  date: string;
  releaseNotes?: string;
}

// 兼容性信息
export interface CompatibilityInfo {
  packageName: string;
  targetVersion: string;
  runtime: string;
  runtimeVersion: string;
  isCompatible: boolean;
  warnings?: string[];
  requirements?: string[];
}

// 发布信息
export interface ReleaseInfo {
  version: string;
  date: string;
  releaseNotes?: string;
  downloadUrl?: string;
  size?: number;
  shasum?: string;
}

// 注册中心接口
export interface Registry {
  name: string;
  getLatestVersion(packageName: string): Promise<string>;
  getPackageInfo(packageName: string): Promise<PackageInfo>;
  getVersionHistory(packageName: string, limit?: number): Promise<VersionHistory[]>;
  getReleaseNotes(packageName: string, version?: string): Promise<string | undefined>;
  checkLTS?(packageName: string): Promise<string | undefined>;
}

// 注册中心类型枚举
export enum RegistryType {
  NPM = 'npm',
  PYPI = 'pypi',
  MAVEN = 'maven',
  CRATES = 'crates',
  PACKAGIST = 'packagist',
  GITHUB = 'github',
}

// 注册中心配置
export interface RegistryConfig {
  baseUrl: string;
  timeout: number;
  headers?: Record<string, string>;
}

// 工厂类用于创建注册中心实例
export abstract class RegistryFactory {
  abstract create(): Registry;
}

// 注册中心映射
export const registryNames: Record<string, string> = {
  npm: 'npm Registry',
  pypi: 'Python Package Index',
  maven: 'Maven Central Repository',
  crates: 'crates.io',
  packagist: 'Packagist',
  github: 'GitHub Releases',
};
