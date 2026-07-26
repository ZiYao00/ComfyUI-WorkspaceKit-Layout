# ComfyUI-WorkspaceKit-Layout

English | [中文说明](README.zh-CN.md)

WorkspaceKit Layout is a local-first ComfyUI extension for node alignment and layout. It works as a useful standalone tool and, when a compatible `ComfyUI-WorkspaceKit` is installed, automatically becomes a hosted Layout tab without a duplicate primary sidebar entry.

> Current status: **public alpha, 0.1.0a0**. It is usable for focused testing, but it is not a stable release or a compatibility promise for every ComfyUI installation. Back up important workflows before testing it.

## Current local baseline

The current local build provides:

- A `📐` sidebar entry and a standalone Layout panel.
- Twelve NodeAligner-baseline commands: six alignments, horizontal/vertical distribution, maximum/minimum equal width, and maximum/minimum equal height.
- A draggable floating toolbar with Pinned and Show-on-selection behavior.
- An optional Top toolbar mode containing the eight frequent alignment/distribution commands.
- A panel display-density slider for the command grid (18px–25px, persisted locally).
- Chinese and English labels, tooltips, disabled states, and an independent hide/restore control.
- A compatibility facade that reads legacy selection data without overwriting ComfyUI's real `selected_nodes` property.

The current behavior is based on a copied GPL-3.0 NodeAligner baseline. New UI entry points forward to that verified baseline; this is deliberate until each behavior can be replaced with a tested Layout core.

## Product direction

Layout owns node-layout semantics and module content. WorkspaceKit will own docking, tab composition, panel lifecycle, settings aggregation, and workspace persistence. The same Layout B/C/D content must be usable in both hosts; the project must not maintain two independently implemented panels.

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

## Current limitations

- This is an early public alpha. Test it first on copied workflows or a test ComfyUI package.
- The twelve baseline alignment and sizing commands are available; Reference, key-node, fixed-spacing, radial-menu, and automatic-layout features remain planned.
- Hosted and integration-disabled standalone modes have been accepted in the test package. A fully isolated Layout-only Vendor visual run remains an explicit follow-up validation item.

## Documentation

- [Documentation map](docs/README.md)
- [Product requirements](docs/PRODUCT_REQUIREMENTS.md)
- [Architecture](docs/ARCHITECTURE.md)
- [WorkspaceKit integration and dual-host plan](docs/WORKSPACEKIT_INTEGRATION.md)
- [Implementation standard](docs/IMPLEMENTATION_STANDARD.md)
- [Roadmap](ROADMAP.md)
- [Third-party notices](THIRD_PARTY_NOTICES.md)

## License and source provenance

This repository uses GPL-3.0. NodeAligner is the approved GPL-3.0 implementation baseline; copied or adapted code must retain its provenance record. ComfyUI-Align and ComfyUI-AlignLayout are research-only unless compatible permission is obtained. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
