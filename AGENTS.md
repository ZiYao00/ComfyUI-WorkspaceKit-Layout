# WorkspaceKit Layout Development Rules

## Scope

This repository owns node alignment, distribution, spacing, sizing, key-node behavior, layout UI surfaces, and optional WorkspaceKit integration. Workflow management, favorites, templates, groups, trash, and the panel host belong in `ComfyUI-WorkspaceKit`.

## Before editing

1. Run `Get-Location` and `git status --short`.
2. State which files will change and why.
3. Inspect current ComfyUI frontend APIs and existing project code before implementation.
4. Preserve uncommitted user changes.

## Safety

- Do not delete directories or use recursive or bulk deletion commands.
- Do not commit or push unless explicitly requested.
- Use UTF-8 for Chinese text.
- Do not modify other repositories or the user's ComfyUI installation unless explicitly requested.

## Architecture

- `Layout Engine` must be pure calculation: no DOM, no `window`, no localStorage, and no direct ComfyUI objects.
- `Geometry Service` normalizes visual and logical bounds.
- `Selection Service` owns selection ordering and key-node state.
- `ComfyUI Adapter` owns canvas access, commands, settings, notifications, redraw, and undo.
- `WorkspaceKit Adapter` uses only the versioned public API and must fall back safely.
- Full panel, Selection Toolbox, keybindings, and future radial menu call the same commands.

## Compatibility

- Prefer official ComfyUI extension APIs.
- Do not use broad prototype patches.
- Unsupported object types must be skipped safely and reported.
- One batch operation must create one undo entry.
- Layout must run without WorkspaceKit; WorkspaceKit integration is optional.

## Third-party code

Before copying or adapting code, record repository, path, commit, scope, modifications, and license in `THIRD_PARTY_NOTICES.md`. Do not copy from alignment plugins until license compatibility is reviewed.

## Validation

Add unit tests for pure layout calculations before UI integration. Test empty, single, two-item, multi-item, negative-coordinate, fractional-coordinate, equal-position, key-node, locked-item, zero-gap, and differing-size cases. Report all checks and `git status --short` after changes.
