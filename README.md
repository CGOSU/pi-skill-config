# skill-config

安装指南后，在 Pi 中输入下面任一指令。Agent 会在对应范围内直接安装、更新并启用，无需逐项确认。

```text
/skill:skill-config 配置本机
```

将清单中所有通用扩展和 Skill 配置到当前用户的 Pi 环境。已禁用的目标重新启用。扩展启用后可以执行代码。

```text
/skill:skill-config 配置项目
```

在目标项目或子项目中使用。按语言、框架和直接依赖只安装或更新匹配的 Skill。只有全局或共享目录已有时，核对版本和适配后复用，避免重复安装。项目扩展、工程工具和 mise 配置保持不变。

**两条指令都会查清单指定的远程来源。** 缺失就安装，有兼容更新就原位升级，已是最新版就跳过。Agent 会核对实际版本并报告更新结果，不用本地路径代替安装。版本锁定、来源冲突或不兼容时保留原件。

想同时配置工程任务，可以输入 `/skill:skill-config 配置项目并配置 mise`。沿用项目工具和增量测试规则，只有确认缺少适用配置和文件任务时才新建 `mise.toml`。详见 [mise 任务约定](references/mise.md)。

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
- 配置项目时查看目标成员的 `.pi/settings.json`。已经由全局或共享目录提供的 Skill 不会重复登记。沿用同一来源升级或全部复用时，设置文件可以没有变化。请看 Agent 核对的提交号或版本。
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

- [资源清单](references/catalog.json) 集中维护 Skill 和扩展的来源、语言和依赖匹配条件。
- [Agent 配置指南](SKILL.md) 定义任务约定，并按需引用 [Go](references/go.md)、[TypeScript / JavaScript](references/ts-js.md) 和 [Rust](references/rust.md) 指南。
- [全局复用规则](references/global.md) 和[同步与安装记录](references/sync.md) 说明如何核对已有资源、记录实际安装和处理删项。
