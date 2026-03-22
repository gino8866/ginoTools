/**
 * 系统信息检测模块
 * 获取操作系统、CPU、内存、磁盘等系统信息
 */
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
    uptime: number;
}
/**
 * 获取完整的系统信息
 */
export declare function detectSystemInfo(): Promise<SystemInfo>;
/**
 * 获取简洁的系统信息摘要
 */
export declare function getSystemSummary(): string;
/**
 * 检查系统资源是否满足最低要求
 */
export declare function checkSystemRequirements(minMemoryGB?: number): {
    meetsRequirements: boolean;
    warnings: string[];
};
//# sourceMappingURL=system-info.d.ts.map