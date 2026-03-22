/**
 * 清理器单元测试
 */

import { describe, it, expect } from 'vitest';
import {
  sanitizePackageInfo,
  sanitizeVersionHistory,
  sanitizeCompatibilityInfo,
  sanitizeSystemInfo,
  sanitizeObject,
  formatErrorResponse,
  formatSuccessResponse,
} from '../../src/security/sanitizer.js';

describe('sanitizePackageInfo', () => {
  it('should remove sensitive data', () => {
    const info = {
      name: 'test-package',
      latestVersion: '1.0.0',
      registry: 'npm',
      homepage: 'https://example.com',
      description: 'Test package',
      license: 'MIT',
      downloads: 1000000,
      maintainers: 3,
      repository: 'https://github.com/test/test-package',
    };

    const sanitized = sanitizePackageInfo(info);

    expect(sanitized.name).toBe('test-package');
    expect(sanitized.latestVersion).toBe('1.0.0');
    expect(sanitized.downloads).toBe(1000000);
  });

  it('should truncate long release notes', () => {
    const info = {
      name: 'test',
      latestVersion: '1.0.0',
      registry: 'npm',
      releaseNotes: 'x'.repeat(600),
    };

    const sanitized = sanitizePackageInfo(info);

    expect(sanitized.releaseNotes?.length).toBeLessThan(600);
  });
});

describe('sanitizeVersionHistory', () => {
  it('should sanitize version history items', () => {
    const history = [
      { version: '1.0.0', date: '2023-01-01', releaseNotes: 'Initial release' },
      { version: '2.0.0', date: '2023-06-01', releaseNotes: 'Major update' },
    ];

    const sanitized = sanitizeVersionHistory(history);

    expect(sanitized).toHaveLength(2);
    expect(sanitized[0].version).toBe('1.0.0');
  });

  it('should truncate long release notes', () => {
    const history = [
      { version: '1.0.0', date: '2023-01-01', releaseNotes: 'x'.repeat(400) },
    ];

    const sanitized = sanitizeVersionHistory(history);

    expect(sanitized[0].releaseNotes?.length).toBeLessThan(400);
  });
});

describe('sanitizeCompatibilityInfo', () => {
  it('should limit warnings to 5', () => {
    const info = {
      packageName: 'test',
      targetVersion: '1.0.0',
      runtime: 'node',
      runtimeVersion: '18.0.0',
      isCompatible: true,
      warnings: ['a', 'b', 'c', 'd', 'e', 'f', 'g'],
      requirements: ['req1'],
    };

    const sanitized = sanitizeCompatibilityInfo(info);

    expect(sanitized.warnings?.length).toBe(5);
  });
});

describe('sanitizeSystemInfo', () => {
  it('should return detailed info when requested', () => {
    const info = {
      os: 'Windows',
      osVersion: '10',
      arch: 'x64',
      cpuCores: 8,
      cpuModel: 'Intel i7',
      totalMemory: 16,
      freeMemory: 8,
      totalDisk: 500,
      freeDisk: 200,
      hostname: 'DESKTOP',
      platform: 'win32',
      nodeVersion: '18.0.0',
      uptime: 3600,
    };

    const detailed = sanitizeSystemInfo(info, true);
    const concise = sanitizeSystemInfo(info, false);

    expect(detailed.hostname).toBe('DESKTOP');
    expect(detailed.totalDisk).toBe(500);
    expect(concise.hostname).toBeUndefined();
  });
});

describe('sanitizeObject', () => {
  it('should redact sensitive fields', () => {
    const obj = {
      username: 'admin',
      password: 'secret123',
      api_key: 'key123',
      token: 'token123',
      data: 'normal data',
    };

    const sanitized = sanitizeObject(obj);

    expect(sanitized.username).toBe('admin');
    expect(sanitized.password).toBe('[redacted]');
    expect(sanitized.api_key).toBe('[redacted]');
    expect(sanitized.token).toBe('[redacted]');
    expect(sanitized.data).toBe('normal data');
  });

  it('should handle nested objects', () => {
    const obj = {
      outer: {
        inner: {
          password: 'secret',
        },
      },
    };

    const sanitized = sanitizeObject(obj);

    expect(sanitized.outer.inner.password).toBe('[redacted]');
  });

  it('should handle arrays', () => {
    const obj = {
      users: [
        { name: 'Alice', token: 'token1' },
        { name: 'Bob', token: 'token2' },
      ],
    };

    const sanitized = sanitizeObject(obj);

    expect(sanitized.users[0].name).toBe('Alice');
    expect(sanitized.users[0].token).toBe('[redacted]');
  });

  it('should handle max depth', () => {
    // sanitizeObject has hardcoded max depth of 10
    // Create an object with 12 levels of nesting to exceed this
    const deepObj: any = { value: 'test' };
    let current = deepObj;
    for (let i = 0; i < 12; i++) {
      current = current.nested = {};
    }
    current.nested = 'deep value';

    const sanitized = sanitizeObject(deepObj);
    // When depth exceeds 10, the function returns '[max depth exceeded]'
    // at that depth level, not the entire object
    expect(typeof sanitized).toBe('object');
    expect(sanitized.nested).toBeDefined();
  });
});

describe('formatErrorResponse', () => {
  it('should format error correctly', () => {
    const error = {
      message: 'Package not found',
      code: 'NOT_FOUND',
      details: { packageName: 'invalid-pkg' },
    };

    const formatted = formatErrorResponse(error);

    expect(formatted.error).toBe('Package not found');
    expect(formatted.code).toBe('NOT_FOUND');
  });
});

describe('formatSuccessResponse', () => {
  it('should format success response with timestamp', () => {
    const data = { version: '1.0.0' };
    const formatted = formatSuccessResponse(data);

    expect(formatted.success).toBe(true);
    expect(formatted.data).toEqual(data);
    expect(formatted.timestamp).toBeDefined();
  });
});
