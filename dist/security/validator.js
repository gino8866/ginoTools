/**
 * 输入验证模块
 * 使用 Zod 进行严格的类型验证
 */
import { z } from 'zod';
// 包名称验证
const packageNameSchema = z
    .string()
    .min(1, 'Package name is required')
    .max(214, 'Package name too long')
    .regex(/^[a-zA-Z0-9-_.@/]+$/, 'Invalid package name format. Only alphanumeric, hyphens, underscores, dots, @, and slashes allowed.')
    .transform((name) => name.trim());
// 注册中心类型验证
const registrySchema = z.enum(['npm', 'pypi', 'maven', 'crates', 'packagist', 'github'], {
    errorMap: () => ({ message: 'Invalid registry. Must be one of: npm, pypi, maven, crates, packagist, github' }),
});
// GitHub Token 验证（可选）
const githubTokenSchema = z.string().optional();
// 版本号验证
const versionSchema = z
    .string()
    .regex(/^v?\d+\.\d+\.\d+(-[a-zA-Z0-9.-]+)?(\+[a-zA-Z0-9.-]+)?$/, 'Invalid version format. Use semantic versioning (e.g., 1.0.0, v2.1.0-alpha)')
    .optional();
// 运行时名称验证
const runtimeSchema = z.enum(['node', 'python', 'java', 'rust', 'php', 'go', 'dotnet']);
// 批量检查输入验证
export const BatchCheckSchema = z.object({
    packages: z
        .array(z.object({
        name: packageNameSchema,
        registry: registrySchema,
    }))
        .min(1, 'At least one package required')
        .max(50, 'Maximum 50 packages allowed per request'),
});
// 单包版本检查输入验证
export const CheckVersionSchema = z.object({
    package_name: packageNameSchema,
    registry: registrySchema,
    github_token: githubTokenSchema,
});
// 版本历史检查输入验证
export const VersionHistorySchema = z.object({
    package_name: packageNameSchema,
    registry: registrySchema,
    github_token: githubTokenSchema,
    limit: z.number().int().min(1).max(100).default(10).optional(),
});
// 发布说明获取输入验证
export const ReleaseNotesSchema = z.object({
    package_name: packageNameSchema,
    registry: registrySchema,
    github_token: githubTokenSchema,
    version: versionSchema,
});
// LTS 检查输入验证
export const LTSCheckSchema = z.object({
    package_name: packageNameSchema,
    registry: registrySchema,
});
// 兼容性检查输入验证
export const CompatibilityCheckSchema = z.object({
    package_name: packageNameSchema,
    registry: registrySchema,
    target_version: versionSchema,
    runtime: runtimeSchema.optional(),
    runtime_version: z.string().optional(),
});
// 运行时检测输入验证
export const RuntimeDetectionSchema = z.object({
    runtimes: z
        .array(runtimeSchema)
        .optional(),
    include_path: z.boolean().default(false),
});
// 系统信息获取输入验证
export const SystemInfoSchema = z.object({
    detailed: z.boolean().default(false),
});
// 验证并解析输入
export function validateInput(schema, data) {
    try {
        const result = schema.parse(data);
        return { success: true, data: result };
    }
    catch (error) {
        if (error instanceof z.ZodError) {
            const messages = error.errors.map((e) => `${e.path.join('.')}: ${e.message}`);
            return { success: false, error: messages.join('; ') };
        }
        return { success: false, error: 'Invalid input' };
    }
}
// 类型守卫
export function isValidationSuccess(result) {
    return result.success === true;
}
// 类型安全的验证函数
export function validateCheckVersion(data) {
    return validateInput(CheckVersionSchema, data);
}
export function validateBatchCheck(data) {
    return validateInput(BatchCheckSchema, data);
}
export function validateCompatibilityCheck(data) {
    return validateInput(CompatibilityCheckSchema, data);
}
export function validateRuntimeDetection(data) {
    return validateInput(RuntimeDetectionSchema, data);
}
export function validateReleaseNotes(data) {
    return validateInput(ReleaseNotesSchema, data);
}
export function validateVersionHistory(data) {
    return validateInput(VersionHistorySchema, data);
}
export function validateSystemInfo(data) {
    return validateInput(SystemInfoSchema, data);
}
//# sourceMappingURL=validator.js.map