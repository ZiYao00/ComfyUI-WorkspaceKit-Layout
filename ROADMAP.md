# WorkspaceKit Layout Roadmap

## Phase 0 — Research and audit

- Review current ComfyUI frontend extension APIs.
- Audit ComfyUI-Align, ComfyUI-NodeAligner, and ComfyUI-AlignLayout interactions and licenses.
- Document current node, collapsed-node, group, reroute, and Nodes 2.0 geometry behavior.
- Decide the first supported ComfyUI and frontend version range.

## Phase 1 — Pure layout engine

- Define immutable layout input and change-set output.
- Implement six alignment operations.
- Implement horizontal and vertical distribution.
- Implement numeric spacing.
- Implement equal width, equal height, and equal size.
- Add selection-bounds and key-node reference strategies.
- Add unit tests for edge cases and ordering rules.

## Phase 2 — ComfyUI adapter and commands

- Normalize selection and geometry.
- Apply one atomic change set.
- Integrate one-step undo and redo.
- Register official commands and settings.
- Add clear unsupported-selection messages.

## Phase 3 — Standalone UI

- Build the full layout panel.
- Add compact Selection Toolbox actions.
- Add key-node indication.
- Support dark and light themes.
- Verify keyboard, focus, tooltip, disabled, and error states.

## Phase 4 — WorkspaceKit integration

- Register through the versioned public panel API.
- Support either plugin load order.
- Avoid duplicate full-panel instances.
- Fall back to standalone mode when integration is unavailable.

## Phase 5 — Professional panel workflow

- Page-level floating panel.
- Docking through WorkspaceKit.
- Panel tabs, resize, collapse, and persisted position.
- User-configurable command surfaces.

## Phase 6 — Advanced layout

- Radial menu.
- Smart guides and equal-gap hints.
- Snapping thresholds and temporary bypass modifier.
- Group, reroute, and mixed-selection support.
- Previewable automatic graph layout.

## Release gates

A public beta requires reliable core operations, one-step undo, standalone mode, optional WorkspaceKit integration, unit tests, tested compatibility metadata, screenshots, installation instructions, and a completed third-party license audit.
