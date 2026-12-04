# Go

按 `go.mod` 确定模块边界和 Go 版本。有 `go.work` 时核对其成员，限定到本次涉及的模块。框架规则只应用于实际使用该框架且版本匹配的模块。

## 默认工具

| 用途 | 来源 | 适用条件 |
| --- | --- | --- |
| `fmt`、`lint`、`fix` | [golangci-lint](https://github.com/golangci/golangci-lint) · [命令说明](https://golangci-lint.run/docs/configuration/cli/) | v2，核对与项目 Go 版本的兼容性 |
| `test` | [Go 工具链](https://pkg.go.dev/cmd/go#hdr-Test_packages) | 使用模块选定的 Go 版本 |

沿用现有格式化器和静态检查配置。已有 golangci-lint v1 时不套用 v2 命令或自动升级。首次配置 v2 且获准创建工具配置时，可在配置的 `formatters.enable` 中启用 `gofmt`。未启用格式化器时，`run` 或 `run --fix` 成功退出不能证明检查或修复过排版。

## mise 任务

以下命令以当前模块的 `./internal/order` 包为例。生成任务时让调用者传入实际范围，不写死示例路径。

| 任务 | 命令与范围 |
| --- | --- |
| `fmt` | `golangci-lint fmt ./internal/order/order.go`，传入指定文件。 |
| `lint` | `golangci-lint run ./internal/order`，按包加载上下文，确认配置未开启自动修复。 |
| `fix` | `golangci-lint run --fix ./internal/order`，仅在整个包都允许修改且格式化器已启用时使用。 |
| `test` | `go test ./internal/order`，能明确定位用例时可加 `-run '^TestTotal$'`。 |

- 单文件修复可能依赖同包其他文件。仅获准修改部分文件时，使用已验证的文件级入口。无法限制写入时停止修复，不把目标替换为整个包，也不把仅完成格式化报告为修复成功。
- 测试选择改动所在包及受影响的调用方。按包运行，不直接把改动的 `.go` 文件列表传给 `go test`。按用例筛选时核对确有匹配。日常不默认追加 `./...`。

## 最佳实践 Skill

执行 `配置项目` 时，从[资源清单](catalog.json)的 `go-skills` 选用 `golang-code-style` 和 `golang-testing`，无需先指定开发任务。

1. 核对 Go 版本和模块直接依赖。按包的 `README.md` 索引选出与库或框架及其版本匹配的 Skill。其他专项 Skill 按任务需要选用。
2. 先对照远程版本核查项目已有项。仅在全局或共享目录已提供兼容项时免装。需要安装或升级时按[接入流程](../SKILL.md#接入和更新-skill)安装或更新同来源的项目包，启用选中的 `skills/<名称>/SKILL.md`。同包条目取自同一提交，不因匹配 `golang-*` 就启用整套资源。

项目已选定的工具、格式化配置和增量测试要求继续生效。不要因 Skill 的建议而更换依赖、扩大修改范围或运行全量测试。
