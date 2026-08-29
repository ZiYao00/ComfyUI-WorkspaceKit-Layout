# WorkspaceKit Layout Testing Log

This document records reproducible Layout test commands and acceptance boundaries.
It distinguishes static/module evidence from real ComfyUI page acceptance. A
test-package result does not automatically prove compatibility with every
ComfyUI version or with an isolated installation.

## 2026-08-01 - WK suite naming and host-path regression

- README terminology now identifies this project as **WK Layout / WK 版式**, the layout module of the WK Suite. The repository name, Vendor directory, Provider ID, and compatibility contracts remain unchanged.
- The complete current module suite passed: 21 tests across geometry, command routing, shared module view, standalone Vendor resolution, compatible-host preference, adapter registration, and Provider rendering.
- On the running test package at `http://127.0.0.1:8190/`, the Layout provider appeared as the hosted WorkspaceKit Layout tab. Its title/status area, command-size slider, three presentation modes, control toggle, and twelve commands rendered. This rechecks the live hosted path; the previously recorded standalone/four-appearance matrix remains the applicable visual acceptance evidence.

## 2026-07-27 - Documentation baseline

- Added this public testing log so the repository has one place for current
  commands, evidence, and remaining acceptance gates.
- Added Chinese roadmap and dual-host documentation; README links were checked
  against the local repository.
- No runtime behavior was changed in this documentation batch.

## 2026-07-27 - Presentation-state batch 1

- Documented the fixed implementation order: Layout-only Vendor visual
  acceptance → real settings → compatibility matrix → WorkspaceKit group
  layout → automatic layout → combination commands.
- Layout now has canonical presentation and visibility storage keys; legacy
  NodeAligner keys are read only for one-time migration and remain synchronized
  only while the compatibility shell exists.
- Fresh installations continue to default to Top toolbar with Layout controls
  visible. Existing explicit choices are preserved during migration.
- Runtime page acceptance for this batch is still pending; static checks must
  be run before the next test-package launch.

## 2026-07-27 - Startup toolbar style batch 2

- Added an early document-level containment guard for the copied NodeAligner
  toolbar. It is installed at module evaluation, before the canvas poll can
  create `#alignment-buttons`.
- The compatibility toolbar's Shadow DOM, SVG commands, and behavior remain
  unchanged; this batch only addresses first-paint sizing/containment.
- Runtime acceptance must compare a cold test-package start with opening and
  closing the Layout panel; the initial and settled toolbar geometry should be
  identical.

## 2026-07-27 - Command availability batch 3

- Top-toolbar and sidebar command buttons now expose the same
  `data-command-state` values: `available` or `disabled`.
- Both surfaces use shared Layout command color/opacity tokens. This is an
  availability treatment, not a persistent selected state for action buttons.
- Runtime acceptance must compare the same selection in the sidebar and top
  toolbar, including four or more nodes and an empty selection.

## 2026-07-27 - WorkspaceKit overlay containment fix

- Pre-change full snapshot: `.codex-backups/90-full-snapshots/ComfyUI-WorkspaceKit-Layout-before-overlay-fix-r1-20260727-130322.zip` (SHA-256 `3015840573B0966359DE87DDFDA48399844E0FC44120184762A6A60F6FCF83B0`).
- Root cause confirmed in the live page: the legacy `#alignment-buttons` toolbar used an extreme z-index and remained an independent pointer-event surface over WorkspaceKit's top strip. Lowering z-index alone was insufficient because the WorkspaceKit transparent surface does not rely on a positive stacking level.
- `node_info.js` now keeps the legacy toolbar below WorkspaceKit-managed surfaces (`z-index: 1000`) and adds a document-level `body:has(.workspace2-panel)` guard that hides and disables pointer events only while WorkspaceKit owns the sidebar. Standalone Layout remains unchanged.
- The singleton boot style is refreshed instead of returning stale CSS, and `main.js` uses a cache-busted compatibility import so a running browser cannot silently keep the old overlay rule.
- Static verification passed: Layout JavaScript syntax, all Layout module tests, `git diff --check`, and WorkspaceKit tests.
- Real test-package acceptance passed on a fresh `http://127.0.0.1:8190/` page: WorkspaceKit panel open → both legacy toolbar instances reported `visibility: hidden` and `pointer-events: none`; the WorkspaceKit Settings dialog opened successfully. After native group conversion, `.workspace2-group-overlay` count was `0`.

## 2026-07-27 - Sidebar availability contrast batch 4

- Raised the sidebar's available-state color to the same primary text basis as
  the Top toolbar and added a small contrast lift.
- Disabled-state opacity remains unchanged; this does not introduce a selected
  or toggle state for action commands.
- Runtime acceptance: compare identical selections in both surfaces in the
  same theme and confirm available icons are visually equivalent.

## 2026-07-27 - Sidebar SVG color batch 5

- Corrected the actual WorkspaceKit UI Template command selector rather than
  the retired standalone command class.
- Layout command SVG paths now use `currentColor`, matching the Top toolbar;
  available and disabled opacity are explicitly aligned.
- Runtime acceptance must verify both hosted and standalone panels because
  both use the shared Layout module style.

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

## 2026-08-15 - WK top Strip legacy-toolbar containment

- Pre-change source backup: `.codex-backups/10-ui-canvas/ComfyUI-WorkspaceKit-Layout-before-floating-toolbar-host-containment-20260815-220000.zip` (SHA-256 `77D16CCAF153685E80F928130DD5F5B391B353B5878BA364F69264919B27795C`).
- Root cause: the legacy `#alignment-buttons` host guard targeted `.workspace2-panel`, which is no longer the active WorkspaceKit shell class. The actual shell is `.workspace2-shell`, so the toolbar stayed visible above the shared top Strip.
- Corrected only that containment selector and added a source regression assertion which rejects the stale selector. All seven Layout module-contract files, `python -m compileall -q __init__.py`, and `git diff --check` passed.
- Fresh test-package page at `http://127.0.0.1:8190/`: with WorkspaceKit opened, the legacy toolbar reported `visibility: hidden` and `pointer-events: none`; hit-testing the top Strip resolved to the active WK tab. The standalone Layout path was not changed or claimed by this fix.
