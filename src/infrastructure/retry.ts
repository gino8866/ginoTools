/**
 * 重试机制实现
 * 支持指数退避策略和可配置的重试次数
 */

import { shouldRetry, handleError, RegistryError, ErrorCode } from './error-handler.js';

export interface RetryOptions {
  maxRetries: number;           // 最大重试次数
  initialDelay: number;         // 初始延迟（毫秒）
  maxDelay: number;             // 最大延迟（毫秒）
  backoffMultiplier: number;    // 退避乘数
  retryCondition?: (error: RegistryError) => boolean; // 自定义重试条件
}

export const defaultRetryOptions: RetryOptions = {
  maxRetries: 3,
  initialDelay: 1000,
  maxDelay: 10000,
  backoffMultiplier: 2,
};

/**
 * 睡眠函数
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * 执行带重试的操作
 */
export async function withRetry<T>(
  operation: () => Promise<T>,
  options: Partial<RetryOptions> = {}
): Promise<T> {
  const opts: RetryOptions = { ...defaultRetryOptions, ...options };
  let lastError: RegistryError | undefined;
  let delay = opts.initialDelay;

  for (let attempt = 0; attempt <= opts.maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      const registryError = handleError(error);

      // 检查是否应该重试
      const shouldRetryThis =
        attempt < opts.maxRetries &&
        (opts.retryCondition?.(registryError) ?? shouldRetry(registryError));

      if (!shouldRetryThis) {
        throw registryError;
      }

      lastError = registryError;

      // 如果不是最后一次重试，等待一段时间
      if (attempt < opts.maxRetries) {
        await sleep(delay);
        // 应用指数退避
        delay = Math.min(delay * opts.backoffMultiplier, opts.maxDelay);
      }
    }
  }

  throw lastError;
}

/**
 * 创建带重试的 fetch 函数
 */
export async function fetchWithRetry(
  url: string,
  options: RequestInit & {
    retries?: number;
    retryDelay?: number;
    timeout?: number;
  } = {}
): Promise<Response> {
  const { retries = 3, retryDelay = 1000, timeout = 30000, ...fetchOptions } = options;

  return withRetry(
    async () => {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), timeout);

      try {
        const response = await fetch(url, {
          ...fetchOptions,
          signal: controller.signal,
        });

        // 检查响应状态
        if (response.status === 429) {
          const retryAfter = response.headers.get('Retry-After');
          const retryMs = retryAfter ? parseInt(retryAfter, 10) * 1000 : undefined;
          throw new RegistryError(
            `Rate limited by ${url}`,
            ErrorCode.RATE_LIMIT,
            'fetch',
            undefined,
            { retryAfter: retryMs }
          );
        }

        if (response.status >= 500) {
          throw new RegistryError(
            `Server error: ${response.status} ${response.statusText}`,
            ErrorCode.NETWORK_ERROR,
            'fetch'
          );
        }

        return response;
      } finally {
        clearTimeout(timeoutId);
      }
    },
    {
      maxRetries: retries,
      initialDelay: retryDelay,
      backoffMultiplier: 2,
      maxDelay: 30000,
    }
  );
}
