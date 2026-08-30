# WK Layout (ComfyUI-WorkspaceKit-Layout)

English | [中文说明](README.zh-CN.md)

> ⚠️ **Archived repository.** Independent development has moved to [ComfyUI-WorkspaceKit](https://github.com/ZiYao00/ComfyUI-WorkspaceKit). This repository is retained as a read-only historical snapshot; use the main WorkspaceKit repository for future updates.

WK Layout is the layout module of the **WK Suite**: a local-first ComfyUI extension for node alignment and layout. It works as a useful standalone tool and, when a compatible `ComfyUI-WorkspaceKit` is installed, automatically becomes a hosted Layout tab without a duplicate primary sidebar entry.

> Historical status at archival: **public alpha, 0.1.0a0**. It is retained for reference only and is not a compatibility promise for every ComfyUI installation.

## Current implementation baseline

The current local build provides:

- A `📐` sidebar entry and a standalone Layout panel.
- Twelve NodeAligner-baseline commands: six alignments, horizontal/vertical distribution, maximum/minimum equal width, and maximum/minimum equal height.
- A draggable floating toolbar with Pinned and Show-on-selection behavior.
- An optional Top toolbar mode containing the eight frequent alignment/distribution commands.
- A panel display-density slider for the command grid (18px–25px, persisted locally).
- Chinese and English labels, tooltips, disabled states, and an independent hide/restore control.
- A compatibility facade that reads legacy selection data without overwriting ComfyUI's real `selected_nodes` property.

The project initially used the NodeAligner GPL-3.0 implementation as a compatibility baseline. Through continued migration, the current UI, Provider, geometry calculations, and parts of the command path are now owned by Layout modules. The remaining compatibility bridge and directly migrated behavior are retained as stable boundaries and fallback paths. Further replacement will follow test evidence rather than risk a broad unverified rewrite. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for provenance and licensing.

## Product direction

Layout owns node-layout semantics and module content. WorkspaceKit owns docking, tab composition, panel lifecycle, settings aggregation, and workspace persistence. The same Layout content must be usable in both hosts; the project must not maintain two independently implemented panels.

From a user's perspective, the Layout panel has three content areas:

- **Title and status area**: shows Layout, the current selection status, and feedback;
- **Control area**: changes command-icon size and selects pinned floating, on-selection, or top-toolbar presentation;
- **Command content area**: contains the twelve layout commands and future Reference, fixed-spacing, and automatic-layout features.

In code these are the B (Header / Context), C (Controls), and D (Content) slots. Layout fills those tab-scoped slots; the host owns the outer tab navigation, docking, panel lifecycle, and workspace persistence.

The detailed, normative integration proposal is [WorkspaceKit Integration and Dual-Host Plan](docs/WORKSPACEKIT_INTEGRATION.md).

## Current and future surfaces

| Surface | Current state |
|---|---|
| Standalone sidebar panel | Available locally |
| Floating toolbar | Available locally |
| ComfyUI Top toolbar | Available locally |
| WorkspaceKit hosted tab | Available locally; automatic Provider claim when integration is enabled |
| Reference / key node / fixed spacing | Planned |
| Radial menu / automatic layout | Planned |

## Installation

Use the standard ComfyUI custom-node layout:

```bash
cd ComfyUI/custom_nodes
git clone https://github.com/ZiYao00/ComfyUI-WorkspaceKit-Layout.git
```

Restart ComfyUI after installation.

For the best WorkspaceKit-family experience, install [ComfyUI-WorkspaceKit](https://github.com/ZiYao00/ComfyUI-WorkspaceKit) as well. Layout remains usable by itself; with a compatible WorkspaceKit installation it is automatically hosted as the `📐 Layout` tab instead of showing a duplicate primary sidebar entry.

### UI Template compatibility

- Standalone Layout uses the Vendor UI Template shipped with its own release.
- Hosted Layout prefers the current public UI Template supplied by WorkspaceKit.
- Minor versions within the same Template major are compatible; an exact minor match is not required.
- If WorkspaceKit is absent, incompatible, or cannot provide the required capabilities, Layout safely falls back to its bundled Vendor UI.
- Layout never reads WorkspaceKit private files, private DOM, or internal state; cooperation happens through the public Provider API and UI Template capabilities.

## Current limitations

- This is an early public alpha. Test it first on copied workflows or a test ComfyUI package.
- The twelve baseline alignment and sizing commands are available; Reference, key-node, fixed-spacing, radial-menu, and automatic-layout features remain planned.
- Hosted and integration-disabled standalone modes have been accepted in the test package. A fully isolated Layout-only Vendor visual run remains an explicit follow-up validation item.
- The Layout settings Provider is currently only a public extension point; no empty settings dialog is presented until a setting has real behavior.

## Documentation

- [Documentation map](docs/README.md)
- [Product requirements](docs/PRODUCT_REQUIREMENTS.md)
- [Architecture](docs/ARCHITECTURE.md)
- [WorkspaceKit integration and dual-host plan](docs/WORKSPACEKIT_INTEGRATION.md)
- [Chinese dual-host explanation](docs/WORKSPACEKIT_INTEGRATION.zh-CN.md)
- [Implementation standard](docs/IMPLEMENTATION_STANDARD.md)
- [Roadmap](ROADMAP.md) · [中文路线图](ROADMAP.zh-CN.md)
- [Third-party notices](THIRD_PARTY_NOTICES.md)

## License and source provenance

This repository uses GPL-3.0. NodeAligner was the approved initial GPL-3.0 implementation baseline; progressively migrated or adapted code must retain its provenance record. ComfyUI-Align and ComfyUI-AlignLayout are research-only unless compatible permission is obtained. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
