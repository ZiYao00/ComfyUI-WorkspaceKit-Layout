# ComfyUI-WorkspaceKit-Layout

English | [中文说明](README.zh-CN.md)

WorkspaceKit Layout is a professional node alignment and layout extension for ComfyUI. It is designed around the workflow of desktop design applications: clear alignment references, key objects, numeric spacing, compact contextual tools, configurable commands, and optional integration with a modular workspace panel system.

> Current status: **repository foundation / pre-alpha**. The plugin can be loaded by ComfyUI, but alignment commands and user-interface features have not been released yet.

## Why this project exists

Existing ComfyUI alignment extensions demonstrate useful approaches such as full panels, floating toolbars, radial menus, distribution, and automatic layout. The remaining opportunity is to build a maintainable layout engine and expose the same commands consistently through multiple professional entry points.

WorkspaceKit Layout is not intended to be another isolated row of alignment buttons. Its goals are:

- Reliable alignment, distribution, spacing, and sizing behavior.
- Explicit selection-bounds and key-node reference modes.
- One command implementation shared by the full panel, Selection Toolbox, keybindings, and future radial menu.
- One undo step for each batch operation.
- Safe behavior for unsupported selections.
- Independent installation.
- Automatic optional integration with `ComfyUI-WorkspaceKit`.

## Planned MVP

- Left, horizontal-center, right, top, vertical-center, and bottom alignment.
- Horizontal and vertical distribution.
- Numeric horizontal and vertical spacing.
- Equal width, equal height, and equal size.
- Key-node alignment.
- Full layout panel.
- Official ComfyUI commands and optional Selection Toolbox actions.
- Standalone mode and WorkspaceKit integration mode.
- Unit-tested layout calculations.

## Relationship with WorkspaceKit

The repositories are independent:

- Install only WorkspaceKit Layout to use its standalone ComfyUI entry point.
- Install both plugins to register the layout panel inside WorkspaceKit automatically.
- Disabling either plugin must not break the other.

WorkspaceKit Layout never imports private WorkspaceKit modules. Integration uses a small versioned public API and falls back safely when that API is unavailable.

## Installation

The repository is not ready for normal users yet. Development installation will use the standard ComfyUI custom-node layout:

```bash
cd ComfyUI/custom_nodes
git clone https://github.com/ZiYao00/ComfyUI-WorkspaceKit-Layout.git
```

Restart ComfyUI after installation.

## Development

Read these files before implementation:

- [Product requirements](docs/PRODUCT_REQUIREMENTS.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Roadmap](ROADMAP.md)
- [Contributing](CONTRIBUTING.md)
- [Agent rules](AGENTS.md)

## Inspiration and credits

Product and interaction research may include:

- ComfyUI-Align
- ComfyUI-NodeAligner
- ComfyUI-AlignLayout
- Adobe Photoshop and Illustrator alignment and panel workflows
- Official ComfyUI frontend extension APIs

No implementation code from those extensions is included in this repository foundation. Any future copied or adapted code must be documented in `THIRD_PARTY_NOTICES.md` with source, commit, scope, modifications, and license.

## License

MIT License. Third-party code remains subject to its original license.
