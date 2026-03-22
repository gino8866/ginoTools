/**
 * 运行时模块索引
 */

// 只从 system-info.js 导出，避免 SystemInfo 重复定义
export { detectSystemInfo, getSystemSummary, checkSystemRequirements } from './system-info.js';
export type { SystemInfo } from './system-info.js';

// 从 detector.js 导出运行时检测相关
export * from './detector.js';
