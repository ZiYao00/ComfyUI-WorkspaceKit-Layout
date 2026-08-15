# WorkspaceKit Layout Roadmap

## Current accepted baseline

- The first twelve commands are available from the Layout panel; the first eight are also available from the top toolbar.
- Layout works standalone and, when a compatible WorkspaceKit is installed, as one localized `📐 排版` / `📐 Layout` WorkspaceKit tab.
- The eight position commands use actual visual bounds, including mixed expanded and collapsed-node selections. Equal-size commands deliberately retain saved-size semantics.
- Fresh installations default to the compact Top toolbar presentation. Existing saved presentation choices are preserved.
- Panel UI Template v1.2.1 now uses the same WorkspaceKit product header,
  compact control band, and slot spacing in hosted and standalone placement.
- The initial NodeAligner baseline is being progressively replaced by tested
  Layout-owned UI, Provider, geometry, and command-path modules; the remaining
  compatibility bridge is retained until an equivalent replacement passes its
  characterization tests.
- A compatible installed WorkspaceKit automatically supplies its newer UI
  Template; Layout falls back to its generated Vendor copy when unavailable or
  incompatible. Layout-only Vendor visual acceptance remains a release gate.

## Next implementation priorities

1. Complete the Layout-only Vendor and theme visual acceptance matrix.
2. Add real settings only when they change behaviour: default presentation,
   reset command size, and later layout preferences.
3. Establish the ComfyUI / frontend / WorkspaceKit compatibility matrix and
   keep a safe Vendor fallback for unsupported hosts.
4. Extend Geometry and Selection services to treat a WorkspaceKit group as one
   movable layout target without moving only its frame.
5. Add automatic graph layout as a separately previewable, one-undo operation
   based on connection direction.
6. Add named combination presets such as equal maximum size plus
   alignment/distribution; presets must run as one geometry transaction and one
   undo step.

The execution order is fixed as follows:

```text
Layout-only Vendor visual acceptance
→ real settings
→ compatibility matrix
→ WorkspaceKit group layout
→ automatic layout
→ combination commands
```

Radial-menu work remains a recorded future surface until the presentation-mode
registry and the preceding acceptance gates are complete.

## Phase 0 — Research and audit

- Review current ComfyUI frontend extension APIs.
- Audit ComfyUI-Align, ComfyUI-NodeAligner, and ComfyUI-AlignLayout interactions and licenses.
- Document current node, collapsed-node, group, reroute, and Nodes 2.0 geometry behavior.
- Decide the first supported ComfyUI and frontend version range.

## Phase 1 — NodeAligner compatibility baseline

- Record the approved upstream commit, exact copied paths, GPL notices, and modification scope.
- Restore its toolbar, temporary/permanent mode, six alignments, two distributions, and equal width/height with the smallest viable integration.
- Record actual behavior for empty, single, two-item, multi-item, different-size, and negative-coordinate selections.
- Establish characterization tests before replacing any responsibility.

## Phase 2 — Progressive core extraction

- Define immutable layout input and change-set output.
- Extract Selection Service, Geometry Service, operation modules, Command Registry, and Undo Adapter one layer at a time.
- Preserve the NodeAligner baseline behavior until a replacement has matching tested results.
- Add pure tests for every extracted calculation and decide intentional semantic changes explicitly.

## Phase 3 — ComfyUI adapter and commands

- Normalize selection and geometry.
- Apply one atomic change set.
- Integrate one-step undo and redo.
- Register official commands and settings.
- Add clear unsupported-selection messages.

## Phase 4 — Standalone UI

- Baseline complete: full Layout panel uses the generated WorkspaceKit UI
  Template Vendor runtime when WorkspaceKit is absent.
- Add compact Selection Toolbox actions.
- Add key-node indication.
- Support dark and light themes.
- Verify keyboard, focus, tooltip, disabled, and error states.

## Phase 5 — WorkspaceKit integration

- Baseline complete: register through the versioned public Panel API, support
  either plugin load order, avoid duplicate full-panel instances, and fall back
  to standalone mode when integration is unavailable.
- Maintain the versioned UI Template compatibility boundary so a compatible
  newer WorkspaceKit automatically supplies the current product UI.

## Phase 6 — Professional panel workflow

- Page-level floating panel.
- Docking through WorkspaceKit.
- Panel tabs, resize, collapse, and persisted position.
- User-configurable command surfaces.

## Phase 7 — Advanced layout

- Radial menu.
- Smart guides and equal-gap hints.
- Snapping thresholds and temporary bypass modifier.
- Group, reroute, and mixed-selection support.
- Previewable automatic graph layout.

## Release gates

A public beta requires reliable core operations, one-step undo, standalone mode, optional WorkspaceKit integration, unit tests, tested compatibility metadata, screenshots, installation instructions, and a completed third-party license audit.
