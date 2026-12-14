# skill-config

安装指南后，在 Pi 中输入下面任一指令。Agent 会在对应范围内直接安装、更新并启用，无需逐项确认。

已启用 Pi DevFlow 时，也可以打开 `/devflow` → **初始化（可选）**，直接选择 **配置本机** 或 **配置项目**。

```text
/skill:skill-config 配置本机
```

将清单中所有通用扩展和 Skill 配置到当前用户的 Pi 环境。已禁用的目标重新启用。扩展启用后可以执行代码。

```text
/skill:skill-config 配置项目
```

在目标项目或子项目中使用。“配置本项目”和“配置项目并配置 mise”含义相同。Agent 会完成三项工作。

- **日常命令**按[任务约定](references/mise.md)默认只公开 `mise run dev` 和 `mise run build`。前者准备并启动联调，后者生成全部交付物。缺少对应场景时省略。准备、维护和检查任务隐藏，已有 CI 和脚本仍可按名调用。
- **手填配置和 AI 检查**按[项目配置与协作](references/project.md)将本机必填项集中到一处，生产凭据单独管理。验证新入口后退役无用的重复项。把按改动范围格式化、检查、测试、修复和复验的要求写入项目协作指南。
- **项目 Skill**按语言、框架和直接依赖选择。全局或共享目录已有兼容项时复用。即使不用安装 Skill，也会处理 mise。配置项目不安装扩展。

两条指令都从清单指定的远程来源核对所选资源。缺失就安装，有兼容更新就原位升级，已是最新版就跳过。Agent 会核对实际版本并报告结果。版本锁定、来源冲突或不兼容时保留原件。

需要让每个 Pi 会话看到跨项目知识库索引时，在每台机器上单独执行一次 `/skill:skill-config 启用知识库索引`，也可按[安装步骤](references/global.md#在其他机器启用索引)直接在终端安装。知识条目不会注册成 Skill。

## 日常维护

在 Pi 中按需使用，不必重复完整配置：

| 指令 | 范围 |
| --- | --- |
| `/skill:skill-config 检查配置` | 只读查看当前项目和本地资源，不联网。检查用户环境可加「本机」。 |
| `/skill:skill-config 更新配置 项目` | 只更新项目已启用的匹配资源。不补装、不重新启用、不改任务。 |
| `/skill:skill-config 更新配置 本机` | 同上，仅处理用户级资源。省略更新范围时先确认。 |
| `/skill:skill-config 仅配置 mise` | 只整理任务及必要的任务脚本，不迁移业务配置、不改协作指南、不装 Skill。 |
| `/skill:skill-config 仅配置 Skill` | 只配置项目 Skill，不改任务、不装扩展。 |

例如，项目使用全局 `ts-lint` 时，更新项目不会改全局副本。固定版本归属不明时保留原值。结果会注明验证范围；「已登记」不等于「已启用」，待重载项请在 `/reload` 后复核。

## 加载指南

Pi 已能识别 `/skill:skill-config` 时，直接使用。新机器上，在终端任选一种方式安装到当前用户的 Pi 环境。

使用 HTTPS。

```bash
pi install git:github.com/CGOSU/pi-skill-config
```

已配置 GitHub SSH 访问时，也可以使用 SSH。

```bash
pi install git:git@github.com:CGOSU/pi-skill-config.git
```

**SSH 地址前的 `git:` 不能省。** Pi 1.8.0 会把裸地址 `git@github.com:CGOSU/pi-skill-config.git` 当作相对路径，报 `Path does not exist`。仓库的 Git 远程地址无需改动。

如果 Pi 设置的 `packages` 中已登记裸地址，给原条目加上 `git:`，保留其他字段和筛选规则。用户级设置默认在 `~/.pi/agent/settings.json`，项目级设置在 `.pi/settings.json`。同一指南只登记一次。

然后启动 Pi，或在已有会话中输入 `/reload`。只在当前项目登记时，在上述安装命令末尾加 `--local`，仍使用同一个远程来源。

## 怎么确认配置生效

- 配置本机时查看 `~/.pi/agent/settings.json` 的 `packages`。设置了 `PI_CODING_AGENT_DIR` 时，查看该目录下的 `settings.json`。
- 配置项目时查看各环境的填写位置、必填字段名及验证结果。配置已受信任时用 `mise tasks` 查看日常命令，用 `mise tasks --hidden` 核对 `fmt`、`lint`、`fix`、`test`、`check:changed`、`check` 等适用任务。
- 项目 Skill 登记在目标成员的 `.pi/settings.json`。沿用同一来源升级或全部复用时，该文件可能没有变化，请看实际提交号或版本。
- 在终端用 `pi list` 查看登记的包，在 Pi 里用 `/reload` 加载变更。包缓存存在不代表已启用。只安装指南或启动 Pi 不会批量安装清单。

## 用 Pi DevFlow 检查变化

已加载指南和支持 `/devflow skills` 的扩展时，[Pi DevFlow](https://github.com/CGOSU/pi-devflow) 会在受信任项目的交互会话启动时离线比对一次。首次检查或发现变化时提示。这个检查不联网、不安装资源，也不执行工程任务。

| 在 Pi 中输入 | 作用 |
| --- | --- |
| `/devflow skills` | 查看匹配当前项目的资源，以及相对上次确认的差异。 |
| `/devflow skills sync` | 在空闲会话中请 Agent 核对 mise 任务和资源差异，列出计划，获准后处理。 |
| `/devflow skills ack` | 查看差异后，记录当前项目已审阅的版本。无变化时不再提醒。 |

## 更新指南和处理清单变化

收到更新提醒后，在终端用 `pi list` 核对来源，只执行与登记地址对应的更新命令。

| 安装方式 | 更新命令 |
| --- | --- |
| HTTPS | `pi update git:github.com/CGOSU/pi-skill-config` |
| SSH | `pi update git:git@github.com:CGOSU/pi-skill-config.git` |

如果登记了其他地址，使用 `pi list` 显示的来源。更新后在 Pi 中执行 `/reload`，再查看差异。要应用新清单，重新执行“配置本机”或“配置项目”。

- **新增或更新**按指令的范围处理。遇到同名异源先保留原件并报告。
- **移出清单**只停止推荐。手动安装、全局或共享资源保留。只有本流程安装、项目独享且未修改的副本，才可在核实归属后申请卸载。
- **确认已审阅**只保存比对基准，不代表安装成功，也不授权卸载。

## 维护入口

在源码根目录使用 Node.js 22.18+，无需为本仓库安装依赖。已信任 mise 配置时用 `mise run check`；增量示例：`mise run test -- --test-name-pattern='重复'`。也可直接执行：

```sh
node scripts/check.mjs
node --test test/check.test.mjs
```

本地检查只读校验 v1 基本结构、重复项、通用扩展表、语言默认项和指南内的 Markdown 行内链接（不访问外部网址）。语言指南保留一行 `默认 Skill（[资源id](catalog.json)）：`，后接用反引号包裹、顿号分隔的名称和句号。维护脚本放在 `scripts/`，不用 `package.json` 注册脚本，以免将纯指南包识别为 JS 工程。

完整来源规则以 DevFlow 为准。仅在已核实可信且备好依赖的源码检出上，显式运行 `node scripts/check.mjs --devflow <源码根目录>`（将占位符替换为实际路径）。这会执行该检出的解析和识别代码，检查本指南包及临时 Go、TS/JS、Rust 工程，并核对 DevFlow 能否识别指南示例中的日常和隐藏任务。不会执行示例命令。默认检查不加载外部代码，并明确提示跳过此项。

- [资源清单](references/catalog.json) 集中维护 Skill 和扩展的来源、语言和依赖匹配条件。
- [Agent 配置指南](SKILL.md) 定义任务约定，并按需引用 [Go](references/go.md)、[TypeScript / JavaScript](references/ts-js.md) 和 [Rust](references/rust.md) 指南。
- [全局复用规则](references/global.md) 和[同步与安装记录](references/sync.md) 说明如何核对已有资源、记录实际安装和处理删项。
