/**
 * 版本解析和比较模块
 * 提供语义化版本解析和比较功能
 */
/**
 * 解析语义化版本字符串
 */
export function parseVersion(version) {
    // 移除前导 v
    const normalized = version.startsWith('v') ? version.slice(1) : version;
    // 匹配语义化版本: major.minor.patch[-prerelease][+build]
    const match = normalized.match(/^(\d+)\.(\d+)\.(\d+)(?:-([a-zA-Z0-9.-]+))?(?:\+([a-zA-Z0-9.-]+))?$/);
    if (!match) {
        // 尝试简单版本号
        const simpleMatch = normalized.match(/^(\d+)\.(\d+)\.(\d+)$/);
        if (simpleMatch) {
            return {
                major: parseInt(simpleMatch[1], 10),
                minor: parseInt(simpleMatch[2], 10),
                patch: parseInt(simpleMatch[3], 10),
                original: version,
            };
        }
        return null;
    }
    return {
        major: parseInt(match[1], 10),
        minor: parseInt(match[2], 10),
        patch: parseInt(match[3], 10),
        prerelease: match[4],
        build: match[5],
        original: version,
    };
}
/**
 * 比较两个版本
 * 返回: 1 (v1 > v2), -1 (v1 < v2), 0 (v1 === v2)
 */
export function compareVersions(v1, v2) {
    const parsed1 = parseVersion(v1);
    const parsed2 = parseVersion(v2);
    if (!parsed1 || !parsed2) {
        // 无法解析时，使用字符串比较
        return v1.localeCompare(v2);
    }
    // 比较主版本
    if (parsed1.major !== parsed2.major) {
        return parsed1.major - parsed2.major;
    }
    // 比较次版本
    if (parsed1.minor !== parsed2.minor) {
        return parsed1.minor - parsed2.minor;
    }
    // 比较补丁版本
    if (parsed1.patch !== parsed2.patch) {
        return parsed1.patch - parsed2.patch;
    }
    // 比较预发布版本
    // 例如: 1.0.0-alpha < 1.0.0
    if (parsed1.prerelease && !parsed2.prerelease) {
        return -1;
    }
    if (!parsed1.prerelease && parsed2.prerelease) {
        return 1;
    }
    if (parsed1.prerelease && parsed2.prerelease) {
        return parsed1.prerelease.localeCompare(parsed2.prerelease);
    }
    return 0;
}
/**
 * 检查版本是否满足范围要求
 * 支持: ^1.0.0, ~1.0.0, >=1.0.0, 1.0.x, *
 */
export function satisfiesVersion(version, range) {
    const normalizedRange = range.trim();
    // 完全匹配
    if (normalizedRange === version) {
        return true;
    }
    // 任意版本
    if (normalizedRange === '*') {
        return true;
    }
    // caret (^): 兼容主版本号内的更新
    if (normalizedRange.startsWith('^')) {
        const minVersion = normalizedRange.slice(1);
        const parsedMin = parseVersion(minVersion);
        if (!parsedMin)
            return false;
        const parsedVersion = parseVersion(version);
        if (!parsedVersion)
            return false;
        return (parsedVersion.major === parsedMin.major &&
            (parsedVersion.minor > parsedMin.minor ||
                (parsedVersion.minor === parsedMin.minor && parsedVersion.patch >= parsedMin.patch)));
    }
    // tilde (~): 兼容次版本号内的更新
    if (normalizedRange.startsWith('~')) {
        const minVersion = normalizedRange.slice(1);
        const parsedMin = parseVersion(minVersion);
        if (!parsedMin)
            return false;
        const parsedVersion = parseVersion(version);
        if (!parsedVersion)
            return false;
        return (parsedVersion.major === parsedMin.major &&
            parsedVersion.minor === parsedMin.minor &&
            parsedVersion.patch >= parsedMin.patch);
    }
    // 大于等于
    if (normalizedRange.startsWith('>=')) {
        const minVersion = normalizedRange.slice(2);
        return compareVersions(version, minVersion) >= 0;
    }
    // 大于
    if (normalizedRange.startsWith('>')) {
        const minVersion = normalizedRange.slice(1);
        return compareVersions(version, minVersion) > 0;
    }
    // 小于等于
    if (normalizedRange.startsWith('<=')) {
        const maxVersion = normalizedRange.slice(2);
        return compareVersions(version, maxVersion) <= 0;
    }
    // 小于
    if (normalizedRange.startsWith('<')) {
        const maxVersion = normalizedRange.slice(1);
        return compareVersions(version, maxVersion) < 0;
    }
    // 范围匹配 (x)
    if (normalizedRange.includes('x')) {
        const parts = normalizedRange.split('.');
        const versionParts = version.split('.');
        for (let i = 0; i < parts.length; i++) {
            if (parts[i] === 'x')
                continue;
            if (parts[i] !== versionParts[i])
                return false;
        }
        return true;
    }
    // 默认：使用语义化版本比较
    return compareVersions(version, normalizedRange) === 0;
}
/**
 * 排序版本列表（从新到旧）
 */
export function sortVersions(versions) {
    return [...versions].sort((a, b) => compareVersions(a, b)).reverse();
}
/**
 * 获取版本类型
 */
export function getVersionType(version) {
    const match = version.match(/^v?(\d+)\.(\d+)\.(\d+)/);
    if (!match)
        return 'unknown';
    if (version.includes('-'))
        return 'prerelease';
    return 'patch';
}
/**
 * 检查是否为稳定版本
 */
export function isStableVersion(version) {
    // 稳定版本不应包含预发布标识
    return !version.includes('-') && !version.includes('alpha') && !version.includes('beta') && !version.includes('rc');
}
/**
 * 提取版本前缀
 */
export function extractMajor(version) {
    const parsed = parseVersion(version);
    return parsed?.major ?? 0;
}
/**
 * 获取下一个主要版本
 */
export function getNextMajorVersion(version) {
    const parsed = parseVersion(version);
    if (!parsed)
        return version;
    return `${parsed.major + 1}.0.0`;
}
/**
 * 获取下一个次要版本
 */
export function getNextMinorVersion(version) {
    const parsed = parseVersion(version);
    if (!parsed)
        return version;
    return `${parsed.major}.${parsed.minor + 1}.0`;
}
/**
 * 获取下一个补丁版本
 */
export function getNextPatchVersion(version) {
    const parsed = parseVersion(version);
    if (!parsed)
        return version;
    return `${parsed.major}.${parsed.minor}.${parsed.patch + 1}`;
}
//# sourceMappingURL=version-parser.js.map