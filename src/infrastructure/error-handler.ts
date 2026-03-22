/**
 * 统一错误处理
 * 定义所有错误类型和错误码
 */

export enum ErrorCode {
  NOT_FOUND = 'NOT_FOUND',
  RATE_LIMIT = 'RATE_LIMIT',
  NETWORK_ERROR = 'NETWORK_ERROR',
  TIMEOUT = 'TIMEOUT',
  INVALID_INPUT = 'INVALID_INPUT',
  PARSE_ERROR = 'PARSE_ERROR',
  REGISTRY_ERROR = 'REGISTRY_ERROR',
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  SERVER_ERROR = 'SERVER_ERROR',
  UNKNOWN = 'UNKNOWN',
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
export class RegistryError extends Error {
  public readonly code: ErrorCode;
  public readonly registry: string | undefined;
  public readonly packageName: string | undefined;
  public readonly statusCode: number | undefined;
  public readonly retryAfter: number | undefined;
  public readonly details: Record<string, unknown>;
  public readonly timestamp: Date;

  constructor(
    message: string,
    code: ErrorCode = ErrorCode.UNKNOWN,
    registry?: string,
    packageName?: string,
    options: Omit<RegistryErrorOptions, 'code' | 'registry' | 'packageName'> = {}
  ) {
    super(message);
    this.name = 'RegistryError';
    this.code = code;
    this.registry = registry;
    this.packageName = packageName;
    this.statusCode = options.statusCode;
    this.retryAfter = options.retryAfter;
    this.details = options.details || {};
    this.timestamp = new Date();

    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, RegistryError);
    }
  }

  isRetryable(): boolean {
    return shouldRetry(this);
  }

  toJSON(): Record<string, unknown> {
    return {
      name: this.name,
      message: this.message,
      code: this.code,
      registry: this.registry,
      packageName: this.packageName,
      statusCode: this.statusCode,
      retryAfter: this.retryAfter,
      details: this.details,
      timestamp: this.timestamp.toISOString(),
      stack: this.stack,
    };
  }

  getFriendlyMessage(): string {
    switch (this.code) {
      case ErrorCode.NOT_FOUND:
        return `Package '${this.packageName}' not found in ${this.registry}`;
      case ErrorCode.RATE_LIMIT:
        return `Rate limit exceeded for ${this.registry}. Please retry after ${this.retryAfter}ms`;
      case ErrorCode.NETWORK_ERROR:
        return `Network error while accessing ${this.registry}`;
      case ErrorCode.TIMEOUT:
        return `Request to ${this.registry} timed out`;
      case ErrorCode.INVALID_INPUT:
        return `Invalid input: ${this.message}`;
      case ErrorCode.VALIDATION_ERROR:
        return `Validation error: ${this.message}`;
      default:
        return `Error from ${this.registry}: ${this.message}`;
    }
  }
}

/**
 * 包未找到错误
 */
export class PackageNotFoundError extends RegistryError {
  constructor(registry: string, packageName: string) {
    super(
      `Package '${packageName}' not found in ${registry}`,
      ErrorCode.NOT_FOUND,
      registry,
      packageName
    );
    this.name = 'PackageNotFoundError';
  }
}

/**
 * 网络错误
 */
export class NetworkError extends RegistryError {
  constructor(
    message: string,
    registry: string,
    packageName?: string,
    statusCode?: number
  ) {
    super(message, ErrorCode.NETWORK_ERROR, registry, packageName, { statusCode });
    this.name = 'NetworkError';
  }
}

/**
 * 限流错误
 */
export class RateLimitError extends RegistryError {
  constructor(registry: string, retryAfter?: number) {
    super(
      `Rate limit exceeded for ${registry}`,
      ErrorCode.RATE_LIMIT,
      registry,
      undefined,
      { retryAfter }
    );
    this.name = 'RateLimitError';
  }
}

/**
 * 超时错误
 */
export class TimeoutError extends RegistryError {
  constructor(registry: string, packageName?: string) {
    super(
      `Request to ${registry} timed out`,
      ErrorCode.TIMEOUT,
      registry,
      packageName
    );
    this.name = 'TimeoutError';
  }
}

/**
 * 验证错误
 */
export class ValidationError extends RegistryError {
  constructor(message: string, details?: Record<string, unknown>) {
    super(message, ErrorCode.VALIDATION_ERROR, undefined, undefined, { details });
    this.name = 'ValidationError';
  }
}

/**
 * 判断错误是否应该重试
 */
export function shouldRetry(error: RegistryError): boolean {
  switch (error.code) {
    case ErrorCode.RATE_LIMIT:
    case ErrorCode.NETWORK_ERROR:
    case ErrorCode.TIMEOUT:
    case ErrorCode.SERVER_ERROR:
      return true;
    case ErrorCode.NOT_FOUND:
    case ErrorCode.INVALID_INPUT:
    case ErrorCode.VALIDATION_ERROR:
      return false;
    default:
      return error.statusCode !== undefined && error.statusCode >= 500;
  }
}

/**
 * 处理任意错误，转换为 RegistryError
 */
export function handleError(error: unknown, context?: Partial<RegistryErrorOptions>): RegistryError {
  if (error instanceof RegistryError) {
    return error;
  }

  if (error instanceof Error) {
    if (error.name === 'AbortError' || error.message.includes('aborted')) {
      return new RegistryError(
        'Request timeout',
        ErrorCode.TIMEOUT,
        context?.registry,
        context?.packageName,
        context
      );
    }

    if (
      error.message.includes('ECONNREFUSED') ||
      error.message.includes('ENOTFOUND') ||
      error.message.includes('ETIMEDOUT') ||
      error.message.includes('ENETUNREACH') ||
      error.message.includes('EAI_AGAIN')
    ) {
      return new RegistryError(
        `Network error: ${error.message}`,
        ErrorCode.NETWORK_ERROR,
        context?.registry,
        context?.packageName,
        context
      );
    }

    return new RegistryError(
      error.message,
      ErrorCode.UNKNOWN,
      context?.registry,
      context?.packageName,
      context
    );
  }

  return new RegistryError(
    String(error),
    ErrorCode.UNKNOWN,
    context?.registry,
    context?.packageName,
    context
  );
}

/**
 * 创建特定类型的错误
 */
export function createNotFoundError(
  registry: string,
  packageName: string
): RegistryError {
  return new RegistryError(
    `Package '${packageName}' not found in ${registry}`,
    ErrorCode.NOT_FOUND,
    registry,
    packageName
  );
}

export function createRateLimitError(
  registry: string,
  retryAfter?: number
): RegistryError {
  return new RegistryError(
    `Rate limit exceeded for ${registry}`,
    ErrorCode.RATE_LIMIT,
    registry,
    undefined,
    { retryAfter }
  );
}

export function createValidationError(
  message: string,
  details?: Record<string, unknown>
): RegistryError {
  return new RegistryError(
    message,
    ErrorCode.VALIDATION_ERROR,
    undefined,
    undefined,
    { details }
  );
}
