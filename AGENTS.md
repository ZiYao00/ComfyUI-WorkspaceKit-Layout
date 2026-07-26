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

`ComfyUI-WorkspaceKit-Layout` is GPL-3.0-only. `ComfyUI-WorkspaceKit` remains a separate repository under its own license; integration is limited to a generic, versioned public Panel API.

- `ComfyUI-NodeAligner` is the approved first-version code baseline. Its GPL-3.0 code may be copied, modified, and redistributed here only with its copyright notice, GPL-3.0 license, fixed upstream commit, source paths, copied scope, and modifications recorded in `THIRD_PARTY_NOTICES.md`.
- `ComfyUI-Align` may be studied but not copied or adapted without the author's explicit written permission.
- `ComfyUI-AlignLayout` may be studied and used as a behavior-comparison target, but not copied or adapted until it has an explicit compatible license or written permission.
- For NodeAligner, use **Copy First, Refactor Second**: first restore the selected upstream behavior with the smallest viable integration; add characterization tests; then replace one layer at a time. Do not rewrite an equivalent function merely because its code is old or architecturally imperfect.
- Before adding more than 50 lines of equivalent functionality, document the existing source, license status, reuse scope, adaptation/local-rewrite comparison, and estimated reused versus new lines in the implementation report.

## Validation

For the copied NodeAligner baseline, first establish characterization tests and real-ComfyUI input/output records for its observable behavior. Once a responsibility is extracted, add unit tests for its new pure layout calculation before adding a new UI surface. Cover empty, single, two-item, multi-item, negative-coordinate, fractional-coordinate, equal-position, key-node, locked-item, zero-gap, and differing-size cases as those behaviors enter the migrated layer. Report all checks and `git status --short` after changes.
