# Contributing to WorkspaceKit Layout

## Start with the user problem

Describe the current node-layout workflow, the friction, and the expected behavior before proposing code or UI. Keep each change focused.

## Development workflow

1. Search existing issues and the roadmap.
2. Create a focused branch.
3. Add or update tests for layout calculations before connecting UI.
4. Prefer official ComfyUI commands, settings, Selection Toolbox, and sidebar APIs.
5. Test standalone mode and WorkspaceKit integration mode when relevant.
6. Document user-facing changes in English and Chinese.
7. Include screenshots or recordings for UI changes.

## Pull request information

Include:

- Problem and expected behavior.
- Implementation approach and alternatives.
- Files and modules changed.
- ComfyUI and frontend versions.
- Browser, operating system, and Nodes 2.0 state.
- Automated and manual tests.
- Undo behavior.
- Unsupported selection behavior.
- WorkspaceKit installed and not installed.
- Third-party source and license details.

## Code rules

- Layout calculations must remain independent of ComfyUI and the DOM.
- Commands are the single source of behavior for every UI entry point.
- Do not silently reorder selections without a documented geometric rule.
- Do not directly modify unsupported object types.
- Batch operations must be atomic from the user's perspective.
- Optional integration must fail safely.

## Third-party code

NodeAligner is the approved GPL-3.0 baseline; use Copy First, Refactor Second and record source repository, file, commit, license, copied scope, and modifications in `THIRD_PARTY_NOTICES.md`. ComfyUI-Align and ComfyUI-AlignLayout remain research-only until compatible written permission exists.

Security issues should be reported according to `SECURITY.md`.
