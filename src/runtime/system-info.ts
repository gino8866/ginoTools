/**
 * 系统信息检测模块
 * 获取操作系统、CPU、内存、磁盘等系统信息
 */

import os from 'os';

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
 * 获取操作系统信息
 */
function getOSInfo(): { name: string; version: string } {
  const platform = os.platform();

  if (platform === 'win32') {
    return {
      name: 'Windows',
      version: os.release(),
    };
  } else if (platform === 'darwin') {
    return {
      name: 'macOS',
      version: os.release(),
    };
  } else if (platform === 'linux') {
    return {
      name: 'Linux',
      version: os.release(),
    };
  }

  return {
    name: platform,
    version: os.release(),
  };
}

/**
 * 获取 CPU 模型
 */
function getCPUModel(): string | undefined {
  try {
    const cpus = os.cpus();
    if (cpus.length > 0) {
      return cpus[0].model;
    }
    return undefined;
  } catch {
    return undefined;
  }
}

/**
 * 获取磁盘信息（跨平台）
 */
async function getDiskInfo(): Promise<{ total: number; free: number }> {
  // 使用不同平台的方法
  const platform = os.platform();

  try {
    if (platform === 'win32') {
      // Windows: 使用 wmic
      const { execSync } = await import('child_process');
      const output = execSync(
        'wmic LogicalDisk where "DeviceID=\'C:\'" get Size,FreeSpace /value',
        { encoding: 'utf-8' }
      );

      const freeMatch = output.match(/FreeSpace=(\d+)/);
      const sizeMatch = output.match(/Size=(\d+)/);

      return {
        total: sizeMatch ? parseInt(sizeMatch[1], 10) / (1024 * 1024 * 1024) : 0, // GB
        free: freeMatch ? parseInt(freeMatch[1], 10) / (1024 * 1024 * 1024) : 0, // GB
      };
    } else {
      // Unix/Linux/macOS: 使用 df
      const { execSync } = await import('child_process');
      const output = execSync('df -k /', { encoding: 'utf-8' });
      const lines = output.trim().split('\n');
      const lastLine = lines[lines.length - 1];
      const parts = lastLine.split(/\s+/);

      const total = parseInt(parts[1], 10) * 1024; // KB to bytes
      const free = parseInt(parts[3], 10) * 1024; // KB to bytes

      return {
        total: total / (1024 * 1024 * 1024), // GB
        free: free / (1024 * 1024 * 1024), // GB
      };
    }
  } catch {
    // 如果无法获取磁盘信息，返回估计值
    return {
      total: 0,
      free: 0,
    };
  }
}

/**
 * 获取完整的系统信息
 */
export async function detectSystemInfo(): Promise<SystemInfo> {
  const osInfo = getOSInfo();
  const diskInfo = await getDiskInfo();

  return {
    os: osInfo.name,
    osVersion: osInfo.version,
    arch: os.arch(),
    cpuCores: os.cpus().length,
    cpuModel: getCPUModel(),
    totalMemory: Math.round((os.totalmem() / (1024 * 1024 * 1024)) * 100) / 100, // GB
    freeMemory: Math.round((os.freemem() / (1024 * 1024 * 1024)) * 100) / 100, // GB
    totalDisk: Math.round(diskInfo.total * 100) / 100, // GB
    freeDisk: Math.round(diskInfo.free * 100) / 100, // GB
    hostname: os.hostname(),
    platform: os.platform(),
    nodeVersion: process.version,
    uptime: os.uptime(),
  };
}

/**
 * 获取简洁的系统信息摘要
 */
export function getSystemSummary(): string {
  const osInfo = getOSInfo();
  const memoryGB = Math.round((os.totalmem() / (1024 * 1024 * 1024)) * 10) / 10;

  return `${osInfo.name} ${osInfo.version} | ${os.cpus().length} cores | ${memoryGB} GB RAM`;
}

/**
 * 检查系统资源是否满足最低要求
 */
export function checkSystemRequirements(minMemoryGB: number = 2): {
  meetsRequirements: boolean;
  warnings: string[];
} {
  const warnings: string[] = [];
  const totalMemoryGB = os.totalmem() / (1024 * 1024 * 1024);

  if (totalMemoryGB < minMemoryGB) {
    warnings.push(`Low memory: ${Math.round(totalMemoryGB * 10) / 10} GB available (minimum: ${minMemoryGB} GB)`);
  }

  // 检查 CPU 核心数
  if (os.cpus().length < 2) {
    warnings.push('Low CPU cores: System has less than 2 cores');
  }

  return {
    meetsRequirements: warnings.length === 0,
    warnings,
  };
}
