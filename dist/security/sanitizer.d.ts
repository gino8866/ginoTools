/**
 * 输出过滤模块
 * 清理和格式化输出数据，防止信息泄露
 */
import { PackageInfo, VersionHistory, CompatibilityInfo } from '../registries/base.js';
import type { RuntimeInfo } from '../runtime/detector.js';
import type { SystemInfo } from '../runtime/system-info.js';
/**
 * 清理包信息，移除敏感数据
 */
export declare function sanitizePackageInfo(info: PackageInfo): PackageInfo;
/**
 * 清理版本历史
 */
export declare function sanitizeVersionHistory(history: VersionHistory[]): VersionHistory[];
/**
 * 清理兼容性信息
 */
export declare function sanitizeCompatibilityInfo(info: CompatibilityInfo): CompatibilityInfo;
/**
 * 清理运行时信息
 */
export declare function sanitizeRuntimeInfo(runtime: RuntimeInfo): RuntimeInfo;
/**
 * 清理系统信息
 */
export declare function sanitizeSystemInfo(info: SystemInfo, detailed?: boolean): Partial<SystemInfo>;
/**
 * 清理任意对象（递归）
 */
export declare function sanitizeObject(obj: any, depth?: number): any;
/**
 * 格式化错误响应
 */
export declare function formatErrorResponse(error: any): {
    error: string;
    code: string;
    details?: any;
};
/**
 * 格式化成功响应
 */
export declare function formatSuccessResponse<T>(data: T): {
    success: true;
    data: T;
    timestamp: string;
};
//# sourceMappingURL=sanitizer.d.ts.map