/**
 * 输入验证器单元测试
 */

import { describe, it, expect } from 'vitest';
import {
  validateCheckVersion,
  validateBatchCheck,
  validateCompatibilityCheck,
  validateRuntimeDetection,
} from '../../src/security/validator.js';

describe('validateCheckVersion', () => {
  it('should validate correct input', () => {
    const result = validateCheckVersion({
      package_name: 'express',
      registry: 'npm',
    });
    expect(result.success).toBe(true);
  });

  it('should reject empty package name', () => {
    const result = validateCheckVersion({
      package_name: '',
      registry: 'npm',
    });
    expect(result.success).toBe(false);
  });

  it('should reject invalid registry', () => {
    const result = validateCheckVersion({
      package_name: 'express',
      registry: 'invalid',
    });
    expect(result.success).toBe(false);
  });

  it('should accept scoped npm packages', () => {
    const result = validateCheckVersion({
      package_name: '@types/node',
      registry: 'npm',
    });
    expect(result.success).toBe(true);
  });
});

describe('validateBatchCheck', () => {
  it('should validate batch with multiple packages', () => {
    const result = validateBatchCheck({
      packages: [
        { name: 'express', registry: 'npm' },
        { name: 'react', registry: 'npm' },
      ],
    });
    expect(result.success).toBe(true);
  });

  it('should reject empty package list', () => {
    const result = validateBatchCheck({
      packages: [],
    });
    expect(result.success).toBe(false);
  });

  it('should reject too many packages', () => {
    const packages = Array(51)
      .fill(null)
      .map((_, i) => ({ name: `pkg${i}`, registry: 'npm' as const }));
    const result = validateBatchCheck({ packages });
    expect(result.success).toBe(false);
  });
});

describe('validateCompatibilityCheck', () => {
  it('should validate with all parameters', () => {
    const result = validateCompatibilityCheck({
      package_name: 'express',
      registry: 'npm',
      target_version: '4.18.0',
      runtime: 'node',
      runtime_version: '18.0.0',
    });
    expect(result.success).toBe(true);
  });

  it('should validate without optional parameters', () => {
    const result = validateCompatibilityCheck({
      package_name: 'express',
      registry: 'npm',
    });
    expect(result.success).toBe(true);
  });
});

describe('validateRuntimeDetection', () => {
  it('should validate with specific runtimes', () => {
    const result = validateRuntimeDetection({
      runtimes: ['node', 'python'],
    });
    expect(result.success).toBe(true);
  });

  it('should validate empty input', () => {
    const result = validateRuntimeDetection({});
    expect(result.success).toBe(true);
  });

  it('should reject invalid runtime', () => {
    const result = validateRuntimeDetection({
      runtimes: ['invalid'],
    });
    expect(result.success).toBe(false);
  });
});
