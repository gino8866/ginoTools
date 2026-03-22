/**
 * 版本解析器单元测试
 */

import { describe, it, expect } from 'vitest';
import {
  parseVersion,
  compareVersions,
  satisfiesVersion,
  sortVersions,
  isStableVersion,
  extractMajor,
} from '../../src/core/version-parser.js';

describe('parseVersion', () => {
  it('should parse standard version', () => {
    const result = parseVersion('1.2.3');
    expect(result).toEqual({
      major: 1,
      minor: 2,
      patch: 3,
      prerelease: undefined,
      build: undefined,
      original: '1.2.3',
    });
  });

  it('should parse version with v prefix', () => {
    const result = parseVersion('v1.2.3');
    expect(result?.major).toBe(1);
    expect(result?.minor).toBe(2);
    expect(result?.patch).toBe(3);
  });

  it('should parse prerelease version', () => {
    const result = parseVersion('1.0.0-alpha');
    expect(result?.prerelease).toBe('alpha');
  });

  it('should parse version with build metadata', () => {
    const result = parseVersion('1.0.0+build.123');
    expect(result?.build).toBe('build.123');
  });

  it('should return null for invalid version', () => {
    expect(parseVersion('invalid')).toBeNull();
  });
});

describe('compareVersions', () => {
  it('should compare equal versions', () => {
    expect(compareVersions('1.0.0', '1.0.0')).toBe(0);
  });

  it('should compare major version differences', () => {
    expect(compareVersions('2.0.0', '1.0.0')).toBeGreaterThan(0);
    expect(compareVersions('1.0.0', '2.0.0')).toBeLessThan(0);
  });

  it('should compare minor version differences', () => {
    expect(compareVersions('1.2.0', '1.1.0')).toBeGreaterThan(0);
    expect(compareVersions('1.1.0', '1.2.0')).toBeLessThan(0);
  });

  it('should compare patch version differences', () => {
    expect(compareVersions('1.0.2', '1.0.1')).toBeGreaterThan(0);
    expect(compareVersions('1.0.1', '1.0.2')).toBeLessThan(0);
  });

  it('should handle prerelease versions', () => {
    expect(compareVersions('1.0.0', '1.0.0-alpha')).toBeGreaterThan(0);
    expect(compareVersions('1.0.0-alpha', '1.0.0-alpha')).toBe(0);
  });
});

describe('satisfiesVersion', () => {
  it('should match exact version', () => {
    expect(satisfiesVersion('1.0.0', '1.0.0')).toBe(true);
  });

  it('should match any version with *', () => {
    expect(satisfiesVersion('2.0.0', '*')).toBe(true);
  });

  it('should match caret range', () => {
    expect(satisfiesVersion('1.9.0', '^1.0.0')).toBe(true);
    expect(satisfiesVersion('2.0.0', '^1.0.0')).toBe(false);
  });

  it('should match tilde range', () => {
    // ~1.0.0 means >=1.0.0 <1.1.0, only patch updates allowed
    expect(satisfiesVersion('1.0.0', '~1.0.0')).toBe(true);
    expect(satisfiesVersion('1.0.5', '~1.0.0')).toBe(true);
    expect(satisfiesVersion('1.1.0', '~1.0.0')).toBe(false);
    expect(satisfiesVersion('1.2.0', '~1.0.0')).toBe(false);
  });

  it('should match greater than or equal', () => {
    expect(satisfiesVersion('2.0.0', '>=1.0.0')).toBe(true);
    expect(satisfiesVersion('0.9.0', '>=1.0.0')).toBe(false);
  });
});

describe('sortVersions', () => {
  it('should sort versions in descending order', () => {
    const versions = ['1.0.0', '3.0.0', '2.0.0'];
    const sorted = sortVersions(versions);
    expect(sorted).toEqual(['3.0.0', '2.0.0', '1.0.0']);
  });
});

describe('isStableVersion', () => {
  it('should identify stable versions', () => {
    expect(isStableVersion('1.0.0')).toBe(true);
  });

  it('should identify prerelease versions', () => {
    expect(isStableVersion('1.0.0-alpha')).toBe(false);
    expect(isStableVersion('1.0.0-beta.1')).toBe(false);
    expect(isStableVersion('1.0.0-rc.1')).toBe(false);
  });
});

describe('extractMajor', () => {
  it('should extract major version number', () => {
    expect(extractMajor('1.2.3')).toBe(1);
    expect(extractMajor('10.20.30')).toBe(10);
  });
});
