# Framework Version Checker MCP

MCP (Model Context Protocol) 工具，用于在架构设计阶段自动检查框架和库的最新版本。

## 功能特性

- **多注册中心支持**: npm, PyPI, Maven Central, crates.io, Packagist, GitHub
- **运行时检测**: 自动检测本地安装的 Node.js, Python, Java, Rust, PHP, Go, .NET
- **系统信息**: 获取操作系统、CPU、内存、磁盘等信息
- **版本兼容性**: 检查框架版本与运行环境的兼容性
- **批量检查**: 支持批量检查多个包的版本
- **安全可靠**: 输入验证、输出过滤、错误处理、限流保护

## 工具列表

| 工具名称 | 功能 | 参数 |
|---------|------|------|
| `check_latest_version` | 查询最新版本 | package_name, registry |
| `check_runtime_versions` | 检测运行时版本 | runtimes (可选) |
| `check_system_info` | 检测系统信息 | detailed (可选) |
| `batch_check` | 批量检查版本 | packages[] |
| `check_compatibility` | 检查兼容性 | package_name, registry |
| `get_version_history` | 获取版本历史 | package_name, registry, limit |
| `get_release_notes` | 获取发布说明 | package_name, registry, version |
| `check_package_info` | 获取包详情 | package_name, registry |

## 安装

```bash
# 安装依赖
npm install

# 构建项目
npm run build
```

## 配置 MCP

在 `~/.claude/settings.json` 中添加：

```json
{
  "mcpServers": {
    "framework-version-checker": {
      "command": "node",
      "args": ["/path/to/framework-version-checker/dist/index.js"],
      "env": {
        "GITHUB_TOKEN": "your-github-token"
      }
    }
  }
}
```

## 使用示例

### 检查 npm 包版本

```
check_latest_version({
  package_name: "express",
  registry: "npm"
})
```

### 检测本地运行时

```
check_runtime_versions({
  runtimes: ["node", "python"],
  include_path: true
})
```

### 批量检查

```
batch_check({
  packages: [
    { name: "react", registry: "npm" },
    { name: "django", registry: "pypi" }
  ]
})
```

### 检查兼容性

```
check_compatibility({
  package_name: "express",
  registry: "npm",
  target_version: "4.18.0",
  runtime: "node",
  runtime_version: "18.0.0"
})
```

## 开发

```bash
# 开发模式（监听文件变化）
npm run dev

# 运行测试
npm test

# 类型检查
npm run typecheck

# 代码检查
npm run lint
```

## 测试

```bash
# 运行所有测试
npm test

# 监听模式
npm run test:watch
```

## 项目结构

```
framework-version-checker/
├── src/
│   ├── index.ts              # MCP 入口
│   ├── core/
│   │   ├── version-parser.ts # 版本解析
│   │   └── compatibility-matrix.ts # 兼容性分析
│   ├── infrastructure/
│   │   ├── cache.ts         # 缓存层
│   │   ├── retry.ts         # 重试机制
│   │   ├── rate-limiter.ts   # 限流器
│   │   └── error-handler.ts  # 错误处理
│   ├── registries/
│   │   ├── base.ts          # 基础接口
│   │   ├── npm.ts           # npm 实现
│   │   ├── pypi.ts          # PyPI 实现
│   │   ├── maven.ts         # Maven 实现
│   │   ├── crates.ts         # crates.io 实现
│   │   ├── packagist.ts      # Packagist 实现
│   │   └── github.ts         # GitHub 实现
│   ├── runtime/
│   │   ├── detector.ts      # 运行时检测
│   │   └── system-info.ts    # 系统信息
│   └── security/
│       ├── validator.ts      # 输入验证
│       └── sanitizer.ts      # 输出过滤
├── tests/
│   └── unit/                # 单元测试
├── package.json
├── tsconfig.json
└── README.md
```

## 许可证

MIT
