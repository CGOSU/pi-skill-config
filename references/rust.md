# Rust 最佳实践

默认 Skill（[rust-skills](catalog.json)）：`rust-router`、`coding-guidelines`。

入口是 `skills/rust-router/SKILL.md`。Pi 只使用 Skill。无需安装 Claude Code 插件、启用钩子或执行上游安装脚本。

## 按 Cargo 成员选择

1. 从当前目录或目标文件定位所属包的 `Cargo.toml`，核对工作区继承的配置、直接依赖、版本和启用的 features。框架或库的规则只用于使用它的成员。
2. 执行 `配置项目` 时选用上述默认入口，按成员的实际用途选择领域 Skill，无需先指定开发任务。开发时只读当前任务相关的正文。
3. 语言和设计问题查实际存在的 `m01-*` 至 `m15-*`，风格问题查 `coding-guidelines`，涉及 unsafe 或 FFI 时查 `unsafe-checker`。领域规则可与语言规则组合。例如处理 Rust Web 服务的异步请求时，结合 `domain-web` 和 `m07-concurrency`。不要仅凭 Web 或 CLI 字样把 `domain-*` 应用到其他语言。
4. 其他 `rust-*` 或 `meta-cognition-parallel` 按任务和宿主能力选用。缺少所需工具时说明限制。`core-actionbook`、`core-agent-browser`、`core-dynamic-skills` 和 `core-fix-skill-docs` 仅显式调用。

## mise 任务

以下为示例，不是已在目标工程验证的命令。假设工作区有 `api` 和 `worker`，仅处理 `api`，按[任务约定](mise.md)核对项目指定的工具链、features 和目标。

- `fmt`：整个成员允许写入时可用 `cargo fmt -p api`。只授权部分文件时先核实格式化器不会递归改动其他模块，否则停止。
- `lint`：已有 Clippy 时可用 `cargo clippy -p api`，沿用项目参数，不加 `--fix`。
- `fix`：仅在确认写入范围可控时串联项目已有修复入口与同范围格式化；否则报告缺项，不用格式化冒充修复。
- `test`：例如 `cargo test -p api --test orders -- calculates_total`，核实测试目标和命中数量。按实际影响另选调用方，不默认使用 `--workspace`。
- `check`：串联只读 lint、项目要求的 `cargo check -p api` 和筛选后的测试，首错停止。单独 `cargo check` 不能代替整个门禁。

## 缺项与更新

按[接入流程](../SKILL.md#接入和更新-skill)筛选 `skills/<名称>/SKILL.md`，同包条目取自同一提交。

保留项目的工具链、edition、最低 Rust 版本、格式化配置及 lint 级别。不要为套用 Skill 的默认值改动清单。日常验证只选受影响的包和测试，不默认运行整个工作区。
