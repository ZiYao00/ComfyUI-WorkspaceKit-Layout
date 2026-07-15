# WorkspaceKit Layout Architecture

## Target structure

```text
ComfyUI-WorkspaceKit-Layout
├── __init__.py
├── web
│   ├── main.js
│   ├── core
│   │   ├── layout-engine.js
│   │   ├── layout-strategies.js
│   │   ├── selection-service.js
│   │   ├── geometry-service.js
│   │   ├── command-registry.js
│   │   └── undo-adapter.js
│   ├── integrations
│   │   ├── comfyui-adapter.js
│   │   └── workspacekit-adapter.js
│   ├── ui
│   │   ├── layout-panel.js
│   │   ├── selection-toolbox.js
│   │   ├── key-node-indicator.js
│   │   └── standalone-panel-host.js
│   ├── settings
│   │   └── settings.js
│   └── styles
│       ├── tokens.css
│       └── panel.css
└── tests
    ├── layout-engine.test.js
    ├── geometry-service.test.js
    ├── selection-service.test.js
    └── integration.test.js
```

The exact test runner and module layout should be selected after auditing the existing local development environment and current ComfyUI frontend conventions. The layer boundaries are required even if filenames differ.

## Layout Engine

The Layout Engine accepts normalized immutable items and returns a change set. It does not access the DOM, `window`, ComfyUI, LiteGraph, localStorage, or undo state.

Example input:

```js
{
  items: [
    { id: "1", x: 100, y: 200, width: 240, height: 120, locked: false },
  ],
  operation: "align-left",
  reference: { type: "selection" },
  spacing: 32,
  options: { keepEndpoints: true },
}
```

Example output:

```js
{
  changes: [
    {
      id: "1",
      from: { x: 100, y: 200, width: 240, height: 120 },
      to: { x: 80, y: 200, width: 240, height: 120 },
    },
  ],
}
```

The engine must define ordering, tie-breaking, fractional values, locked items, key-node behavior, empty input, and unsupported operations.

## Geometry Service

The Geometry Service translates ComfyUI items into normalized bounds and applies validated positions and sizes through the adapter.

Required concepts:

```text
visual bounds
logical bounds
position
size
collapsed state
group bounds
reroute bounds
```

The engine never reads raw ComfyUI fields directly.

## Selection Service

Owns supported selected items, geometric order, last-selection information when reliable, key-node state, and selection-change cleanup. It must not assume that enumeration order equals user selection order.

## Command Registry

Defines stable command ids such as:

```text
workspacekit.layout.align.left
workspacekit.layout.align.centerX
workspacekit.layout.align.right
workspacekit.layout.align.top
workspacekit.layout.align.centerY
workspacekit.layout.align.bottom
workspacekit.layout.distribute.horizontal
workspacekit.layout.distribute.vertical
workspacekit.layout.spacing.horizontal
workspacekit.layout.spacing.vertical
workspacekit.layout.size.equalWidth
workspacekit.layout.size.equalHeight
workspacekit.layout.size.equalBoth
```

The full panel, Selection Toolbox, keybindings, and future radial menu call these commands rather than implementing behavior themselves.

## Undo Adapter

The Undo Adapter receives the complete calculated change set, validates the current item state, applies changes atomically, requests one redraw, and creates one undo record. When atomic application is not possible with the current API, the adapter must document the limitation and avoid partial mutation.

## ComfyUI Adapter

Contains all access to:

- Current selection.
- Node geometry.
- Position and size mutation.
- Canvas redraw.
- Undo and redo APIs.
- Commands and keybindings.
- Selection Toolbox.
- Sidebar or panel registration.
- Settings and toast messages.

Any unavoidable monkey patch must be minimal, guarded against duplicate application, reversible, documented, and safe to disable.

## WorkspaceKit Adapter

Integration sequence:

1. Check for `window.WorkspaceKit`.
2. Verify compatible `apiVersion`.
3. Register the full panel.
4. If the API is absent, listen for `workspacekit:ready`.
5. If registration never becomes available, use standalone mode.
6. Prevent duplicate panel instances.
7. Unregister and clean listeners when disposed.

The adapter does not access WorkspaceKit private state.

## Failure policy

- Fewer than required items: disable or explain; do not mutate.
- Unsupported items: skip safely and report count.
- Invalid numeric input: preserve the previous valid value and show feedback.
- Calculation failure: apply no changes.
- Adapter incompatibility: disable the affected surface and keep other commands available.
- WorkspaceKit missing: use standalone mode without an error.
- Persisted settings invalid: restore documented defaults.

## Testing

Pure calculations require exhaustive unit tests. Integration tests cover commands, selection normalization, either plugin load order, duplicate prevention, invalid settings, unsupported items, and one-step undo. Manual testing records ComfyUI version, frontend version, browser, OS, Nodes 2.0 state, theme, scaling, and relevant extensions.
