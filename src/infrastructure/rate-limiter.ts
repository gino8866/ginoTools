/**
 * 限流器实现
 * 支持滑动窗口限流算法
 */

interface RateLimitConfig {
  maxRequests: number;       // 窗口内最大请求数
  windowMs: number;         // 时间窗口（毫秒）
}

interface RequestRecord {
  timestamp: number;
  count: number;
}

export class RateLimiter {
  private requests = new Map<string, RequestRecord[]>();
  private config: RateLimitConfig;

  constructor(config: Partial<RateLimitConfig> = {}) {
    this.config = {
      maxRequests: config.maxRequests ?? 60,
      windowMs: config.windowMs ?? 60000,
    };
  }

  /**
   * 检查是否可以执行请求
   */
  canExecute(key: string): boolean {
    this.cleanup(key);
    const records = this.requests.get(key) ?? [];
    return records.length < this.config.maxRequests;
  }

  /**
   * 记录请求
   */
  recordRequest(key: string): void {
    const now = Date.now();
    const records = this.requests.get(key) ?? [];
    records.push({ timestamp: now, count: 1 });
    this.requests.set(key, records);
  }

  /**
   * 尝试执行请求，如果被限流则等待
   */
  async execute<T>(key: string, fn: () => Promise<T>): Promise<T> {
    // 等待直到可以执行
    while (!this.canExecute(key)) {
      const waitTime = this.getWaitTime(key);
      if (waitTime > 0) {
        await new Promise((resolve) => setTimeout(resolve, waitTime));
      }
    }

    this.recordRequest(key);
    return fn();
  }

  /**
   * 获取需要等待的时间（毫秒）
   */
  getWaitTime(key: string): number {
    this.cleanup(key);
    const records = this.requests.get(key) ?? [];

    if (records.length < this.config.maxRequests) {
      return 0;
    }

    // 计算最旧请求的过期时间
    const oldestTimestamp = records[0].timestamp;
    const windowEnd = oldestTimestamp + this.config.windowMs;
    return Math.max(0, windowEnd - Date.now());
  }

  /**
   * 获取剩余请求次数
   */
  getRemainingRequests(key: string): number {
    this.cleanup(key);
    const records = this.requests.get(key) ?? [];
    return Math.max(0, this.config.maxRequests - records.length);
  }

  /**
   * 清理过期记录
   */
  private cleanup(key: string): void {
    const now = Date.now();
    const records = this.requests.get(key) ?? [];
    const validRecords = records.filter((r) => now - r.timestamp < this.config.windowMs);
    this.requests.set(key, validRecords);
  }

  /**
   * 重置限流器状态
   */
  reset(key?: string): void {
    if (key) {
      this.requests.delete(key);
    } else {
      this.requests.clear();
    }
  }

  /**
   * 获取统计信息
   */
  getStats(key: string): {
    remaining: number;
    limit: number;
    resetIn: number;
  } {
    this.cleanup(key);
    const records = this.requests.get(key) ?? [];
    const waitTime = this.getWaitTime(key);

    return {
      remaining: Math.max(0, this.config.maxRequests - records.length),
      limit: this.config.maxRequests,
      resetIn: waitTime,
    };
  }
}

// 创建各注册中心的限流器
export const rateLimiters = {
  npm: new RateLimiter({ maxRequests: 60, windowMs: 60000 }),      // npm: 60 req/min
  pypi: new RateLimiter({ maxRequests: 120, windowMs: 60000 }),    // PyPI: 120 req/min
  maven: new RateLimiter({ maxRequests: 100, windowMs: 60000 }),    // Maven: 100 req/min
  crates: new RateLimiter({ maxRequests: 30, windowMs: 60000 }),   // crates.io: 30 req/min
  packagist: new RateLimiter({ maxRequests: 60, windowMs: 60000 }), // Packagist: 60 req/min
  github: new RateLimiter({ maxRequests: 60, windowMs: 60000 }),   // GitHub: 60 req/min (unauthenticated)
};

// 获取限流器
export function getRateLimiter(registry: string): RateLimiter {
  return rateLimiters[registry as keyof typeof rateLimiters] ?? new RateLimiter();
}
