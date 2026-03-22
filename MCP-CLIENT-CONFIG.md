# MCP 客户端配置示例

## Claude Desktop 配置

在 `~/.claude/desktops/claude_desktop_config.json` 中添加：

```json
{
  "mcpServers": {
    "framework-version-checker": {
      "command": "node",
      "args": [
        "/path/to/framework-version-checker/dist/index.js"
      ],
      "env": {}
    }
  }
}
```

## Cursor IDE 配置

在 Cursor 设置中添加 MCP 服务器：

```json
{
  "mcpServers": {
    "framework-version-checker": {
      "command": "node",
      "args": [
        "/path/to/framework-version-checker/dist/index.js"
      ]
    }
  }
}
```

## 使用示例

### 检查 npm 包版本

```
用户: 检查一下 express 的最新版本
Claude: 调用 check_latest_version 工具
结果: express 最新版本是 4.19.2
```

### 检查 PyPI 包版本

```
用户: numpy 最新版本是多少？
Claude: 调用 check_latest_version 工具 (registry: pypi)
结果: numpy 最新版本是 1.26.0
```

### 检测运行时

```
用户: 我的系统上安装了哪些运行时？
Claude: 调用 check_runtime_versions 工具
结果: Node.js 18.17.0, Python 3.11.0, Java 17.0.8
```

### 批量检查

```
用户: 检查一下 react、vue 和 angular 的最新版本
Claude: 调用 batch_check 工具
结果:
- react: 18.2.0
- vue: 3.4.0
- angular: 17.0.0
```

## 可用的注册中心

| 注册中心 | 标识符 | 示例包 |
|---------|--------|--------|
| npm | `npm` | express, react, lodash |
| PyPI | `pypi` | requests, numpy, django |
| Maven | `maven` | com.google.guava:guava |
| crates.io | `crates` | serde, tokio, actix |
| Packagist | `packagist` | laravel/framework |
| GitHub | `github` | facebook/react |
