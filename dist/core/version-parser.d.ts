/**
 * 版本解析和比较模块
 * 提供语义化版本解析和比较功能
 */
export interface ParsedVersion {
    major: number;
    minor: number;
    patch: number;
    prerelease?: string;
    build?: string;
    original: string;
}
/**
 * 解析语义化版本字符串
 */
export declare function parseVersion(version: string): ParsedVersion | null;
/**
 * 比较两个版本
 * 返回: 1 (v1 > v2), -1 (v1 < v2), 0 (v1 === v2)
 */
export declare function compareVersions(v1: string, v2: string): number;
/**
 * 检查版本是否满足范围要求
 * 支持: ^1.0.0, ~1.0.0, >=1.0.0, 1.0.x, *
 */
export declare function satisfiesVersion(version: string, range: string): boolean;
/**
 * 排序版本列表（从新到旧）
 */
export declare function sortVersions(versions: string[]): string[];
/**
 * 获取版本类型
 */
export declare function getVersionType(version: string): 'major' | 'minor' | 'patch' | 'prerelease' | 'unknown';
/**
 * 检查是否为稳定版本
 */
export declare function isStableVersion(version: string): boolean;
/**
 * 提取版本前缀
 */
export declare function extractMajor(version: string): number;
/**
 * 获取下一个主要版本
 */
export declare function getNextMajorVersion(version: string): string;
/**
 * 获取下一个次要版本
 */
export declare function getNextMinorVersion(version: string): string;
/**
 * 获取下一个补丁版本
 */
export declare function getNextPatchVersion(version: string): string;
//# sourceMappingURL=version-parser.d.ts.map