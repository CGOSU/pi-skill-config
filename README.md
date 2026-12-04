# skill-config

`skill-config` 是给 Pi Agent 使用的配置指南。安装后，在 Pi 里输入 `/skill:skill-config`，再说明要配置当前用户的全局环境还是当前项目。

**安装指南不会自动安装清单里的 Skill、扩展或工程工具。** 你可以单独使用指南。需要在打开项目时自动检查清单变化，再启用 [Pi DevFlow](https://github.com/CGOSU/pi-devflow)。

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

然后启动 Pi，或在已有会话中输入 `/reload`。如果已有本地仓库，也可以不安装，在目标项目中只为本次会话加载指南。

```bash
pi --skill "$HOME/code/skills/skill-config"
```

## 新机器上配置全局资源

在 Pi 里输入以下请求。这里的“全局”指当前用户的 Pi 环境，资源可跨项目复用。

```text
/skill:skill-config 检查这台机器的 Pi 全局环境。列出清单中缺失的通用 Skill 和扩展，说明用途和来源。复用已有项，保留禁用项。我选定并确认后，只在用户级安装所选项并验证。
```

通用项默认可选。想启用项目启动检查和 Skill 搜索，核对计划后可以这样回复。

```text
只安装并启用 pi-devflow 和 find-skills。已有兼容版本就直接复用，其他项保持不变。
```

## 为当前项目配置 mise 和最佳实践 Skill

在目标项目目录启动 Pi。多项目仓库先进入要配置的子项目，再输入以下请求。

```text
/skill:skill-config 检查当前项目。按语言、框架、直接依赖和版本选择所需工具、最佳实践 Skill 和扩展。复用全局已有项，缺项只在当前项目补齐。检查 mise 的 fmt、lint、fix、test、check，保留现有工具和增量测试规则。先列出改动计划，我确认后再执行并验证。
```

- 只有确认没有适用的 mise 配置或文件任务时，才创建 `mise.toml`。已有入口先报告缺项，明确要求补齐后再增补。
- `fmt` 和 `fix` 只改指定范围。纯排版以项目格式化配置为准。`lint` 和 `check` 不修改源代码。
- 日常 `test` 只跑受改动影响的测试，包括自身未改动的相关测试。无法可靠筛选时先说明限制。`check` 依次执行 lint、项目要求的类型检查和 test，涉及全量测试时遵守项目的全量验证条件。

## 用 Pi DevFlow 检查变化

已加载指南和支持 `/devflow skills` 的扩展时，Pi DevFlow 会在受信任项目的交互会话启动时离线比对一次。首次检查或发现变化时提示。这个检查不联网、不安装资源，也不执行工程任务。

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

如果登记了其他地址，使用 `pi list` 显示的来源。用 `--skill` 加载的本地仓库需自行更新。更新后在 Pi 中执行 `/reload`，再查看差异。没有 Pi DevFlow 时，重新发送上面的全局或项目检查请求。

- **新增或换源**先核对适用范围、版本和已有安装。安装、更新或启用扩展前取得相应授权。
- **移出清单**只停止推荐。手动安装、全局或共享资源保留。只有本流程安装、项目独享且未修改的副本，才可在核实归属后申请卸载。
- **确认已审阅**只保存比对基准，不代表安装成功，也不授权卸载。

## 维护入口

- [资源清单](references/catalog.json) 集中维护 Skill 和扩展的来源、语言和依赖匹配条件。
- [Agent 配置指南](SKILL.md) 定义任务约定，并按需引用 [Go](references/go.md)、[TypeScript / JavaScript](references/ts-js.md) 和 [Rust](references/rust.md) 指南。
- [全局复用规则](references/global.md) 和[同步与安装记录](references/sync.md) 说明如何核对已有资源、记录实际安装和处理删项。
