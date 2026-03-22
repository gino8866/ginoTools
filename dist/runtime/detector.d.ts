/**
 * 运行时环境检测模块
 * 检测本地安装的各种运行时版本
 */
export interface RuntimeInfo {
    name: string;
    version: string;
    path?: string;
    latestVersion?: string;
    isOutdated?: boolean;
}
export interface SystemInfo {
    os: string;
    osVersion: string;
    arch: string;
    cpuCores: number;
    cpuModel?: string;
    totalMemory: number;
    freeMemory: number;
    totalDisk: number;
    freeDisk: number;
    hostname: string;
    platform: string;
    nodeVersion: string;
    pythonVersion?: string;
}
/**
 * 检测 Node.js 版本
 */
export declare function detectNode(): Promise<RuntimeInfo | null>;
/**
 * 检测 Python 版本
 */
export declare function detectPython(): Promise<RuntimeInfo | null>;
/**
 * 检测 Java 版本
 */
export declare function detectJava(): Promise<RuntimeInfo | null>;
/**
 * 检测 Rust 版本
 */
export declare function detectRust(): Promise<RuntimeInfo | null>;
/**
 * 检测 PHP 版本
 */
export declare function detectPHP(): Promise<RuntimeInfo | null>;
/**
 * 检测 Go 版本
 */
export declare function detectGo(): Promise<RuntimeInfo | null>;
/**
 * 检测 .NET 版本
 */
export declare function detectDotnet(): Promise<RuntimeInfo | null>;
/**
 * 并行检测所有运行时
 */
export declare function detectAllRuntimes(): Promise<RuntimeInfo[]>;
/**
 * 检测指定运行时
 */
export declare function detectRuntimes(names: string[]): Promise<(RuntimeInfo | null)[]>;
/**
 * 检测单个运行时
 */
export declare function detectRuntime(name: string): Promise<RuntimeInfo | null>;
//# sourceMappingURL=detector.d.ts.map