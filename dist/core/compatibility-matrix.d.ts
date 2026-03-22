/**
 * 版本兼容性分析模块
 * 分析框架版本与运行环境的兼容性
 */
import { CompatibilityInfo } from '../registries/base.js';
/**
 * 检查版本兼容性
 */
export declare function checkCompatibility(packageName: string, targetVersion: string, runtime: string, runtimeVersion: string): CompatibilityInfo;
/**
 * 批量检查兼容性
 */
export declare function checkBatchCompatibility(packages: Array<{
    name: string;
    version: string;
}>, runtime: string, runtimeVersion: string): CompatibilityInfo[];
/**
 * 获取兼容性报告
 */
export declare function generateCompatibilityReport(compatibilities: CompatibilityInfo[]): {
    summary: string;
    incompatible: CompatibilityInfo[];
    warnings: CompatibilityInfo[];
    compatible: CompatibilityInfo[];
};
//# sourceMappingURL=compatibility-matrix.d.ts.map