/**
 * 注册中心基础接口
 * 定义统一的包版本查询接口
 */
// 注册中心类型枚举
export var RegistryType;
(function (RegistryType) {
    RegistryType["NPM"] = "npm";
    RegistryType["PYPI"] = "pypi";
    RegistryType["MAVEN"] = "maven";
    RegistryType["CRATES"] = "crates";
    RegistryType["PACKAGIST"] = "packagist";
    RegistryType["GITHUB"] = "github";
})(RegistryType || (RegistryType = {}));
// 工厂类用于创建注册中心实例
export class RegistryFactory {
}
// 注册中心映射
export const registryNames = {
    npm: 'npm Registry',
    pypi: 'Python Package Index',
    maven: 'Maven Central Repository',
    crates: 'crates.io',
    packagist: 'Packagist',
    github: 'GitHub Releases',
};
//# sourceMappingURL=base.js.map