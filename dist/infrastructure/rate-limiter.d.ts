/**
 * 限流器实现
 * 支持滑动窗口限流算法
 */
interface RateLimitConfig {
    maxRequests: number;
    windowMs: number;
}
export declare class RateLimiter {
    private requests;
    private config;
    constructor(config?: Partial<RateLimitConfig>);
    /**
     * 检查是否可以执行请求
     */
    canExecute(key: string): boolean;
    /**
     * 记录请求
     */
    recordRequest(key: string): void;
    /**
     * 尝试执行请求，如果被限流则等待
     */
    execute<T>(key: string, fn: () => Promise<T>): Promise<T>;
    /**
     * 获取需要等待的时间（毫秒）
     */
    getWaitTime(key: string): number;
    /**
     * 获取剩余请求次数
     */
    getRemainingRequests(key: string): number;
    /**
     * 清理过期记录
     */
    private cleanup;
    /**
     * 重置限流器状态
     */
    reset(key?: string): void;
    /**
     * 获取统计信息
     */
    getStats(key: string): {
        remaining: number;
        limit: number;
        resetIn: number;
    };
}
export declare const rateLimiters: {
    npm: RateLimiter;
    pypi: RateLimiter;
    maven: RateLimiter;
    crates: RateLimiter;
    packagist: RateLimiter;
    github: RateLimiter;
};
export declare function getRateLimiter(registry: string): RateLimiter;
export {};
//# sourceMappingURL=rate-limiter.d.ts.map