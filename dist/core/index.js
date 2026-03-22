/**
 * 核心模块导出
 */
export { parseVersion, compareVersions, satisfiesVersion as satisfies, sortVersions, getVersionType, isStableVersion, extractMajor, getNextMajorVersion, getNextMinorVersion, getNextPatchVersion, } from './version-parser.js';
export { checkCompatibility, checkBatchCompatibility, generateCompatibilityReport, } from './compatibility-matrix.js';
//# sourceMappingURL=index.js.map