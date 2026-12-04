# Pi 全局来源与复用规则

本表用于识别资源。登记地址不代表项目需要安装它，也不授权执行或更新。实际可用项以当前宿主为准。

## 先查本机

1. 优先看当前会话已发现的资源和项目的启用、排除规则。需要追溯时，核对 Pi 用户目录（默认 `~/.pi/agent`）的 `settings.json` 中的 `packages`、`skills`、`extensions` 和自动发现目录 `skills/`、`extensions/`。共享目录是 `~/.agents/skills/`，来源可查 `~/.agents/.skill-lock.json`。锁文件或包缓存单独存在不能证明已启用。不要为盘点启动扩展。
2. 保留项目已有选择。显式禁用或排除的资源不算缺项。按资源名、来源、包内路径和版本要求核对。GitHub 地址有无 `.git` 可视为同一仓库，保留分支或版本约束。一个包同时提供扩展和 Skill 时分别核对，只算一次安装。
3. 全局或共享入口已可用就直接使用，不联网下载、不复制、不建链接、不往项目设置或依赖中再写一份。仅显式调用的 Skill 不自动触发。已安装但不可见、版本不兼容、路径失效或同名来源冲突时，报告原因，不绕过限制重装。
4. 新增项目 Skill 前确认任务需要且本机缺失，再按[接入和更新流程](../SKILL.md#接入和更新-skill)操作。通用资源缺失只报告。项目初始化不更新全局包、共享目录或本机模板。用户明确要求更新全局资源时，交由原安装方式处理，不另建项目副本。

复用 Skill 后仍可按授权配置项目工具。分别核对是否允许补 mise 任务、修改工具配置或调整依赖，不能从其中一项推定其他权限。

## 通用扩展及配套 Skill

这些能力跨语言可用，按任务使用。来源沿用 Pi 包标识，保留安装分支。

| Pi 包来源 | 用途 | 随包复用的 Skill |
| --- | --- | --- |
| `git:github.com/CGOSU/pi-agent-browser.git` | 浏览器自动化 | — |
| `git:github.com/CGOSU/pi-token-speed.git` | 显示模型生成速度 | — |
| `npm:@ff-labs/pi-fff` | 文件与内容搜索 | — |
| `git:github.com/NVlabs/SoL-Pi` | 上下文与工具调用优化 | — |
| `git:github.com/CGOSU/pi-graph.git` | 代码符号和关系导航 | — |
| `git:github.com/CGOSU/pi-mcp-adapter.git` | 接入 MCP 工具 | `mcp-scripting` |
| `git:github.com/CGOSU/pi-init@dist` | 初始化项目和职责路由 | `pi-init-role-routing` |

Pi 自带 `builtin:llama.cpp`、`builtin:codemode`、`builtin:tool-search`、`builtin:mcp`，无需下载。内置与第三方扩展提供同名能力时，核对实际生效的入口，不自动切换。

## 通用 Skill

| Skill | 来源与目录 | 使用条件 |
| --- | --- | --- |
| `find-skills` | [vercel-labs/skills](https://github.com/vercel-labs/skills) · `skills/find-skills` | 用户需要查找 Skill。搜索结果不自动加入清单。 |
| `ask-matt` | [mattpocock/skills](https://github.com/mattpocock/skills) · `skills/engineering/ask-matt` | 选择工作流程，仅显式调用。 |

## 按语言和任务选择 Skill

| 适用范围 | 来源与入口 | 选择依据 |
| --- | --- | --- |
| Go | [Go 指南](go.md) · `golang-*` | 仅限目标 Go 模块。具体库的 Skill 要匹配依赖和版本。 |
| TypeScript / JavaScript | [TS/JS 指南](ts-js.md) · `ts-lint` | 工程质量配置。保留框架专用检查。 |
| Rust | [actionbook/rust-skills](https://github.com/actionbook/rust-skills) · `skills/<名称>` | 核对 `Cargo.toml` 和目标成员的源码，按下文选取。 |
| 界面布局 | [aladicf/better-web-ui](https://github.com/aladicf/better-web-ui) · `skills/arrange` | 调整布局、间距和视觉层次。 |
| 界面设计与审查 | `~/.pi/agent/skills/impeccable` · [上游参考](https://github.com/pbakaus/impeccable) | 界面设计、审查或改进。 |
| 落地页与作品集 | `~/.agents/skills/design-taste-frontend` · [上游参考](https://github.com/Leonxlnx/taste-skill) | 设计或改版。 |
| 学术文稿 | `~/.agents/skills/paper-polish` · [上游参考](https://github.com/HKUSTDial/Supervisor-Skills) | 润色已有学术文本。 |

Rust 从 `rust-router` 选择相关的 `rust-*`、`coding-guidelines`、`unsafe-checker`、`m01-*` 至 `m15-*`、`domain-*` 或 `meta-cognition-parallel`。以该来源实际存在的条目为准。`domain-web`、`domain-cli` 等不能仅凭名称用于其他语言。该包的 `core-actionbook`、`core-agent-browser`、`core-dynamic-skills`、`core-fix-skill-docs` 仅显式调用。

界面与文稿类由任务触发。存在前端框架不等于需要所有设计 Skill。未登记某框架的专用来源时，不猜地址或自动安装。

标为“上游参考”的三项可核对到相同的入口内容，但本机没有安装提交记录。仅复用已发现的版本，不据此自动下载或更新。路径是本机发现位置的示例。
