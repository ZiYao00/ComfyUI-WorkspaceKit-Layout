# WorkspaceKit Layout Product Requirements

Version: 1.0  
Date: 2026-07-15

## Product definition

WorkspaceKit Layout is an independent ComfyUI extension for professional node alignment and layout. It belongs to the WorkspaceKit family but must remain fully usable without the main WorkspaceKit plugin.

## Inspiration

The interaction direction comes from long-term professional use of Adobe Photoshop and Illustrator, where alignment is supported by clear reference modes, key objects, numeric spacing, compact contextual controls, shortcuts, smart guides, and flexible panels.

Existing ComfyUI alignment extensions provide useful examples of full panels, floating toolbars, radial menus, stretching, distribution, and automatic layout. This project studies all three projects, but only NodeAligner is an approved GPL-3.0 code baseline. The first version restores its observable behavior before progressively extracting the target architecture; ComfyUI-Align and AlignLayout remain research-only without permission.

## MVP operations

### Alignment

- Left.
- Horizontal center.
- Right.
- Top.
- Vertical center.
- Bottom.

### Distribution

- Horizontal distribution.
- Vertical distribution.
- Keep first and last geometrically ordered items fixed.
- Disable distribution when fewer than three supported items are selected.

### Numeric spacing

- Horizontal fixed gap.
- Vertical fixed gap.
- Geometric ordering rather than arbitrary selection ordering.
- Zero gap supported.
- Negative spacing disabled by default until overlap behavior is designed.

### Sizing

- Equal width.
- Equal height.
- Equal size.
- Match key-node width, height, or size.

### Reference modes

MVP:

- Selection bounds.
- Key node.

Later:

- Group bounds.
- Canvas viewport.
- Workflow bounds.
- Custom guides.

### Key node

- A reliable selection interaction must identify one selected node as the key node.
- The key node does not move during key-node alignment.
- The UI shows a clear key-node indicator.
- The key node clears when it is no longer selected.
- When no key node exists, commands use the documented fallback reference.

## Object support priority

1. Normal nodes.
2. Collapsed nodes.
3. Groups.
4. Reroutes.
5. Mixed selections.
6. Subgraph contents.

Only normal nodes are required for the first implementation. Unsupported items must be skipped safely and reported; they must not be treated as normal nodes by assumption.

## Undo and atomicity

- One batch command creates one undo entry.
- Undo restores every changed position and size.
- Redo reapplies the complete change set.
- A calculation or validation failure applies no partial changes.
- Layout calculation happens before mutation.

## User-interface surfaces

### Full panel

Contains reference mode, key-node controls, six alignment buttons, distribution, numeric gaps, size operations, and relevant options. Buttons must have tooltips, disabled states, keyboard focus, and visible error feedback.

### Selection Toolbox

Shows only the most frequent operations when two or more supported nodes are selected. Less frequent commands remain in a compact More entry or the full panel. Users can disable the integration.

### Commands and keybindings

All actions register as official commands. Default shortcuts should be minimal and non-conflicting. Every user-interface surface calls the same command implementation.

### Standalone mode

When WorkspaceKit is missing, Layout provides an official sidebar entry or a lightweight standalone panel host.

### WorkspaceKit integration mode

When a compatible WorkspaceKit API exists, Layout registers its full panel there and avoids a duplicate default panel. Either plugin load order must work.

## Architecture requirements

- Layout Engine is pure calculation.
- Geometry Service normalizes bounds and mutations.
- Selection Service owns supported items, geometric order, and key-node state.
- Command Registry is the single source of operations.
- Undo Adapter applies one atomic change set.
- ComfyUI Adapter contains all ComfyUI and LiteGraph access.
- WorkspaceKit Adapter uses only the versioned public API.
- UI modules contain no layout algorithms.

## Later capabilities

- Radial command menu.
- Smart guides.
- Equal-gap hints and distance labels.
- Snapping with configurable threshold.
- Temporary modifier to bypass snapping.
- Group and reroute geometry.
- Selection-only automatic graph layout with preview.
- Docking, tab grouping, and workspace presets supplied through WorkspaceKit.

## Completion criteria

The MVP is complete only when core operations are unit-tested, work on the supported ComfyUI frontend range, use one undo step, provide standalone UI and official commands, integrate optionally with WorkspaceKit, avoid duplicate panels, degrade safely, include installation and usage documentation, and pass a third-party license audit.
