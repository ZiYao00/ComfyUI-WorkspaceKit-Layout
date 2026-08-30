# WK 版式（ComfyUI-WorkspaceKit-Layout）

[English](README.md) | 中文说明

> ⚠️ **本仓库已归档。** 独立开发已迁移至 [ComfyUI-WorkspaceKit](https://github.com/ZiYao00/ComfyUI-WorkspaceKit)。本仓库仅作为只读历史快照保留；后续更新请使用主 WorkspaceKit 仓库。

WK 版式是 **WK 套件** 的排版模块，也是一个本地优先的 ComfyUI 节点对齐与排版插件。它可独立运行；安装兼容的 `ComfyUI-WorkspaceKit` 后，会自动作为 WK 工作区内的“版式”标签页运行，且不会保留重复的主侧边栏入口。

> 归档时的历史状态：**公开 Alpha，0.1.0a0**。该版本仅供参考，不承诺兼容所有 ComfyUI 安装环境。

## 当前功能基线

当前公开 Alpha 版本已经提供：

- 带 `📐` 图标的侧边栏入口与独立 Layout 面板。
- 基于 NodeAligner 的 12 个命令：六种对齐、水平／垂直分布、最大／最小等宽、最大／最小等高。
- 可拖动的悬浮工具条，支持驻留与选中节点时显示。
- Top toolbar 模式，提供八个高频对齐／分布命令。
- D 区命令图标尺寸滑块，范围 18px–25px，并在本地保存。
- 中英文标签、提示、禁用状态，以及独立的隐藏／恢复控制。
- 不覆盖 ComfyUI 实际 `selected_nodes` 属性的 NodeAligner 兼容选区外观层。

项目初始阶段以 NodeAligner 的 GPL-3.0 实现作为兼容基线。经过持续迁移，当前 UI、Provider、几何计算和部分命令路径已经逐步由 Layout 自有模块负责；仍保留的兼容桥和直接迁移部分，继续作为稳定行为边界与回退路径。后续会以测试结果为依据继续替换，不在未验证前破坏已经稳定的排版行为。来源与许可证记录见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。

## 产品方向

Layout 负责节点排版语义与模块内容；WorkspaceKit 负责停靠、标签组合、面板生命周期、设置聚合和工作区保存。无论独立运行还是集成运行，都必须复用同一份 Layout 的 B/C/D 内容，不能维护两套独立面板实现。

从用户角度看，Layout 面板由三块内容组成：

- **标题与状态区**：显示“排版”、当前选区状态和操作反馈；
- **控制区**：调整命令图标大小，选择浮动工具条、随选区显示或顶部工具栏等显示方式；
- **命令内容区**：显示 12 个排版命令，以及未来的 Reference、固定间距和自动布局功能。

在代码中，这三块分别称为 B（Header / Context）、C（Controls）和 D（Content）。Layout 负责填充这三个标签页内容插槽；外层标签导航、停靠、面板生命周期和工作区保存由宿主负责。

详细方案见：[WorkspaceKit 集成与双宿主方案](docs/WORKSPACEKIT_INTEGRATION.zh-CN.md)。

## 当前与未来入口

| 入口／能力 | 状态 |
|---|---|
| 独立侧边栏面板 | 本地可用 |
| 悬浮工具条 | 本地可用 |
| ComfyUI 顶部工具栏 | 本地可用 |
| WorkspaceKit 承载的 Layout 标签 | 本地可用；启用合并后自动由 WorkspaceKit 承载 |
| WorkspaceKit UI Template | 合并模式优先使用宿主当前 Template；独立模式使用随 Layout 发布的 Vendor 回退 |
| Reference／关键节点／固定间距 | 已规划 |
| 环形菜单／自动布局 | 已规划 |

## 安装

遵循 ComfyUI 标准自定义节点目录安装：

```bash
cd ComfyUI/custom_nodes
git clone https://github.com/ZiYao00/ComfyUI-WorkspaceKit-Layout.git
```

安装后重启 ComfyUI。

如需获得完整的 WorkspaceKit 家族体验，建议同时安装 [ComfyUI-WorkspaceKit](https://github.com/ZiYao00/ComfyUI-WorkspaceKit)。Layout 独立安装时仍可正常使用；安装兼容的 WorkspaceKit 后，它会自动作为 `📐 排版` 标签被承载，不会保留重复的主侧边栏入口。

### UI Template 兼容规则

- 独立模式下，Layout 使用仓库内随版本发布的 Vendor UI Template；
- 合并模式下，Layout 优先使用 WorkspaceKit 当前公开的 UI Template；
- 同一 Template 大版本内允许小版本兼容，不要求每次小版本号完全一致；
- 如果 WorkspaceKit 不存在、接口不兼容或无法提供所需能力，Layout 自动回退到自己的 Vendor UI；
- Layout 不读取 WorkspaceKit 私有文件、私有 DOM 或内部状态，只通过公开 Provider API 与 UI Template 能力协作。

## 当前限制

- 当前是早期公开 Alpha。请优先在复制的工作流或测试 ComfyUI 包中验证。
- 12 个基础对齐、分布和尺寸命令已可用；Reference、关键节点、固定间距、环形菜单和自动布局仍在规划中。
- 已在测试包验收 WorkspaceKit 承载模式与关闭集成后的独立模式；真正只安装 Layout 的 Vendor 视觉验收仍是明确的后续验证项。
- Layout 设置 Provider 目前只保留公开接口，尚未提供虚假的空设置面板；真实设置会在对应功能完成后再接入。

## 文档

- [文档索引](docs/README.md)
- [产品需求](docs/PRODUCT_REQUIREMENTS.md)
- [架构说明](docs/ARCHITECTURE.md)
- [WorkspaceKit 集成与双宿主方案](docs/WORKSPACEKIT_INTEGRATION.zh-CN.md)
- [实施标准](docs/IMPLEMENTATION_STANDARD.md)
- [中文路线图](ROADMAP.zh-CN.md)
- [English Roadmap](ROADMAP.md)
- [第三方通知](THIRD_PARTY_NOTICES.md)

## 许可证与来源记录

仓库采用 GPL-3.0。NodeAligner 是获准的 GPL-3.0 代码基线；复制或改造的代码必须保留来源记录。ComfyUI-Align 与 ComfyUI-AlignLayout 在获得兼容许可前仅用于研究。详见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
