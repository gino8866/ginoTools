/**
 * 输入验证模块
 * 使用 Zod 进行严格的类型验证
 */
import { z } from 'zod';
export declare const BatchCheckSchema: z.ZodObject<{
    packages: z.ZodArray<z.ZodObject<{
        name: z.ZodEffects<z.ZodString, string, string>;
        registry: z.ZodEnum<["npm", "pypi", "maven", "crates", "packagist", "github"]>;
    }, "strip", z.ZodTypeAny, {
        registry?: "npm" | "pypi" | "maven" | "crates" | "packagist" | "github";
        name?: string;
    }, {
        registry?: "npm" | "pypi" | "maven" | "crates" | "packagist" | "github";
        name?: string;
    }>, "many">;
}, "strip", z.ZodTypeAny, {
    packages?: {
        registry?: "npm" | "pypi" | "maven" | "crates" | "packagist" | "github";
        name?: string;
    }[];
}, {
    packages?: {
        registry?: "npm" | "pypi" | "maven" | "crates" | "packagist" | "github";
        name?: string;
    }[];
}>;
export declare const CheckVersionSchema: z.ZodObject<{
    package_name: z.ZodEffects<z.ZodString, string, string>;
    registry: z.ZodEnum<["npm", "pypi", "maven", "crates", "packagist", "github"]>;
    github_token: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    registry?: "npm" | "pypi" | "maven" | "crates" | "packagist" | "github";
    package_name?: string;
    github_token?: string;
}, {
    registry?: "npm" | "pypi" | "maven" | "crates" | "packagist" | "github";
    package_name?: string;
    github_token?: string;
}>;
export declare const VersionHistorySchema: z.ZodObject<{
    package_name: z.ZodEffects<z.ZodString, string, string>;
    registry: z.ZodEnum<["npm", "pypi", "maven", "crates", "packagist", "github"]>;
    github_token: z.ZodOptional<z.ZodString>;
    limit: z.ZodOptional<z.ZodDefault<z.ZodNumber>>;
}, "strip", z.ZodTypeAny, {
    registry?: "npm" | "pypi" | "maven" | "crates" | "packagist" | "github";
    package_name?: string;
    github_token?: string;
    limit?: number;
}, {
    registry?: "npm" | "pypi" | "maven" | "crates" | "packagist" | "github";
    package_name?: string;
    github_token?: string;
    limit?: number;
}>;
export declare const ReleaseNotesSchema: z.ZodObject<{
    package_name: z.ZodEffects<z.ZodString, string, string>;
    registry: z.ZodEnum<["npm", "pypi", "maven", "crates", "packagist", "github"]>;
    github_token: z.ZodOptional<z.ZodString>;
    version: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    registry?: "npm" | "pypi" | "maven" | "crates" | "packagist" | "github";
    version?: string;
    package_name?: string;
    github_token?: string;
}, {
    registry?: "npm" | "pypi" | "maven" | "crates" | "packagist" | "github";
    version?: string;
    package_name?: string;
    github_token?: string;
}>;
export declare const LTSCheckSchema: z.ZodObject<{
    package_name: z.ZodEffects<z.ZodString, string, string>;
    registry: z.ZodEnum<["npm", "pypi", "maven", "crates", "packagist", "github"]>;
}, "strip", z.ZodTypeAny, {
    registry?: "npm" | "pypi" | "maven" | "crates" | "packagist" | "github";
    package_name?: string;
}, {
    registry?: "npm" | "pypi" | "maven" | "crates" | "packagist" | "github";
    package_name?: string;
}>;
export declare const CompatibilityCheckSchema: z.ZodObject<{
    package_name: z.ZodEffects<z.ZodString, string, string>;
    registry: z.ZodEnum<["npm", "pypi", "maven", "crates", "packagist", "github"]>;
    target_version: z.ZodOptional<z.ZodString>;
    runtime: z.ZodOptional<z.ZodEnum<["node", "python", "java", "rust", "php", "go", "dotnet"]>>;
    runtime_version: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    registry?: "npm" | "pypi" | "maven" | "crates" | "packagist" | "github";
    package_name?: string;
    target_version?: string;
    runtime?: "node" | "python" | "java" | "rust" | "php" | "go" | "dotnet";
    runtime_version?: string;
}, {
    registry?: "npm" | "pypi" | "maven" | "crates" | "packagist" | "github";
    package_name?: string;
    target_version?: string;
    runtime?: "node" | "python" | "java" | "rust" | "php" | "go" | "dotnet";
    runtime_version?: string;
}>;
export declare const RuntimeDetectionSchema: z.ZodObject<{
    runtimes: z.ZodOptional<z.ZodArray<z.ZodEnum<["node", "python", "java", "rust", "php", "go", "dotnet"]>, "many">>;
    include_path: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    runtimes?: ("node" | "python" | "java" | "rust" | "php" | "go" | "dotnet")[];
    include_path?: boolean;
}, {
    runtimes?: ("node" | "python" | "java" | "rust" | "php" | "go" | "dotnet")[];
    include_path?: boolean;
}>;
export declare const SystemInfoSchema: z.ZodObject<{
    detailed: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    detailed?: boolean;
}, {
    detailed?: boolean;
}>;
export declare function validateInput<T>(schema: z.ZodSchema<T>, data: unknown): {
    success: true;
    data: T;
} | {
    success: false;
    error: string;
};
export declare function isValidationSuccess<T>(result: {
    success: true;
    data: T;
} | {
    success: false;
    error: string;
}): result is {
    success: true;
    data: T;
};
export declare function validateCheckVersion(data: unknown): {
    success: true;
    data: z.infer<typeof CheckVersionSchema>;
} | {
    success: false;
    error: string;
};
export declare function validateBatchCheck(data: unknown): {
    success: true;
    data: z.infer<typeof BatchCheckSchema>;
} | {
    success: false;
    error: string;
};
export declare function validateCompatibilityCheck(data: unknown): {
    success: true;
    data: z.infer<typeof CompatibilityCheckSchema>;
} | {
    success: false;
    error: string;
};
export declare function validateRuntimeDetection(data: unknown): {
    success: true;
    data: z.infer<typeof RuntimeDetectionSchema>;
} | {
    success: false;
    error: string;
};
export declare function validateReleaseNotes(data: unknown): {
    success: true;
    data: z.infer<typeof ReleaseNotesSchema>;
} | {
    success: false;
    error: string;
};
export declare function validateVersionHistory(data: unknown): {
    success: true;
    data: z.infer<typeof VersionHistorySchema>;
} | {
    success: false;
    error: string;
};
export declare function validateSystemInfo(data: unknown): {
    success: true;
    data: z.infer<typeof SystemInfoSchema>;
} | {
    success: false;
    error: string;
};
//# sourceMappingURL=validator.d.ts.map