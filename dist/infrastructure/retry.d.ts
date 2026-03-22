/**
 * 重试机制实现
 * 支持指数退避策略和可配置的重试次数
 */
import { RegistryError } from './error-handler.js';
export interface RetryOptions {
    maxRetries: number;
    initialDelay: number;
    maxDelay: number;
    backoffMultiplier: number;
    retryCondition?: (error: RegistryError) => boolean;
}
export declare const defaultRetryOptions: RetryOptions;
/**
 * 睡眠函数
 */
export declare function sleep(ms: number): Promise<void>;
/**
 * 执行带重试的操作
 */
export declare function withRetry<T>(operation: () => Promise<T>, options?: Partial<RetryOptions>): Promise<T>;
/**
 * 创建带重试的 fetch 函数
 */
export declare function fetchWithRetry(url: string, options?: RequestInit & {
    retries?: number;
    retryDelay?: number;
    timeout?: number;
}): Promise<Response>;
//# sourceMappingURL=retry.d.ts.map