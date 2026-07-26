# ComfyUI-WorkspaceKit-Layout

[English](README.md) | 中文说明

WorkspaceKit Layout 是一个本地优先的 ComfyUI 节点对齐与排版插件。它可独立运行；安装兼容的 `ComfyUI-WorkspaceKit` 后，会自动作为 WorkspaceKit 内的 Layout 标签页运行，且不会保留重复的主侧边栏入口。

> 当前状态：**公开 Alpha，0.1.0a0**。它可用于聚焦测试，但不是稳定版本，也不承诺兼容所有 ComfyUI 安装环境。测试前请备份重要工作流。

## 当前本地基线

当前本地版本已经提供：

- 带 `📐` 图标的侧边栏入口与独立 Layout 面板。
- 基于 NodeAligner 的 12 个命令：六种对齐、水平／垂直分布、最大／最小等宽、最大／最小等高。
- 可拖动的悬浮工具条，支持驻留与选中节点时显示。
- Top toolbar 模式，提供八个高频对齐／分布命令。
- D 区命令图标尺寸滑块，范围 18px–25px，并在本地保存。
- 中英文标签、提示、禁用状态，以及独立的隐藏／恢复控制。
- 不覆盖 ComfyUI 实际 `selected_nodes` 属性的 NodeAligner 兼容选区外观层。

当前排版行为来自复制的 GPL-3.0 NodeAligner 基线。新的 UI 入口会转发给这套已经验证的基线；在每项行为拥有可测试的 Layout 核心替代实现之前，这是刻意保留的过渡方式。

## 产品方向

Layout 负责节点排版语义与模块内容；WorkspaceKit 负责停靠、标签组合、面板生命周期、设置聚合和工作区保存。无论独立运行还是集成运行，都必须复用同一份 Layout 的 B/C/D 内容，不能维护两套独立面板实现。

详细方案见：[WorkspaceKit 集成与双宿主方案](docs/WORKSPACEKIT_INTEGRATION.md)。

## 当前与未来入口

| 入口／能力 | 状态 |
|---|---|
| 独立侧边栏面板 | 本地可用 |
| 悬浮工具条 | 本地可用 |
| ComfyUI 顶部工具栏 | 本地可用 |
| WorkspaceKit 承载的 Layout 标签 | 本地可用；启用合并后自动由 WorkspaceKit 承载 |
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

## 当前限制

- 当前是早期公开 Alpha。请优先在复制的工作流或测试 ComfyUI 包中验证。
- 12 个基础对齐、分布和尺寸命令已可用；Reference、关键节点、固定间距、环形菜单和自动布局仍在规划中。
- 已在测试包验收 WorkspaceKit 承载模式与关闭集成后的独立模式；真正只安装 Layout 的 Vendor 视觉验收仍是明确的后续验证项。

## 文档

- [文档索引](docs/README.md)
- [产品需求](docs/PRODUCT_REQUIREMENTS.md)
- [架构说明](docs/ARCHITECTURE.md)
- [WorkspaceKit 集成与双宿主方案](docs/WORKSPACEKIT_INTEGRATION.md)
- [实施标准](docs/IMPLEMENTATION_STANDARD.md)
- [路线图](ROADMAP.md)
- [第三方通知](THIRD_PARTY_NOTICES.md)

## 许可证与来源记录

仓库采用 GPL-3.0。NodeAligner 是获准的 GPL-3.0 代码基线；复制或改造的代码必须保留来源记录。ComfyUI-Align 与 ComfyUI-AlignLayout 在获得兼容许可前仅用于研究。详见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
