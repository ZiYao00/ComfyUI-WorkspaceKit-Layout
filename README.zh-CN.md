# ComfyUI-WorkspaceKit-Layout

[English](README.md) | 中文说明

WorkspaceKit Layout 是一个面向 ComfyUI 节点画布的专业对齐与排版插件。它参考桌面设计软件的工作方式，重点解决明确的对齐基准、关键节点、数值间距、紧凑快捷工具、统一命令和可选工作区集成。

> 当前状态：**仓库基础骨架 / pre-alpha**。插件已经具备可被 ComfyUI 加载的基础结构，但对齐命令和用户界面尚未正式实现。

## 为什么要做这个项目

现有 ComfyUI 对齐插件已经验证了完整面板、浮动工具栏、环形菜单、分布和自动布局等方向的价值。仍然可以继续优化的部分，是建立一套可维护的布局核心，并让同一批命令通过不同专业入口调用。

WorkspaceKit Layout 不只是增加一排孤立的对齐按钮，它的目标是：

- 提供可靠的对齐、分布、间距和尺寸操作。
- 明确区分选区边界与关键节点基准。
- 完整面板、Selection Toolbox、快捷键和未来环形菜单共用同一套命令。
- 每次批量操作只产生一次撤销记录。
- 遇到不支持的选区时安全跳过并提示。
- 可以独立安装。
- 安装 `ComfyUI-WorkspaceKit` 后自动进行可选集成。

## MVP 计划

- 左对齐、水平居中、右对齐、顶对齐、垂直居中和底对齐。
- 水平与垂直分布。
- 水平与垂直数值间距。
- 等宽、等高和等尺寸。
- 关键节点对齐。
- 完整排版面板。
- ComfyUI 官方命令与可选 Selection Toolbox 操作。
- 独立模式与 WorkspaceKit 集成模式。
- 可单元测试的布局计算。

## 与 WorkspaceKit 的关系

两个仓库彼此独立：

- 只安装 WorkspaceKit Layout，也能使用独立的 ComfyUI 入口。
- 同时安装两个插件时，Layout 面板自动注册到 WorkspaceKit。
- 禁用任意一个插件，都不能导致另一个插件失效。

WorkspaceKit Layout 不会导入 WorkspaceKit 的私有模块。集成只依赖小型、版本化的公开接口；接口不存在或不兼容时自动回退。

## 安装

当前仓库尚未面向普通用户发布。后续开发安装方式遵循标准 ComfyUI 自定义节点结构：

```bash
cd ComfyUI/custom_nodes
git clone https://github.com/ZiYao00/ComfyUI-WorkspaceKit-Layout.git
```

安装后重启 ComfyUI。

## 开发前阅读

- [产品需求](docs/PRODUCT_REQUIREMENTS.md)
- [架构说明](docs/ARCHITECTURE.md)
- [路线图](ROADMAP.md)
- [贡献说明](CONTRIBUTING.md)
- [Codex / Agent 规则](AGENTS.md)

## 灵感与致谢

产品和交互研究可能参考：

- ComfyUI-Align
- ComfyUI-NodeAligner
- ComfyUI-AlignLayout
- Adobe Photoshop 与 Illustrator 的对齐和面板工作方式
- ComfyUI 官方前端扩展 API

当前仓库基础骨架没有包含上述对齐插件的实现代码。后续如复制或改造第三方代码，必须在 `THIRD_PARTY_NOTICES.md` 中记录来源、commit、范围、修改和许可证。

## 许可证

MIT License。第三方代码继续遵守其原始许可证。
