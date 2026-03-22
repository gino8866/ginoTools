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
export async function detectNode(): Promise<RuntimeInfo | null> {
  try {
    const { execSync } = await import('child_process');
    const version = execSync('node --version', { encoding: 'utf-8' }).trim();
    return {
      name: 'node',
      version: version.replace('v', ''),
      path: execSync('which node', { encoding: 'utf-8' }).trim() || undefined,
    };
  } catch {
    return null;
  }
}

/**
 * 检测 Python 版本
 */
export async function detectPython(): Promise<RuntimeInfo | null> {
  try {
    const { execSync } = await import('child_process');
    const versionOutput = execSync('python --version 2>&1', { encoding: 'utf-8' }).trim();
    const version = versionOutput.replace('Python ', '');
    return {
      name: 'python',
      version,
      path: execSync('which python', { encoding: 'utf-8' }).trim() || undefined,
    };
  } catch {
    return null;
  }
}

/**
 * 检测 Java 版本
 */
export async function detectJava(): Promise<RuntimeInfo | null> {
  try {
    const { execSync } = await import('child_process');
    const versionOutput = execSync('java -version 2>&1', { encoding: 'utf-8', timeout: 5000 });
    const match = versionOutput.match(/version "(.*?)"/);
    if (match) {
      return {
        name: 'java',
        version: match[1],
        path: execSync('which java', { encoding: 'utf-8' }).trim() || undefined,
      };
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * 检测 Rust 版本
 */
export async function detectRust(): Promise<RuntimeInfo | null> {
  try {
    const { execSync } = await import('child_process');
    const version = execSync('rustc --version', { encoding: 'utf-8' }).trim();
    const versionMatch = version.match(/rustc (.*?) /);
    return {
      name: 'rust',
      version: versionMatch ? versionMatch[1] : version.replace('rustc ', ''),
      path: execSync('which rustc', { encoding: 'utf-8' }).trim() || undefined,
    };
  } catch {
    return null;
  }
}

/**
 * 检测 PHP 版本
 */
export async function detectPHP(): Promise<RuntimeInfo | null> {
  try {
    const { execSync } = await import('child_process');
    const versionOutput = execSync('php --version', { encoding: 'utf-8' }).trim();
    const match = versionOutput.match(/PHP (.*?) /);
    if (match) {
      return {
        name: 'php',
        version: match[1],
        path: execSync('which php', { encoding: 'utf-8' }).trim() || undefined,
      };
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * 检测 Go 版本
 */
export async function detectGo(): Promise<RuntimeInfo | null> {
  try {
    const { execSync } = await import('child_process');
    const version = execSync('go version', { encoding: 'utf-8' }).trim();
    const match = version.match(/go(.*?) /);
    return {
      name: 'go',
      version: match ? match[1] : version.replace('go', '').trim(),
      path: execSync('which go', { encoding: 'utf-8' }).trim() || undefined,
    };
  } catch {
    return null;
  }
}

/**
 * 检测 .NET 版本
 */
export async function detectDotnet(): Promise<RuntimeInfo | null> {
  try {
    const { execSync } = await import('child_process');
    const version = execSync('dotnet --version', { encoding: 'utf-8' }).trim();
    return {
      name: 'dotnet',
      version,
      path: execSync('which dotnet', { encoding: 'utf-8' }).trim() || undefined,
    };
  } catch {
    return null;
  }
}

/**
 * 并行检测所有运行时
 */
export async function detectAllRuntimes(): Promise<RuntimeInfo[]> {
  const results = await Promise.allSettled([
    detectNode(),
    detectPython(),
    detectJava(),
    detectRust(),
    detectPHP(),
    detectGo(),
    detectDotnet(),
  ]);

  return results
    .filter((result): result is PromiseFulfilledResult<RuntimeInfo> =>
      result.status === 'fulfilled' && result.value !== null
    )
    .map((result) => result.value);
}

/**
 * 检测指定运行时
 */
export async function detectRuntimes(
  names: string[]
): Promise<(RuntimeInfo | null)[]> {
  const detectionMap: Record<string, () => Promise<RuntimeInfo | null>> = {
    node: detectNode,
    python: detectPython,
    java: detectJava,
    rust: detectRust,
    php: detectPHP,
    go: detectGo,
    dotnet: detectDotnet,
  };

  const promises = names.map((name) => {
    const detector = detectionMap[name.toLowerCase()];
    return detector ? detector() : Promise.resolve(null);
  });

  return Promise.all(promises);
}

/**
 * 检测单个运行时
 */
export async function detectRuntime(name: string): Promise<RuntimeInfo | null> {
  const detectors: Record<string, () => Promise<RuntimeInfo | null>> = {
    node: detectNode,
    python: detectPython,
    java: detectJava,
    rust: detectRust,
    php: detectPHP,
    go: detectGo,
    dotnet: detectDotnet,
  };

  const detector = detectors[name.toLowerCase()];
  if (!detector) {
    throw new Error(`Unsupported runtime: ${name}`);
  }

  return detector();
}
