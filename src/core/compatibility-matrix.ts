/**
 * 版本兼容性分析模块
 * 分析框架版本与运行环境的兼容性
 */

import { CompatibilityInfo } from '../registries/base.js';
import { parseVersion, compareVersions, satisfiesVersion } from './version-parser.js';

// 兼容性矩阵定义
interface CompatibilityRule {
  runtime: string;
  runtimeVersion: string;
  minVersion: string;
  maxVersion?: string;
  warning?: string;
  notes?: string;
}

// 已知框架的兼容性规则
const compatibilityRules: Record<string, CompatibilityRule[]> = {
  // Node.js 框架
  express: [
    { runtime: 'node', runtimeVersion: '18.x', minVersion: '4.17.1' },
    { runtime: 'node', runtimeVersion: '16.x', minVersion: '4.17.1' },
    { runtime: 'node', runtimeVersion: '14.x', minVersion: '4.17.1' },
  ],
  next: [
    { runtime: 'node', runtimeVersion: '18.x', minVersion: '13.0.0' },
    { runtime: 'node', runtimeVersion: '16.x', minVersion: '12.0.0' },
    { runtime: 'node', runtimeVersion: '14.x', minVersion: '10.13.0', warning: 'Node 14 is deprecated' },
  ],
  react: [
    { runtime: 'node', runtimeVersion: '18.x', minVersion: '18.0.0' },
    { runtime: 'node', runtimeVersion: '16.x', minVersion: '16.0.0' },
    { runtime: 'node', runtimeVersion: '14.x', minVersion: '14.0.0' },
  ],

  // Python 框架
  django: [
    { runtime: 'python', runtimeVersion: '3.11', minVersion: '4.2' },
    { runtime: 'python', runtimeVersion: '3.10', minVersion: '4.0' },
    { runtime: 'python', runtimeVersion: '3.9', minVersion: '3.2' },
    { runtime: 'python', runtimeVersion: '3.8', minVersion: '3.0', warning: 'Python 3.8 support ending' },
  ],
  flask: [
    { runtime: 'python', runtimeVersion: '3.11', minVersion: '2.3.0' },
    { runtime: 'python', runtimeVersion: '3.10', minVersion: '2.2.0' },
    { runtime: 'python', runtimeVersion: '3.9', minVersion: '2.0.0' },
  ],

  // Java 框架
  spring: [
    { runtime: 'java', runtimeVersion: '17', minVersion: '5.3.0', warning: 'Java 17 LTS recommended' },
    { runtime: 'java', runtimeVersion: '11', minVersion: '5.3.0' },
    { runtime: 'java', runtimeVersion: '8', minVersion: '4.3.0', warning: 'Java 8 is deprecated' },
  ],
};

/**
 * 检查版本兼容性
 */
export function checkCompatibility(
  packageName: string,
  targetVersion: string,
  runtime: string,
  runtimeVersion: string
): CompatibilityInfo {
  const warnings: string[] = [];
  const requirements: string[] = [];

  // 查找兼容性规则
  const rules = compatibilityRules[packageName.toLowerCase()];

  if (rules) {
    // 查找匹配的运行时版本规则
    const matchedRule = rules.find((rule) => {
      if (rule.runtime !== runtime.toLowerCase()) return false;

      // 匹配主版本号
      const runtimeMajor = runtimeVersion.split('.')[0];
      const ruleVersion = rule.runtimeVersion.split('.')[0];
      return runtimeMajor === ruleVersion;
    });

    if (matchedRule) {
      // 检查版本是否满足要求
      const isCompatible = satisfiesVersion(targetVersion, `>=${matchedRule.minVersion}`);

      if (!isCompatible) {
        warnings.push(`Package version ${targetVersion} may not be compatible with ${runtime} ${runtimeVersion}`);
        warnings.push(`Minimum recommended version: ${matchedRule.minVersion}`);
      }

      if (matchedRule.warning) {
        warnings.push(matchedRule.warning);
      }

      if (matchedRule.notes) {
        requirements.push(matchedRule.notes);
      }

      return {
        packageName,
        targetVersion,
        runtime,
        runtimeVersion,
        isCompatible,
        warnings,
        requirements,
      };
    }
  }

  // 通用兼容性检查
  const parsedTarget = parseVersion(targetVersion);
  const parsedRuntime = parseVersion(runtimeVersion);

  let isCompatible = true;

  // Node.js 兼容性检查
  if (runtime === 'node' && parsedRuntime) {
    // 检查是否使用了过时的 Node.js 版本
    if (parsedRuntime.major < 14) {
      warnings.push(`Node.js ${runtimeVersion} is outdated. Consider upgrading to Node.js 18 LTS or later.`);
      isCompatible = false;
    }

    // 检查包是否支持当前 Node.js 版本
    if (parsedTarget) {
      if (parsedTarget.major >= 18 && parsedRuntime.major < 18) {
        warnings.push(`Package v${targetVersion} may require Node.js 18+`);
        isCompatible = false;
      }
    }
  }

  // Python 兼容性检查
  if (runtime === 'python' && parsedRuntime) {
    if (parsedRuntime.major === 2) {
      warnings.push('Python 2 is deprecated. Consider using Python 3.');
      isCompatible = false;
    }

    if (parsedRuntime.major === 3 && parsedRuntime.minor < 8) {
      warnings.push(`Python ${runtimeVersion} may not be fully supported by modern packages`);
      isCompatible = false;
    }
  }

  // Java 兼容性检查
  if (runtime === 'java' && parsedRuntime) {
    if (parsedRuntime.major < 11) {
      warnings.push(`Java ${runtimeVersion} is outdated. Consider upgrading to Java 17 LTS.`);
      isCompatible = false;
    }
  }

  return {
    packageName,
    targetVersion,
    runtime,
    runtimeVersion,
    isCompatible,
    warnings,
    requirements,
  };
}

/**
 * 批量检查兼容性
 */
export function checkBatchCompatibility(
  packages: Array<{ name: string; version: string }>,
  runtime: string,
  runtimeVersion: string
): CompatibilityInfo[] {
  return packages.map(({ name, version }) =>
    checkCompatibility(name, version, runtime, runtimeVersion)
  );
}

/**
 * 获取兼容性报告
 */
export function generateCompatibilityReport(
  compatibilities: CompatibilityInfo[]
): {
  summary: string;
  incompatible: CompatibilityInfo[];
  warnings: CompatibilityInfo[];
  compatible: CompatibilityInfo[];
} {
  const incompatible = compatibilities.filter((c) => !c.isCompatible);
  const warnings = compatibilities.filter(
    (c) => c.isCompatible && c.warnings.length > 0
  );
  const compatible = compatibilities.filter(
    (c) => c.isCompatible && c.warnings.length === 0
  );

  let summary = '';
  if (incompatible.length > 0) {
    summary += `${incompatible.length} incompatible package(s). `;
  }
  if (warnings.length > 0) {
    summary += `${warnings.length} package(s) with warnings. `;
  }
  if (compatible.length > 0) {
    summary += `${compatible.length} package(s) fully compatible.`;
  }

  return {
    summary: summary.trim(),
    incompatible,
    warnings,
    compatible,
  };
}
