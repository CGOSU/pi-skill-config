# Rust 最佳实践

来源为 [actionbook/rust-skills](https://github.com/actionbook/rust-skills)，入口是 `skills/rust-router/SKILL.md`。Pi 只使用 Skill。无需安装 Claude Code 插件、启用钩子或执行上游安装脚本。

## 按 Cargo 成员选择

1. 从目标文件找到所属包的 `Cargo.toml`，核对工作区继承的配置、实际依赖、版本和启用的 features。框架或库的规则只用于使用它的成员。
2. 先复用已发现的 `rust-router` 和相关 Skill，包括 `~/.agents/skills/` 中的共享项。按入口的指引选择当前任务需要的正文，不逐个加载整套内容。
3. 语言和设计问题查实际存在的 `m01-*` 至 `m15-*`，风格问题查 `coding-guidelines`，涉及 unsafe 或 FFI 时查 `unsafe-checker`。领域规则可与语言规则组合。例如处理 Rust Web 服务的异步请求时，结合 `domain-web` 和 `m07-concurrency`。不要仅凭 Web 或 CLI 字样把 `domain-*` 应用到其他语言。
4. 其他 `rust-*` 或 `meta-cognition-parallel` 按任务和宿主能力选用。缺少所需工具时说明限制。`core-actionbook`、`core-agent-browser`、`core-dynamic-skills` 和 `core-fix-skill-docs` 仅显式调用。

## 缺项与更新

已安装且适用的直接使用，不下载或写入项目设置。只有确认缺项时才按[全局复用规则](global.md)和[接入流程](../SKILL.md#接入和更新-skill)取所需的 `skills/<名称>`。项目级来源跟踪 `main`，同批条目取自同一提交，审阅后启用。共享项由原安装方更新。

保留项目的工具链、edition、最低 Rust 版本、格式化配置及 lint 级别。不要为套用 Skill 的默认值改动清单。日常验证只选受影响的包和测试，不默认运行整个工作区。
