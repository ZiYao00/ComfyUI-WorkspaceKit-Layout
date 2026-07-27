# WorkspaceKit 集成与双宿主说明

状态：双宿主集成和 UI Template 统一已经完成测试包验收；真实 Layout 设置贡献仍待对应功能完成后接入。

## 1. 两种运行模式

### 独立模式

只有 Layout 时：

- Layout 注册自己的 ComfyUI 侧边栏入口；
- Layout 创建外层面板和生命周期；
- Layout 使用随插件发布的 Vendor UI Template；
- 用户仍然可以使用标题、控制区和 12 个排版命令。

### WorkspaceKit 合并模式

同时安装兼容的 WorkspaceKit 时：

- WorkspaceKit 创建外层标签和面板宿主；
- Layout 注册为 `workspacekit.layout` Provider；
- WorkspaceKit 显示本地化的 `📐 排版` / `📐 Layout` 标签；
- Layout 的标题与状态区、控制区、命令内容区仍由 Layout 自己填充；
- 成功合并后不会保留重复的主侧边栏入口。

两种模式使用同一份 Layout 内容实现，不维护两套独立 UI。

## 2. UI Template 版本规则

UI 来源按以下顺序确定：

1. 合并模式优先使用 WorkspaceKit 当前公开的 UI Template；
2. 独立模式使用 Layout 自带的 Vendor UI；
3. WorkspaceKit 不存在、接口不兼容或能力不足时，Layout 回退到 Vendor UI；
4. 同一 Template 大版本内允许小版本兼容；
5. 如果未来出现不兼容的大版本，必须通过适配器或 Vendor 回退保证 Layout 仍能启动。

Layout 不复制 WorkspaceKit 私有文件，也不访问 WorkspaceKit 私有 DOM 或内部状态。

## 3. 公开 Provider API

WorkspaceKit 提供版本化的公开注册接口：

```js
window.WorkspaceKitPanelAPI = {
  version: 1,
  register(provider),
  unregister(providerId),
};
```

Layout Provider 的基本形状：

```js
{
  apiVersion: 1,
  id: "workspacekit.layout",
  title: "WorkspaceKit Layout",
  icon: "📐",
  render({ headerHost, contextHost, contentHost, app, translate }) {
    // 将 Layout 内容渲染到宿主提供的标签页插槽。
    // 返回 dispose()，用于移除事件监听器和 Layout 创建的 DOM。
  },
}
```

Provider 只接收公开上下文。WorkspaceKit 负责标签、宿主 DOM、面板生命周期、停靠和持久化；Layout 负责排版语义、命令、选择、几何计算和兼容层。

## 4. 加载顺序与重复入口

插件加载顺序不可靠，因此不能使用固定延时猜测集成是否完成。

```text
Layout 先加载
  Layout 记录 Provider → WorkspaceKit 发布 API → 扫描并承载 Provider

WorkspaceKit 先加载
  WorkspaceKit 先发布 API → Layout 加载 → 直接注册 Provider
```

成功承载后，Layout 通过官方侧边栏移除接口清理独立回退入口；如果 API 缺失、被拒绝或版本不兼容，则保留独立入口。目标是启动后始终只有一个主要 Layout 入口。

## 5. 设置边界

当前 Layout 设置贡献只保留公开接口，不创建空的设置弹窗。真实设置完成后：

- 独立模式由 Layout 提供设置入口；
- 合并模式由 WorkspaceKit 聚合设置定义；
- 两种模式使用同一份设置定义和默认值。

## 6. 开发与验收要求

- 不改变 NodeAligner 兼容桥、选择服务和已验证命令语义，除非该批次有独立测试依据；
- 每次修改前创建备份；
- 运行 JavaScript 语法检查、模块契约测试和 Vendor 导出验证；
- 在测试包分别验证独立模式、合并模式、两种加载顺序和无重复入口；
- 检查浏览器控制台，不把自动化浏览器无法触发的事件误报为已验收；
- 如果同一批次两到三次有证据的修复仍不能稳定，恢复上一份备份。
