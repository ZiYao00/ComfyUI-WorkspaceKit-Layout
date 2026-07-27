# WorkspaceKit Layout Testing Log

This document records reproducible Layout test commands and acceptance boundaries.
It distinguishes static/module evidence from real ComfyUI page acceptance. A
test-package result does not automatically prove compatibility with every
ComfyUI version or with an isolated installation.

## 2026-07-27 - Documentation baseline

- Added this public testing log so the repository has one place for current
  commands, evidence, and remaining acceptance gates.
- Added Chinese roadmap and dual-host documentation; README links were checked
  against the local repository.
- No runtime behavior was changed in this documentation batch.

## Static and module checks

Run from the repository root:

```powershell
node --test tests/*.test.mjs
python -m compileall -q __init__.py
```

The module suite covers:

- geometry normalization and whole-selection alignment;
- legacy command state and callback routing;
- shared Layout B/C/D rendering;
- standalone panel UI resolution;
- WorkspaceKit Provider discovery and registration;
- load-order and public UI capability checks.

The current repository contains seven `.test.mjs` contracts. Keep the test
count and the covered behavior aligned when adding or removing a contract.

### 2026-07-27 result

- `node --test tests/*.test.mjs`: **21 tests passed, 0 failed**;
- `python -m compileall -q __init__.py`: passed;
- Vendor verification against the WorkspaceKit UI Template source: passed.

## Vendor UI verification

When the WorkspaceKit repository is available, verify that Layout's generated
Vendor runtime matches the public UI Template source:

```powershell
node G:\GitHub\ComfyUI-WorkspaceKit\scripts\export-panel-ui-template.mjs G:\GitHub\ComfyUI-WorkspaceKit-Layout --verify
```

This is a maintainer check; ordinary Layout users do not need the sibling
WorkspaceKit repository to run the plugin.

## Real-page acceptance matrix

| Scenario | Status | Boundary |
|---|---|---|
| WorkspaceKit-hosted `📐 Layout` tab | Accepted in the test package | Confirms Provider claim, shared slots, command rendering, and no duplicate primary entry. |
| Integration-disabled standalone Layout | Accepted in the test package | Confirms the standalone fallback and shared Layout content. |
| WorkspaceKit light / transparent / frosted appearances | Accepted in the shared test package | Confirms hosted appearance modes; it is not an isolated Layout-only run. |
| Layout-only Vendor UI | Pending | Requires a separate test environment with the WorkspaceKit directory link removed. |
| Both plugin load orders | Covered by module contracts and test-package integration checks | Recheck after changes to Provider discovery or sidebar lifecycle. |
| Settings contribution | Deferred | No empty settings panel is claimed until a real Layout setting exists. |

## Regression rules

1. Back up the repository before each code or Vendor-template change.
2. Run the static contracts before opening the test package.
3. Verify the affected flow in the test package and check the browser console.
4. Keep standalone and hosted acceptance separate; passing one does not prove the other.
5. If two or three evidence-backed repair attempts cannot stabilize one batch,
   restore the immediately preceding backup instead of adding more patches.
