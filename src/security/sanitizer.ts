/**
 * 输出过滤模块
 * 清理和格式化输出数据，防止信息泄露
 */

import { PackageInfo, VersionHistory, CompatibilityInfo } from '../registries/base.js';
import type { RuntimeInfo } from '../runtime/detector.js';
import type { SystemInfo } from '../runtime/system-info.js';

// 敏感字段列表
const SENSITIVE_PATHS = [
  'token',
  'password',
  'secret',
  'api_key',
  'apikey',
  'authorization',
  'auth',
];

// 下载计数格式化
function formatDownloads(downloads?: number): string {
  if (downloads === undefined) return 'N/A';
  if (downloads >= 1000000) return `${(downloads / 1000000).toFixed(1)}M`;
  if (downloads >= 1000) return `${(downloads / 1000).toFixed(1)}K`;
  return downloads.toString();
}

/**
 * 清理包信息，移除敏感数据
 */
export function sanitizePackageInfo(info: PackageInfo): PackageInfo {
  return {
    name: info.name,
    latestVersion: info.latestVersion,
    registry: info.registry,
    ltsVersion: info.ltsVersion,
    releaseDate: info.releaseDate,
    releaseNotes: info.releaseNotes?.substring(0, 500), // 限制长度
    engineRequirements: info.engineRequirements,
    homepage: info.homepage,
    description: info.description,
    license: info.license,
    downloads: info.downloads,
    maintainers: info.maintainers,
    repository: info.repository,
  };
}

/**
 * 清理版本历史
 */
export function sanitizeVersionHistory(history: VersionHistory[]): VersionHistory[] {
  return history.map((item) => ({
    version: item.version,
    date: item.date,
    releaseNotes: item.releaseNotes?.substring(0, 300), // 限制长度
  }));
}

/**
 * 清理兼容性信息
 */
export function sanitizeCompatibilityInfo(info: CompatibilityInfo): CompatibilityInfo {
  return {
    packageName: info.packageName,
    targetVersion: info.targetVersion,
    runtime: info.runtime,
    runtimeVersion: info.runtimeVersion,
    isCompatible: info.isCompatible,
    warnings: info.warnings?.slice(0, 5), // 最多 5 个警告
    requirements: info.requirements?.slice(0, 5),
  };
}

/**
 * 清理运行时信息
 */
export function sanitizeRuntimeInfo(runtime: RuntimeInfo): RuntimeInfo {
  return {
    name: runtime.name,
    version: runtime.version,
    path: runtime.path,
    latestVersion: runtime.latestVersion,
    isOutdated: runtime.isOutdated,
  };
}

/**
 * 清理系统信息
 */
export function sanitizeSystemInfo(info: SystemInfo, detailed: boolean = false): Partial<SystemInfo> {
  if (!detailed) {
    // 简洁模式：只返回关键信息
    return {
      os: info.os,
      osVersion: info.osVersion,
      arch: info.arch,
      cpuCores: info.cpuCores,
      totalMemory: info.totalMemory,
      freeMemory: info.freeMemory,
      nodeVersion: info.nodeVersion,
    };
  }

  // 详细模式
  return {
    os: info.os,
    osVersion: info.osVersion,
    arch: info.arch,
    cpuCores: info.cpuCores,
    cpuModel: info.cpuModel,
    totalMemory: info.totalMemory,
    freeMemory: info.freeMemory,
    totalDisk: info.totalDisk,
    freeDisk: info.freeDisk,
    hostname: info.hostname,
    platform: info.platform,
    nodeVersion: info.nodeVersion,
    uptime: info.uptime,
  };
}

/**
 * 清理任意对象（递归）
 */
export function sanitizeObject(obj: any, depth: number = 0): any {
  if (depth > 10) return '[max depth exceeded]';

  if (obj === null || obj === undefined) {
    return obj;
  }

  if (typeof obj !== 'object') {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map((item) => sanitizeObject(item, depth + 1));
  }

  const sanitized: any = {};
  for (const [key, value] of Object.entries(obj)) {
    // 检查是否为敏感字段
    const isSensitive = SENSITIVE_PATHS.some((path) =>
      key.toLowerCase().includes(path)
    );

    if (isSensitive) {
      sanitized[key] = '[redacted]';
    } else if (typeof value === 'object') {
      sanitized[key] = sanitizeObject(value, depth + 1);
    } else {
      sanitized[key] = value;
    }
  }

  return sanitized;
}

/**
 * 格式化错误响应
 */
export function formatErrorResponse(error: any): {
  error: string;
  code: string;
  details?: any;
} {
  return {
    error: error.message || 'An error occurred',
    code: error.code || 'UNKNOWN_ERROR',
    details: sanitizeObject(error.details || {}),
  };
}

/**
 * 格式化成功响应
 */
export function formatSuccessResponse<T>(data: T): {
  success: true;
  data: T;
  timestamp: string;
} {
  return {
    success: true,
    data: sanitizeObject(data),
    timestamp: new Date().toISOString(),
  };
}
