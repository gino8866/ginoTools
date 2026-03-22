---
name: speckit.version-check
description: 在架构设计阶段检查最新框架版本
triggers:
  - /version-check
  - /check-versions {packages}
  - /check-runtime
  - /check-system
  - /check-compat {package} {registry}
---

# Version Check Skill

在架构设计阶段自动检查指定框架的最新版本并生成报告。

## 使用方式

### 检查单个包版本

```
/version-check express npm
```

### 批量检查多个包

```
/version-check express@npm react@npm django@pypi spring-boot@maven
```

### 检测本地环境

```
/check-runtime
```

### 检查系统信息

```
/check-system
```

### 检查兼容性

```
/check-compat express npm
```

## 输出格式

```
┌─────────────────────────────────────────┐
│  Framework Version Check Report         │
├─────────────────────────────────────────┤
│  Package: express                        │
│  Registry: npm                           │
│  Latest: 4.18.2                          │
│  Release Date: 2024-01-15               │
├─────────────────────────────────────────┤
│  Local Environment:                      │
│  Node.js: 20.10.0 ✓                     │
│  Python: 3.11.7                         │
│  Java: 17.0.9                           │
├─────────────────────────────────────────┤
│  Compatibility:                          │
│  Express 4.x requires Node.js 18+ ✓     │
└─────────────────────────────────────────┘
```

## 自动集成

当使用 `/speckit.specify` 设计系统时，此 skill 会自动：

1. 检测本地运行时版本
2. 获取推荐框架的最新版本
3. 检查版本兼容性
4. 在 spec.md 中标注版本建议
