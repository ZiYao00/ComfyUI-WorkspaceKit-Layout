# WorkspaceKit Layout 实施标准

版本：1.1  
日期：2026-07-22  
状态：编码前与实施过程中的强制执行标准

本文定义 WorkspaceKit Layout 的实施顺序、架构边界、审查门槛和验证方法。它补充产品需求与架构说明；若三者冲突，以本文关于实施顺序、模块边界和验证门槛的规定为准，产品范围仍以产品需求为准。

## 1. 产品模型与归属

WorkspaceKit Layout 是一套模块化的节点排版能力，不是一个将参考插件功能拼接在一起的单一面板。

Layout 拥有：

- Align、Distribution、Spacing、Size、Reference 和后续 Auto Layout 等排版模块。
- 选区、几何、命令、变更集、撤销、反馈等排版服务。
- 完整面板、选区工具条、环形菜单、快捷键和菜单等操作表面所需的内容与命令映射。
- 独立运行时的简单 ComfyUI 宿主。

WorkspaceKit 拥有：

- 面板浮动、停靠、拆分、标签组合、尺寸和位置。
- 面板生命周期、工作区布局和状态保存。
- 面板基础设施的版本化公开 API。

Layout 不实现第二套 Dock Manager。它向 WorkspaceKit 注册模块描述和内容；WorkspaceKit 决定模块如何组织和保存。

## 2. 参考插件的审查原则

不得将任何参考插件预先等同于某一种 UI 或某一个最终模块。每个插件都必须独立从下列四个维度审查：

| 维度 | 必须回答的问题 |
| --- | --- |
| 功能能力 | 提供哪些对齐、分布、间距、尺寸、拉伸、自动布局、Group、撤销能力？ |
| 交互机制 | 面板何时出现？是否常驻、跟随鼠标、支持 Hold、拖动、甩动或自动退出？ |
| 行为语义 | 基准、排序、端点、单选、空选区、锁定项、Group、关键节点和失败处理如何定义？ |
| 技术实现 | 使用哪些 ComfyUI/LiteGraph/DOM API？是否改原型？如何监听选区、计算边界、应用撤销？ |

审查结论必须标记证据等级：

- `已运行验证`：已在目标 ComfyUI 环境复现。
- `源码确认`：已定位到当前版本源码，但尚未运行验证。
- `假设`：尚待检查，不能作为实现依据。

每个候选复用片段都必须记录来源仓库、路径、commit、许可证、README 限制、文件版权头、复制范围和改动范围。

本项目采用 **GPL-3.0-only**。这已使 `ComfyUI-NodeAligner` 的 GPL-3.0 代码成为批准的第一版复用来源；它不是“仅供研究”的候选。`ComfyUI-Align` 受 README 的明确限制，`ComfyUI-AlignLayout` 没有明确许可证；两者均只能研究，除非之后取得明确书面许可。

### 2.1 Copy First, Refactor Second

第一版以 NodeAligner 的可运行实现为基线，而不是先重写一套“更现代”的等价实现：

1. 固定上游 commit、原始文件、函数范围、GPL-3.0、版权与本地目标路径。
2. 以最小改动移入兼容层，先在目标 ComfyUI 中恢复原有工具条和基础排版行为。
3. 为实际源码行为建立 characterization tests 和输入/输出记录；README 与源码冲突时，以固定 commit 的源码和运行结果为准。
4. 仅在该行为已锁定后，按 `Selection → Geometry → Operation → Command → Undo` 的顺序一次替换一层。
5. 旧实现经真实运行或测试证明不可用、不满足已批准需求，才可局部重写；“代码旧”“架构不够现代”不是重写理由。

每次拟新增超过 50 行的等价功能前，报告：已有实现及路径、不能直接复用的证据、许可证、可复用与必须替换的局部范围、复用/适配/重写成本，以及预计复用和新增行数。

## 3. 首轮编码门槛

开始第一条功能代码前，以下七项必须各有一个足以支持“普通节点左对齐”的最小结论。此处的“最小”不要求一次研究完所有高级对象或未来功能。

1. 三插件审查：至少覆盖基础对齐相关的功能、交互、语义、技术和许可证证据。
2. 真实运行基线：确认目标 ComfyUI、Frontend、浏览器、缩放、Nodes 2.0 状态，以及普通节点的选区、位置、尺寸和撤销行为。
3. 统一行为规范：明确普通节点的基准、排序、锁定项、关键节点占位、边界选择和失败行为。
4. 模块与公共契约：定义模块输入、change set、命令参数、模块描述和服务边界。
5. 入口命令映射：确定最小完整面板和最小选区工具条各调用哪些命令、携带哪些默认参数。
6. 许可证与来源台账：记录 NodeAligner 的已批准复用范围；确认 Align 与 AlignLayout 不进入代码复制链路。
7. 验证闭环：准备普通节点测试工作流、静态检查、运行验证、Undo/Redo 和验收记录模板。

折叠节点、Group、Reroute、混合选区、Subgraph、智能参考线、自动布局和 WorkspaceKit 晚加载均须列入风险与后续计划，但不阻塞第一条普通节点链路。

已确认的折叠节点边界：在当前 ComfyUI 0.27.0 实测中，折叠节点的
`getBounding()` 可与其 `pos`/`size` 明显不同。自 2026-07-24 起，已批准将六种
基础对齐和两种等距分布的计算语义改为 **视觉边界**：展开节点取正常可见边界，
折叠节点取 `getBounding()` 的可见边界，混合选区逐项取各自边界；分布不得改变
非目标轴。四种等宽/等高命令仍按保存尺寸处理，不因折叠改变语义。

这不是“服务已经存在”就自动替换全部旧逻辑：后续迁移每一个命令时，仍必须比较
逻辑/视觉边界输出、真实画布结果和 Undo/Redo 结果，并在来源记录中登记替换范围。

## 4. 模块与服务边界

### 4.1 排版模块

| 模块 | 职责 |
| --- | --- |
| Reference Module | 选区、关键节点、Group 等参考策略；视觉/逻辑边界选择；关键节点状态。 |
| Align Module | 沿 X/Y 轴的起点、中心、终点对齐计算。 |
| Distribution Module | 几何排序、首尾策略和水平/垂直分布计算。 |
| Spacing Module | 固定间距、展开方向和端点策略。 |
| Size Module | 等宽、等高、等尺寸及匹配参考对象尺寸。 |
| Auto Layout Module | 后续的连接感知、流向、防碰撞和自动整理。 |

这些模块默认组合为完整 Layout 面板，但不得依赖某一个固定宿主。未来它们可由 WorkspaceKit 单独浮动、隐藏、排序、停靠或组成标签页。

### 4.2 共享服务

```text
操作表面
  → Command Registry
  → Selection Service
  → Geometry Service
  → Reference + Feature Module
  → validated change set
  → Undo Adapter
  → Canvas refresh
  → Feedback Service
```

- `Selection Service`：唯一负责读取、过滤、排序和维护选区及关键节点状态；功能模块不得自行读取 ComfyUI 原始选区。
- `Geometry Service`：唯一负责把 ComfyUI 对象转换为标准化视觉/逻辑边界；功能模块不得直接读取 `node.pos`、`node.size` 等原始字段。
- `Layout Engine`：纯计算，只接收不可变标准化输入并返回完整 change set；不访问 DOM、`window`、localStorage、ComfyUI 或 LiteGraph。
- `Undo Adapter`：验证完整 change set 后原子应用，创建一个撤销记录并请求一次刷新；不得部分应用。
- `Feedback Service`：提供禁用原因、关键节点标记、跳过对象数量、输入错误和执行结果；UI 不得自行硬编码布局失败逻辑。
- `ComfyUI Adapter`：唯一接触 ComfyUI API、画布、命令、设置、通知和实际对象变更。

渐进重构后的目标构建顺序是：

```text
Selection Service
→ Geometry Service
→ Reference Module
→ Align Module
→ Command Registry
→ Undo Adapter
→ Feedback Service
```

运行时由 Command Registry 编排这条数据流；构建顺序不代表命令在运行时位于底层。

## 5. 命令契约

统一的是行为核心和 change set，不是无参数按钮。操作表面可带不同参数或默认值，但在相同上下文下必须得到相同结果。

示意：

```js
executeCommand("workspacekit.layout.align", {
  axis: "x",
  mode: "start",
  reference: "selection",
  bounds: "visual",
  keyNodeId: null,
  includeLocked: false,
  source: "panel",
});
```

`source` 仅用于交互与反馈，不得暗中改变同一参数下的布局语义。完整面板、工具条、环形菜单、快捷键和菜单都调用同一 Command Registry。

## 6. 操作表面与反馈

| 操作表面 | 初始职责 | 不承担的职责 |
| --- | --- | --- |
| 完整面板 | 组合模块、精确数值、基准和高级选项 | 不复制算法或撤销逻辑 |
| 选区工具条 | 两个及以上受支持对象的高频命令和 More 入口 | 不承载全部数值与设置 |
| 环形菜单 | 稳定命令的专家快捷调用、方向反馈和自动退出 | 不定义独立布局语义 |
| 快捷键/菜单 | 触发命令或打开模块 | 不绕过 Command Registry |

第一版 NodeAligner 基线只要求恢复其原有工具条与操作反馈；参考对象、关键节点、完整禁用原因与数值输入校验在相应服务替换后补入。Hover 预览、Ghost Position、智能参考线和距离标注属于后续能力。

## 7. 宿主与 WorkspaceKit 集成

Layout Module 应以宿主无关的模块描述提供内容、命令、最小尺寸、渲染和销毁能力。

- Standalone Host 使用 ComfyUI 的官方 Sidebar、Commands、Keybindings 和可用时的 Selection Toolbox。
- WorkspaceKit Host 仅通过版本化公开 API 注册模块，并监听 `workspacekit:ready` 处理晚加载。
- 任一时刻完整内容只由一个有效宿主挂载；共享的是模块控制器和状态，不是将同一个 DOM 同时插入两个位置。
- Layout 未检测到兼容 WorkspaceKit API 时必须安全回退到独立模式。

### 7.1 显示模式与持久化状态

显示位置（Top toolbar、Pinned、Show on selection，以及未来的 Radial）与“暂时
隐藏 Layout 工具”是两个不同状态，不得为每种模式增加一个独立的显示/隐藏按钮。
Layout 使用自己的配置键作为唯一来源；旧 NodeAligner 键只允许在迁移时读取一次，
不能继续覆盖 Layout 的默认值。新安装的默认值必须是 `Top toolbar` 且工具可见。

未来模式通过注册表提供 `id`、本地化名称、说明、可用性和控制器，由统一的显示模式
控件渲染；环形菜单等新入口不得直接扩展 C 区的永久按钮数量。

## 8. 首条垂直切片

首批不是从零实现完整的六种对齐，也不是同时制作所有 UI。必须按下列顺序打通“普通节点左对齐”：

1. 原样引入 NodeAligner 的必要加载入口、工具条和左对齐路径，并保留来源记录。
2. 在真实普通节点上恢复其工具条显示、驻留/临时模式和左对齐行为。
3. 记录空选区、单选、双选、多选、不同尺寸、负坐标的实际输入/输出；先建立 characterization tests。
4. 验证现有 Undo/Redo 事实；不能把源码猜测写成“已有一次撤销”。
5. 仅在该基线稳定后，用新层替换左对齐的一个职责，并验证结果不退化。
6. 后续把相同命令接入完整面板、Selection Toolbox 和其他入口；入口不得改变同一参数下的语义。

该链路通过后，依次扩展剩余五种对齐、分布、间距、尺寸与 Reference UI。每一批必须独立验证，不能把算法、Adapter、Undo 和大量 UI 变更混在同一个不可诊断批次中。

首条多入口切片的当前落点是：保留 NodeAligner 工具条作为已有入口，并新增官方
Standalone Sidebar Tab。该侧栏必须调用公开命令 id，而命令 id 在过渡期可转发到已验证的
旧工具条按钮；不得从面板复制第二份几何算法或撤销处理。待任一新命令实现替代旧按钮时，
必须先证明两个入口的结果和 Undo/Redo 不退化。

目前 Standalone Panel 已作为一个完整的「命令货架」呈现：`Align` 3×2（六种基础对齐）、
`Distribute` 2×1（水平/垂直分布）和 `Size` 2×2（最大/最小宽高匹配），共 12 项。所有
按钮使用对应 NodeAligner 已验证按钮的 SVG 图标，保留无障碍标签和悬停提示，不以文字占据
工作面。它们仍共用同一个过渡命令注册表。悬浮工具条的显隐、用户主动关闭和拖动属于独立的
Toolbar Controller 边界；它不得把“用户关闭”误解释为普通的临时选区显示策略。

独立模式的文案和面板标题应优先复用 WorkspaceKit 的 i18n 与 panel-chrome 约定。该复用只
限于记录在 `THIRD_PARTY_NOTICES.md` 的 MIT 文件；不得借此假设 WorkspaceKit 已存在可用的
运行时面板注册 API。

所有 Layout 面向用户的标签、提示、禁用说明和设置名称必须遵循
`docs/TERMINOLOGY.md`。同一命令在侧栏、浮动工具条和顶部工具栏必须共用相同的 locale
key：短标签用于无障碍名称，精确行为说明用于悬停提示；不得为不同入口另写同义文案。

## 9. 每批实施与报告标准

每次修改前：

1. 执行 `Get-Location` 与 `git status --short`。
2. 列出将修改或新增的文件及原因。
3. 确认本批的功能范围、支持对象和非目标。
4. 记录参考代码来源，或声明本批为经过比较后获准的独立实现。

每次修改后报告：

1. 已确认事实与本批目标。
2. 修改和新增文件。
3. 复用、改造或独立实现的范围。
4. 官方 API 与第三方代码/许可证情况。
5. 静态检查、纯计算测试和真实运行测试。
6. Undo/Redo 结果。
7. 已知限制、未验证假设、风险和下一批建议。
8. `git status --short`。

不得将未验证 API、撤销机制、对象边界或插件行为写成已实现事实。出现连续失败时，应先回顾 change set、Adapter、Undo、对象模型和入口参数，而不是继续在 UI 中叠加补丁。
