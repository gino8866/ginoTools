/**
 * MCP Framework Version Checker 使用示例
 *
 * 使用方法：
 * 1. 启动 MCP 服务器: npm start
 * 2. 配置到支持 MCP 的客户端（如 Claude Desktop、Cursor 等）
 * 3. 使用下面的工具调用
 */

// 示例工具调用格式

// 1. 检查 npm 包最新版本
const checkNpmVersion = {
  name: 'check_latest_version',
  arguments: {
    package_name: 'express',
    registry: 'npm'
  }
};

// 2. 检查 PyPI 包最新版本
const checkPyPIVersion = {
  name: 'check_latest_version',
  arguments: {
    package_name: 'requests',
    registry: 'pypi'
  }
};

// 3. 检查 Maven 包最新版本
const checkMavenVersion = {
  name: 'check_latest_version',
  arguments: {
    package_name: 'com.google.guava:guava',
    registry: 'maven'
  }
};

// 4. 检查 crates.io 包最新版本
const checkCratesVersion = {
  name: 'check_latest_version',
  arguments: {
    package_name: 'serde',
    registry: 'crates'
  }
};

// 5. 获取包详细信息
const getPackageInfo = {
  name: 'check_package_info',
  arguments: {
    package_name: 'react',
    registry: 'npm'
  }
};

// 6. 获取版本历史
const getVersionHistory = {
  name: 'get_version_history',
  arguments: {
    package_name: 'typescript',
    registry: 'npm',
    limit: 5
  }
};

// 7. 获取发布说明
const getReleaseNotes = {
  name: 'get_release_notes',
  arguments: {
    package_name: 'vue',
    registry: 'npm',
    version: '3.4.0'
  }
};

// 8. 检测运行时版本
const detectRuntimes = {
  name: 'check_runtime_versions',
  arguments: {
    runtimes: ['node', 'python', 'java'],
    include_path: true
  }
};

// 9. 检查系统信息
const checkSystemInfo = {
  name: 'check_system_info',
  arguments: {
    detailed: true
  }
};

// 10. 批量检查多个包
const batchCheck = {
  name: 'batch_check',
  arguments: {
    packages: [
      { name: 'lodash', registry: 'npm' },
      { name: 'numpy', registry: 'pypi' },
      { name: 'tokio', registry: 'crates' }
    ]
  }
};

console.log('MCP Framework Version Checker 使用示例');
console.log('=====================================\n');
console.log('将此 MCP 服务器配置到客户端后，可使用以下工具调用：\n');

const examples = [
  { name: 'check_latest_version', desc: '检查包最新版本', example: checkNpmVersion },
  { name: 'check_package_info', desc: '获取包详细信息', example: getPackageInfo },
  { name: 'get_version_history', desc: '获取版本历史', example: getVersionHistory },
  { name: 'get_release_notes', desc: '获取发布说明', example: getReleaseNotes },
  { name: 'check_runtime_versions', desc: '检测运行时版本', example: detectRuntimes },
  { name: 'check_system_info', desc: '检查系统信息', example: checkSystemInfo },
  { name: 'batch_check', desc: '批量检查', example: batchCheck }
];

examples.forEach((item, index) => {
  console.log(`${index + 1}. ${item.name} - ${item.desc}`);
  console.log(`   ${JSON.stringify(item.example.arguments, null, 2).replace(/\n/g, '\n   ')}`);
  console.log();
});
