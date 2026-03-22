/**
 * MCP Framework Version Checker
 * 主要入口文件
 */
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema, } from '@modelcontextprotocol/sdk/types.js';
import { getRegistry } from './registries/index.js';
import { detectAllRuntimes, detectRuntimes } from './runtime/detector.js';
import { detectSystemInfo } from './runtime/system-info.js';
import { checkCompatibility } from './core/compatibility-matrix.js';
import { validateCheckVersion, validateBatchCheck, validateCompatibilityCheck, validateRuntimeDetection, validateReleaseNotes, validateVersionHistory, validateSystemInfo, isValidationSuccess, } from './security/validator.js';
import { sanitizePackageInfo, sanitizeVersionHistory, sanitizeCompatibilityInfo, sanitizeSystemInfo, formatSuccessResponse, formatErrorResponse, } from './security/sanitizer.js';
import { handleError } from './infrastructure/error-handler.js';
// MCP 工具定义
const TOOLS = [
    {
        name: 'check_latest_version',
        description: '查询框架/库的最新版本。支持 npm、PyPI、Maven Central、crates.io、Packagist 和 GitHub releases。',
        inputSchema: {
            type: 'object',
            properties: {
                package_name: {
                    type: 'string',
                    description: '包名称（npm 包名、PyPI 包名、Maven groupId:artifactId、crates.io crate 名称、Packagist 包名，或 GitHub owner/repo）',
                },
                registry: {
                    type: 'string',
                    enum: ['npm', 'pypi', 'maven', 'crates', 'packagist', 'github'],
                    description: '包注册中心类型',
                },
                github_token: {
                    type: 'string',
                    description: 'GitHub API Token（用于提高 GitHub API 速率限制，可选）',
                },
            },
            required: ['package_name', 'registry'],
        },
    },
    {
        name: 'check_runtime_versions',
        description: '检测本地已安装的运行时环境版本（Node.js、Python、Java、Rust、PHP、Go、.NET）。',
        inputSchema: {
            type: 'object',
            properties: {
                runtimes: {
                    type: 'array',
                    items: {
                        type: 'string',
                        enum: ['node', 'python', 'java', 'rust', 'php', 'go', 'dotnet'],
                    },
                    description: '指定要检测的运行时，不填则检测全部',
                },
                include_path: {
                    type: 'boolean',
                    description: '是否返回可执行文件路径',
                    default: false,
                },
            },
        },
    },
    {
        name: 'check_system_info',
        description: '检测本机系统信息（操作系统、CPU、内存、磁盘空间等）。',
        inputSchema: {
            type: 'object',
            properties: {
                detailed: {
                    type: 'boolean',
                    description: '返回详细信息（包含磁盘空间、主机名等）',
                    default: false,
                },
            },
        },
    },
    {
        name: 'batch_check',
        description: '批量检查多个包的版本信息。',
        inputSchema: {
            type: 'object',
            properties: {
                packages: {
                    type: 'array',
                    items: {
                        type: 'object',
                        properties: {
                            name: { type: 'string', description: '包名称' },
                            registry: {
                                type: 'string',
                                enum: ['npm', 'pypi', 'maven', 'crates', 'packagist', 'github'],
                                description: '注册中心类型',
                            },
                        },
                        required: ['name', 'registry'],
                    },
                    description: '要检查的包列表',
                },
            },
            required: ['packages'],
        },
    },
    {
        name: 'check_compatibility',
        description: '检查包版本与本地运行环境的兼容性。',
        inputSchema: {
            type: 'object',
            properties: {
                package_name: {
                    type: 'string',
                    description: '包名称',
                },
                registry: {
                    type: 'string',
                    enum: ['npm', 'pypi', 'maven', 'crates', 'packagist', 'github'],
                    description: '注册中心类型',
                },
                target_version: {
                    type: 'string',
                    description: '目标版本号，不填则使用最新版本',
                },
                runtime: {
                    type: 'string',
                    enum: ['node', 'python', 'java', 'rust', 'php', 'go', 'dotnet'],
                    description: '运行时类型，不填则自动检测',
                },
                runtime_version: {
                    type: 'string',
                    description: '运行时版本，不填则自动检测',
                },
            },
            required: ['package_name', 'registry'],
        },
    },
    {
        name: 'get_version_history',
        description: '获取包的版本历史记录。',
        inputSchema: {
            type: 'object',
            properties: {
                package_name: {
                    type: 'string',
                    description: '包名称',
                },
                registry: {
                    type: 'string',
                    enum: ['npm', 'pypi', 'maven', 'crates', 'packagist', 'github'],
                    description: '注册中心类型',
                },
                limit: {
                    type: 'number',
                    description: '返回的版本数量（1-100）',
                    default: 10,
                },
            },
            required: ['package_name', 'registry'],
        },
    },
    {
        name: 'get_release_notes',
        description: '获取指定版本的发布说明。',
        inputSchema: {
            type: 'object',
            properties: {
                package_name: {
                    type: 'string',
                    description: '包名称',
                },
                registry: {
                    type: 'string',
                    enum: ['npm', 'pypi', 'maven', 'crates', 'packagist', 'github'],
                    description: '注册中心类型',
                },
                version: {
                    type: 'string',
                    description: '版本号，不填则获取最新版本',
                },
            },
            required: ['package_name', 'registry'],
        },
    },
    {
        name: 'check_package_info',
        description: '获取包的详细信息（描述、许可证、维护者等）。',
        inputSchema: {
            type: 'object',
            properties: {
                package_name: {
                    type: 'string',
                    description: '包名称',
                },
                registry: {
                    type: 'string',
                    enum: ['npm', 'pypi', 'maven', 'crates', 'packagist', 'github'],
                    description: '注册中心类型',
                },
            },
            required: ['package_name', 'registry'],
        },
    },
];
// 创建 MCP 服务器实例
class FrameworkVersionCheckerServer {
    server;
    constructor() {
        this.server = new Server({
            name: 'framework-version-checker',
            version: '1.0.0',
        }, {
            capabilities: {
                tools: {},
            },
        });
        this.setupHandlers();
    }
    /**
     * 设置请求处理器
     */
    setupHandlers() {
        // 列出所有工具
        this.server.setRequestHandler(ListToolsRequestSchema, async () => {
            return { tools: TOOLS };
        });
        // 处理工具调用
        this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
            const { name, arguments: args } = request.params;
            try {
                switch (name) {
                    case 'check_latest_version':
                        return await this.handleCheckLatestVersion(args);
                    case 'check_runtime_versions':
                        return await this.handleCheckRuntimeVersions(args);
                    case 'check_system_info':
                        return await this.handleCheckSystemInfo(args);
                    case 'batch_check':
                        return await this.handleBatchCheck(args);
                    case 'check_compatibility':
                        return await this.handleCheckCompatibility(args);
                    case 'get_version_history':
                        return await this.handleGetVersionHistory(args);
                    case 'get_release_notes':
                        return await this.handleGetReleaseNotes(args);
                    case 'check_package_info':
                        return await this.handleCheckPackageInfo(args);
                    default:
                        throw new Error(`Unknown tool: ${name}`);
                }
            }
            catch (error) {
                const err = handleError(error);
                return {
                    content: [
                        {
                            type: 'text',
                            text: JSON.stringify(formatErrorResponse(err), null, 2),
                        },
                    ],
                    isError: true,
                };
            }
        });
    }
    /**
     * 检查最新版本
     */
    async handleCheckLatestVersion(args) {
        const validation = validateCheckVersion(args);
        if (!isValidationSuccess(validation)) {
            throw new Error(validation.error);
        }
        const { package_name, registry, github_token } = validation.data;
        const reg = getRegistry(registry, { githubToken: github_token });
        const version = await reg.getLatestVersion(package_name);
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify(formatSuccessResponse({
                        package_name,
                        registry,
                        latest_version: version,
                    }), null, 2),
                },
            ],
        };
    }
    /**
     * 检查运行时版本
     */
    async handleCheckRuntimeVersions(args) {
        const validation = validateRuntimeDetection(args);
        if (!isValidationSuccess(validation)) {
            throw new Error(validation.error);
        }
        const { runtimes, include_path } = validation.data;
        let runtimes_result;
        if (runtimes && runtimes.length > 0) {
            const results = await detectRuntimes(runtimes);
            runtimes_result = results.filter((r) => r !== null);
        }
        else {
            runtimes_result = await detectAllRuntimes();
        }
        if (!include_path) {
            runtimes_result = runtimes_result.map(({ path: _, ...rest }) => rest);
        }
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify(formatSuccessResponse({ runtimes: runtimes_result }), null, 2),
                },
            ],
        };
    }
    /**
     * 检查系统信息
     */
    async handleCheckSystemInfo(args) {
        const validation = validateSystemInfo(args);
        if (!isValidationSuccess(validation)) {
            throw new Error(validation.error);
        }
        const { detailed } = validation.data;
        const systemInfo = await detectSystemInfo();
        const sanitized = sanitizeSystemInfo(systemInfo, detailed);
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify(formatSuccessResponse(sanitized), null, 2),
                },
            ],
        };
    }
    /**
     * 批量检查
     */
    async handleBatchCheck(args) {
        const validation = validateBatchCheck(args);
        if (!isValidationSuccess(validation)) {
            throw new Error(validation.error);
        }
        const { packages } = validation.data;
        const results = [];
        // 并行检查（带并发控制）
        const concurrency = 5;
        for (let i = 0; i < packages.length; i += concurrency) {
            const chunk = packages.slice(i, i + concurrency);
            const chunkResults = await Promise.allSettled(chunk.map(async ({ name, registry }) => {
                const reg = getRegistry(registry);
                const version = await reg.getLatestVersion(name);
                return { name, registry, version, success: true };
            }));
            chunkResults.forEach((result, index) => {
                if (result.status === 'fulfilled') {
                    results.push(result.value);
                }
                else {
                    results.push({
                        name: chunk[index].name,
                        registry: chunk[index].registry,
                        version: null,
                        success: false,
                        error: result.reason?.message || 'Unknown error',
                    });
                }
            });
        }
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify(formatSuccessResponse({ packages: results }), null, 2),
                },
            ],
        };
    }
    /**
     * 检查兼容性
     */
    async handleCheckCompatibility(args) {
        const validation = validateCompatibilityCheck(args);
        if (!isValidationSuccess(validation)) {
            throw new Error(validation.error);
        }
        const { package_name, registry, target_version, runtime, runtime_version } = validation.data;
        // 获取包信息
        const reg = getRegistry(registry);
        const version = target_version || (await reg.getLatestVersion(package_name));
        // 检测或使用提供的运行时信息
        let runtimeName = runtime;
        let runtimeVer = runtime_version;
        if (!runtimeName || !runtimeVer) {
            const runtimes = await detectAllRuntimes();
            if (runtimes.length > 0) {
                runtimeName = runtimes[0].name;
                runtimeVer = runtimes[0].version;
            }
        }
        if (!runtimeName || !runtimeVer) {
            throw new Error('Unable to detect runtime environment. Please specify runtime and runtime_version.');
        }
        const compatibility = checkCompatibility(package_name, version, runtimeName, runtimeVer);
        const sanitized = sanitizeCompatibilityInfo(compatibility);
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify(formatSuccessResponse(sanitized), null, 2),
                },
            ],
        };
    }
    /**
     * 获取版本历史
     */
    async handleGetVersionHistory(args) {
        const validation = validateVersionHistory(args);
        if (!isValidationSuccess(validation)) {
            throw new Error(validation.error);
        }
        const { package_name, registry, limit } = validation.data;
        const reg = getRegistry(registry);
        const history = await reg.getVersionHistory(package_name, limit);
        const sanitized = sanitizeVersionHistory(history);
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify(formatSuccessResponse({ versions: sanitized }), null, 2),
                },
            ],
        };
    }
    /**
     * 获取发布说明
     */
    async handleGetReleaseNotes(args) {
        const validation = validateReleaseNotes(args);
        if (!isValidationSuccess(validation)) {
            throw new Error(validation.error);
        }
        const { package_name, registry, version } = validation.data;
        const reg = getRegistry(registry);
        const notes = await reg.getReleaseNotes(package_name, version);
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify(formatSuccessResponse({
                        package_name,
                        version: version || 'latest',
                        notes: notes || 'No release notes available',
                    }), null, 2),
                },
            ],
        };
    }
    /**
     * 获取包信息
     */
    async handleCheckPackageInfo(args) {
        const validation = validateCheckVersion(args);
        if (!isValidationSuccess(validation)) {
            throw new Error(validation.error);
        }
        const { package_name, registry, github_token } = validation.data;
        const reg = getRegistry(registry, { githubToken: github_token });
        const info = await reg.getPackageInfo(package_name);
        const sanitized = sanitizePackageInfo(info);
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify(formatSuccessResponse(sanitized), null, 2),
                },
            ],
        };
    }
    /**
     * 启动服务器
     */
    async start() {
        const transport = new StdioServerTransport();
        await this.server.connect(transport);
        console.error('Framework Version Checker MCP Server started');
    }
}
// 启动服务器
const server = new FrameworkVersionCheckerServer();
server.start().catch(console.error);
//# sourceMappingURL=index.js.map