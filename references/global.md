# Pi 全局来源与复用规则

按 [catalog.json](catalog.json) 中的 `id` 查找资源来源。登记条目不授权安装、执行或更新。实际可用项以当前宿主为准。

## 先查本机

1. 优先看当前会话已发现的资源和项目的启用、排除规则。需要追溯时，核对 Pi 用户目录（默认 `~/.pi/agent`）的 `settings.json` 中的 `packages`、`skills`、`extensions` 和自动发现目录 `skills/`、`extensions/`。共享目录是 `~/.agents/skills/`，来源可查 `~/.agents/.skill-lock.json`。锁文件或包缓存单独存在不能证明已启用。不要为盘点启动扩展。
2. 按名称、来源、包内路径和版本核对。GitHub 的 SSH、HTTPS 和有无 `.git` 的写法可指向同一仓库，保留分支或版本约束。一个包同时提供扩展和 Skill 时分别验证，只登记一次。
3. **配置本机**核对远程并升级用户级同来源包，启用清单内全部通用项。共享 Skill 也按原来源查更新，同版本不重装。有兼容更新时通过原管理工具定向更新该项，不改其他共享资源。只有包缓存而无有效登记时，在用户设置的 `packages` 中补上远程来源。不要把受项目筛选影响的结果当作用户级状态。
4. **配置项目**先检查远程并更新已安装的项目 Skill。仅有全局或共享入口时也核查版本和适配。已适用就复用，不重复安装。若该项需跨范围升级，单独报告，不能算作已更新。禁用规则属于其他范围或来源冲突时报告，不绕过限制重装。仅显式调用的 Skill 不自动触发。
5. **只读检查或 DevFlow 同步**遵循[清单同步规则](sync.md)，保留排除项。配置 Skill 不授权修改工程工具或依赖。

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

`CGOSU/pi-init` 是 `CGOSU/pi-devflow` 的旧仓库名。发现旧来源时先核对本机版本与能力，适用则直接复用。执行“配置本机”需要迁移时，在原条目上更新来源，保留分支和无关筛选。只读检查仅报告差异。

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
