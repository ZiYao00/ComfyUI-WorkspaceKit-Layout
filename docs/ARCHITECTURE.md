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

## Migration topology

The tree above is the target, not permission to rewrite the first version from scratch. The first implementation starts with a compatibility-owned NodeAligner baseline, preserving the fixed upstream behavior and provenance. Only after characterization tests exist may one responsibility at a time move from that baseline into `selection-service`, `geometry-service`, operation modules, `command-registry`, or `undo-adapter`.

The compatibility baseline remains an explicit boundary during migration. New UI surfaces call the baseline operation until its replacement has identical tested behavior; they must not create a parallel, independently implemented algorithm.

### Current migration status — 2026-07-24

The current implementation is deliberately between the baseline and target
architecture. It must be described accurately:

| Responsibility | Current owner | Migration state |
| --- | --- | --- |
| Supported modern-node selection | `web/core/selection-service.js` | Layout-owned adapter; it exposes a stable node list to all current command surfaces. |
| Visual/logical node bounds | `web/core/geometry-service.js` | Layout-owned. The six alignments and two distributions use its measured visual bounds, including collapsed nodes. |
| Position-command invocation and node mutation | `web/legacy/nodealigner/node_info.js` | GPL-derived compatibility shell. It calls Geometry Service for calculation, then still applies direct legacy node mutations. |
| Equal maximum/minimum width and height | `web/legacy/nodealigner/node_info.js` | Still fully baseline behavior; saved size, not collapsed visual size, is the intended current semantic. |
| Stable command IDs and entry-point routing | `web/core/legacy-command-registry.js` | Layout-owned registry, but it forwards execution to legacy toolbar buttons. |
| Panel, Top toolbar, standalone/WorkspaceKit hosts, localization | Layout UI and adapters | Layout-owned/adapted WorkspaceKit presentation infrastructure; no NodeAligner operation algorithm is duplicated there. |
| Atomic change-set and independent Undo Adapter | Not yet extracted | The compatibility bridge brackets the legacy mutation in ComfyUI's change tracker; a direct Layout operation pipeline has not yet replaced it. |

Therefore the eight position commands have migrated their geometry calculation,
but have **not** fully migrated their execution pipeline. A command is only
considered independent of NodeAligner after it no longer invokes a legacy
toolbar button or legacy mutation method and has matching behavior, undo, and
real-canvas tests.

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

The approved dual-host lifecycle, Provider contract, load-order protocol, duplicate-panel policy, settings ownership, and test matrix are defined in [WorkspaceKit Integration and Dual-Host Plan](WORKSPACEKIT_INTEGRATION.md). This section is intentionally a boundary rather than a second API specification.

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
