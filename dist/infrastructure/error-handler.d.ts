/**
 * 统一错误处理
 * 定义所有错误类型和错误码
 */
export declare enum ErrorCode {
    NOT_FOUND = "NOT_FOUND",
    RATE_LIMIT = "RATE_LIMIT",
    NETWORK_ERROR = "NETWORK_ERROR",
    TIMEOUT = "TIMEOUT",
    INVALID_INPUT = "INVALID_INPUT",
    PARSE_ERROR = "PARSE_ERROR",
    REGISTRY_ERROR = "REGISTRY_ERROR",
    VALIDATION_ERROR = "VALIDATION_ERROR",
    SERVER_ERROR = "SERVER_ERROR",
    UNKNOWN = "UNKNOWN"
}
export interface RegistryErrorOptions {
    code?: ErrorCode;
    registry?: string;
    packageName?: string;
    statusCode?: number;
    retryAfter?: number;
    details?: Record<string, unknown>;
}
/**
 * 统一错误基类
 */
export declare class RegistryError extends Error {
    readonly code: ErrorCode;
    readonly registry: string | undefined;
    readonly packageName: string | undefined;
    readonly statusCode: number | undefined;
    readonly retryAfter: number | undefined;
    readonly details: Record<string, unknown>;
    readonly timestamp: Date;
    constructor(message: string, code?: ErrorCode, registry?: string, packageName?: string, options?: Omit<RegistryErrorOptions, 'code' | 'registry' | 'packageName'>);
    isRetryable(): boolean;
    toJSON(): Record<string, unknown>;
    getFriendlyMessage(): string;
}
/**
 * 包未找到错误
 */
export declare class PackageNotFoundError extends RegistryError {
    constructor(registry: string, packageName: string);
}
/**
 * 网络错误
 */
export declare class NetworkError extends RegistryError {
    constructor(message: string, registry: string, packageName?: string, statusCode?: number);
}
/**
 * 限流错误
 */
export declare class RateLimitError extends RegistryError {
    constructor(registry: string, retryAfter?: number);
}
/**
 * 超时错误
 */
export declare class TimeoutError extends RegistryError {
    constructor(registry: string, packageName?: string);
}
/**
 * 验证错误
 */
export declare class ValidationError extends RegistryError {
    constructor(message: string, details?: Record<string, unknown>);
}
/**
 * 判断错误是否应该重试
 */
export declare function shouldRetry(error: RegistryError): boolean;
/**
 * 处理任意错误，转换为 RegistryError
 */
export declare function handleError(error: unknown, context?: Partial<RegistryErrorOptions>): RegistryError;
/**
 * 创建特定类型的错误
 */
export declare function createNotFoundError(registry: string, packageName: string): RegistryError;
export declare function createRateLimitError(registry: string, retryAfter?: number): RegistryError;
export declare function createValidationError(message: string, details?: Record<string, unknown>): RegistryError;
//# sourceMappingURL=error-handler.d.ts.map