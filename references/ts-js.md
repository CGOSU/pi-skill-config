# TypeScript / JavaScript

工具模板和配套 Skill 统一来自 [CGOSU/ts-lint](https://github.com/CGOSU/ts-lint)。跟踪 `main`，采用**审阅后启用**。用于搭建或调整代码质量、风格和类型检查。项目未选定工具时，参考模板的 Oxlint 质量规则、ESLint 风格规则和独立的类型检查。

## 判断适用范围

- 按工作区成员核对源码、`package.json`、锁文件、编译配置和框架版本。保留现有包管理器、格式化器与规则例外。不要复制模板的锁文件、覆盖项目配置或把模板本身装成项目依赖。
- 上游 Skill 面向 TypeScript。纯 JavaScript 项目仅参考适用的质量和风格规则，不默认启用 TS 专用规则、生成 `tsconfig.json` 或新增类型检查。已有 JS 类型检查则沿用。
- 对 Vue、React 等项目，核实工具能解析实际文件类型，保留框架专用检查。该来源只管工程质量，不代替框架最佳实践 Skill 或测试运行器。

## 接入 ts-lint

先核对已发现的 `ts-lint`。全局入口也可能直接指向本机模板仓库。检查引用的 README、模板来源和所需配置，兼容时直接使用，不改 `.pi/settings.json`。路径失效或来源冲突时报告，不再安装同名副本。

仅在项目与全局都缺失时按以下步骤接入。上游 `skills/ts-lint/SKILL.md` 通过 `../../README.md` 引用仓库根目录。只复制 Skill 子目录会丢失模板入口。

1. 在独立缓存中保留同一提交的目录布局。除 Skill 目录外，取根目录的 `README.md`，按需取 `package.json`、`oxlint.config.ts`、`eslint.config.mjs`、`tsconfig.json`。把这些资源纳入更新差异和本地修改检查。引用或布局变化时重新核对。
2. 审阅通过并获准接入后，在 Pi 项目的 `.pi/settings.json` 中将该提交下的 `skills/ts-lint` 目录路径合并到 `skills` 列表。更新只替换自己管理的旧路径。核对 Pi 能找到 Skill，且相对引用仍指向缓存中的模板。不要全局安装。

## mise 任务

上游样例的 `lint`、`format` 写死了 `.`，追加文件参数仍可能处理整个目录。`fix` 没有把同一范围传给两步，`check` 没有测试。生成任务时核对当前版本的脚本，按下表适配。

| 任务 | 采用模板时的做法 |
| --- | --- |
| `fmt` | 确认 ESLint 只启用风格修复后，用 `eslint --fix` 处理指定路径。混有其他修复规则时用项目的格式化入口。 |
| `lint` | 依次执行只读的 `oxlint --deny-warnings` 和 `eslint --max-warnings 0`，传入检查范围。 |
| `fix` | 先执行 `oxlint --fix`，再执行格式化。两步分别传入相同的路径列表，保留含空格的单个参数。 |
| `typecheck` | 沿用子项目的类型检查命令。适用时用 `tsc --noEmit`，不要用它替换框架专用检查。 |
| `test` | 使用项目原有运行器，按受影响的测试文件或用例筛选。核实脚本没有额外写死全量通配符。 |
| `check` | 串联只读 lint、适用的类型检查和 test。没有可用测试入口时，报告缺项，不把模板的 check 当成完整门禁。 |

用目标项目的本地工具执行。写入任务缺少路径时停止，除非用户明确要求全仓处理。更新 Skill 不触发项目依赖升级或工具迁移。
