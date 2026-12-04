# Pi 全局来源与复用规则

按 [catalog.json](catalog.json) 中的 `id` 查找资源来源。登记条目不授权安装、执行或更新。实际可用项以当前宿主为准。

## 先查本机

1. 优先看当前会话已发现的资源和项目的启用、排除规则。需要追溯时，核对 Pi 用户目录（默认 `~/.pi/agent`）的 `settings.json` 中的 `packages`、`skills`、`extensions` 和自动发现目录 `skills/`、`extensions/`。共享目录是 `~/.agents/skills/`，来源可查 `~/.agents/.skill-lock.json`。锁文件或包缓存单独存在不能证明已启用。不要为盘点启动扩展。
2. 保留项目已有选择。显式禁用或排除的资源不算缺项。按资源名、来源、包内路径和版本要求核对。GitHub 地址有无 `.git` 可视为同一仓库，保留分支或版本约束。一个包同时提供扩展和 Skill 时分别核对，只算一次安装。
3. 全局或共享入口已可用就直接使用，不联网下载、不复制、不建链接、不往项目设置或依赖中再写一份。仅显式调用的 Skill 不自动触发。已安装但不可见、版本不兼容、路径失效或同名来源冲突时，报告原因，不绕过限制重装。
4. 通用资源缺失时，仅对明确必需的条目建议安装。用户点选或任务需要的资源按[同步流程](sync.md)核对范围和授权。项目初始化不更新全局包、共享目录或本机模板。全局资源由原安装方更新。

复用 Skill 后仍可按授权配置项目工具。分别核对是否允许补 mise 任务、修改工具配置或调整依赖，不能从其中一项推定其他权限。

## 通用扩展及配套 Skill

这些能力跨语言可用，按任务使用。

| 清单条目 | 用途 | 随包复用的 Skill |
| --- | --- | --- |
| `pi-agent-browser` | 浏览器自动化 | — |
| `pi-token-speed` | 显示模型生成速度 | — |
| `pi-fff` | 文件与内容搜索 | — |
| `sol-pi` | 上下文与工具调用优化 | — |
| `pi-graph` | 代码符号和关系导航 | — |
| `pi-mcp-adapter` | 接入 MCP 工具 | `mcp-scripting` |
| `pi-devflow` | 职责路由、任务工作流、会话交接和可选的项目初始化 | `pi-init-role-routing` |

`CGOSU/pi-init` 是 `CGOSU/pi-devflow` 的旧仓库名。发现旧来源时先核对本机版本与能力，适用则直接复用。需要迁移时提示用户替换原来源并保留分支和筛选，不自动更改全局配置或重复安装。

Pi 自带 `builtin:llama.cpp`、`builtin:codemode`、`builtin:tool-search`、`builtin:mcp`，无需下载。内置与第三方扩展提供同名能力时，核对实际生效的入口，不自动切换。

## 通用 Skill

| 清单条目 | 包内目录 | 使用条件 |
| --- | --- | --- |
| `find-skills` | `skills/find-skills` | 用户需要查找 Skill。搜索结果不自动加入清单。 |

## 按语言和任务选择 Skill

| 适用范围 | 来源与入口 | 选择依据 |
| --- | --- | --- |
| Go | [Go 指南](go.md) · `golang-*` | 仅限目标 Go 模块。具体库的 Skill 要匹配依赖和版本。 |
| TypeScript / JavaScript | [TS/JS 指南](ts-js.md) · `ts-lint` | 工程质量配置。保留框架专用检查。 |
| Rust | [Rust 指南](rust.md) · `rust-router` | 按目标 Cargo 成员及当前任务选用。 |

未登记某框架的专用来源时，不猜地址或自动安装。
