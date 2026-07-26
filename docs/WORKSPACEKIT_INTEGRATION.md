# WorkspaceKit Integration and Dual-Host Plan

Status: dual-host integration completed and test-package accepted; product UI Template convergence is implemented. Settings contributions remain intentionally deferred until they have real behavior.  
Date: 2026-07-26  
Applies to: `ComfyUI-WorkspaceKit-Layout` and its future public integration with `ComfyUI-WorkspaceKit`.

## 1. Purpose

Layout must work in two environments without creating two products:

1. **Standalone mode** — only Layout is installed. Layout registers an official ComfyUI sidebar entry and owns a lightweight panel shell.
2. **WorkspaceKit-hosted mode** — Layout and a compatible WorkspaceKit are installed. WorkspaceKit hosts Layout as a localized tab: `📐 排版` in Chinese and `📐 Layout` in English, and owns the shared panel infrastructure.

The same Layout module content must be rendered in both modes. The goal is not two similar panels; it is one set of Layout B/C/D content placed into two different hosts. Its product presentation must use the same WorkspaceKit header, compact control-band, button spacing, and Header/Controls/Content rhythm as Workflows, Nodes, and Templates; only the Layout command grid remains feature-owned.

## 2. Ownership boundary

| Responsibility | Layout | WorkspaceKit |
|---|---:|---:|
| Alignment, distribution, sizing, spacing, and reference semantics | Owns | Does not own |
| Selection, geometry, command, undo, and ComfyUI compatibility layers | Owns | Does not own |
| Layout module B/C/D content | Owns | Supplies host slots |
| Independent ComfyUI sidebar fallback | Owns | Does not own |
| A-area tabs, panel chrome, docking, floating, grouping, persistence | Does not own | Owns |
| Shared settings container and tab lifecycle | Contributes definitions | Owns |

Layout must never import WorkspaceKit private files, private DOM nodes, or internal state. WorkspaceKit must never duplicate Layout command behavior.

## 3. Panel zone mapping

### Standalone Layout

Layout creates its own lightweight A/B/C/D shell:

- **A**: one Layout tab and its local settings entry.
- **B**: Layout title and selection status.
- **C**: command-size slider; Pinned, Show-on-selection, and Top-toolbar controls; independent hide/restore control.
- **D**: Layout command grid and future module content.

### WorkspaceKit-hosted Layout

WorkspaceKit creates the outer shared A/B/C/D structure and gives Layout three tab-scoped slots:

- **A**: WorkspaceKit owns the localized `📐 排版` / `📐 Layout` tab, tab switching, and global settings affordance.
- **B**: Layout fills the module title and selection status slot.
- **C**: Layout fills its tab-scoped slider and presentation controls. WorkspaceKit's file-drop behavior is not shown for this tab because it is not meaningful to node layout.
- **D**: Layout fills the command grid and future modules.

This avoids incorrectly treating WorkspaceKit's file-oriented controls as Layout controls, while still preserving a unified WorkspaceKit panel shell.

## 4. Public Panel API v1

WorkspaceKit exposes a small public API. It is versioned, documented, and does not reveal private panel implementation details.

```js
window.WorkspaceKitPanelAPI = {
  version: 1,
  register(provider),
  unregister(providerId),
};
```

Layout registers a provider with the following minimum contract:

```js
{
  apiVersion: 1,
  id: "workspacekit.layout",
  title: "WorkspaceKit Layout",
  icon: "📐",

  render({ headerHost, contextHost, contentHost, app, translate }) {
    // Render Layout B/C/D into the supplied hosts.
    // Return dispose() to remove listeners and DOM created by this provider.
  },

  settings: {
    // Optional future settings contribution. Empty until real Layout settings exist.
  },
}
```

Rules:

- `apiVersion` is a major compatibility boundary. Version 1 Layout only registers with version 1 WorkspaceKit.
- Layout owns all DOM it appends inside its supplied hosts and removes it through `dispose()`.
- WorkspaceKit owns host creation, tab activation, panel destruction, docking, and persistence.
- Provider render functions receive public context only; they never obtain WorkspaceKit private objects.

## 5. Load order and discovery

Plugin load order is not reliable, so integration cannot depend on a short delay or a guessed timeout.

Layout maintains a small public Provider registry. When it loads, it records its provider and attempts direct registration if `WorkspaceKitPanelAPI` is available. WorkspaceKit, when it loads, publishes the API early and scans that registry.

```text
Layout first
  Layout records Provider → WorkspaceKit later publishes API → scans and claims Provider

WorkspaceKit first
  WorkspaceKit publishes API → Layout loads → directly registers Provider
```

WorkspaceKit may additionally dispatch a documented ready event, but the registry scan is the load-order guarantee. A fixed wait such as 500 ms is prohibited as the decision mechanism.

## 6. Preventing duplicate panels

There must be exactly one primary Layout panel entry after startup.

| Condition | Required result |
|---|---|
| WorkspaceKit absent | Layout standalone sidebar entry |
| Compatible WorkspaceKit claims provider | WorkspaceKit `📐 Layout` tab only |
| API missing, rejected, or incompatible | Layout standalone sidebar entry |
| Layout loads before WorkspaceKit | Provider is later claimed without duplication |

Before implementation, inspect the current ComfyUI Sidebar Tab API to establish whether a registered sidebar tab can be removed safely:

- If safe removal is available, Layout may register standalone first and remove it after a successful claim.
- If removal is unavailable, WorkspaceKit must publish its API early enough that Layout can decide before registering its fallback.

Do not use a timing guess to hide a duplicate panel.

## 7. Settings ownership

The current Layout settings entry is a placeholder, not a real settings product. The public Provider API may support a `settings` contribution now, but no empty settings dialog should be added merely to satisfy the API.

When real Layout settings exist, the same setting definitions are used in both modes:

- Standalone: Layout provides its own settings surface.
- Hosted: WorkspaceKit aggregates Layout's definitions into its shared settings experience.

Likely future Layout settings include reset/default command-grid density, default toolbar presentation, and later Reference, Spacing, and automatic-layout options. Direct per-tab controls such as the current C-area density slider remain in the tab; they are not duplicated as mandatory settings.

## 8. Required code shape

The current standalone implementation is progressively split into these responsibilities:

```text
web/ui/
  layout-module-view.js        # shared B/C/D rendering and cleanup
  standalone-layout-panel.js   # fallback A shell and sidebar registration
  workspacekit-provider.js     # public Provider registration only
web/integrations/
  workspacekit-adapter.js      # public API discovery and lifecycle bridge
```

The exact filenames may differ, but the responsibility split is required. The legacy NodeAligner file, selection facade, command registry, and command semantics are not copied or reimplemented as part of host integration.

## 9. Implementation sequence

1. Read WorkspaceKit's current panel, tab, settings, lifecycle, and sidebar code without modifying either repository.
2. Define and test WorkspaceKit Panel API v1 and the Provider registry in WorkspaceKit; do not connect Layout yet.
3. Extract shared Layout B/C/D rendering from the standalone panel; standalone behavior must remain unchanged. **Completed 2026-07-23.**
4. Add the Layout Provider and public API adapter. **Completed 2026-07-23.**
5. Add WorkspaceKit claim behavior and the verified no-duplicate policy. **Completed and accepted 2026-07-24.**
6. Add actual Layout settings contributions only when a setting has real behavior.

Each repository mutation requires its own backup. No commit or public release is implied by this plan.

## 9.1 Implementation record

### 2026-07-23 — Shared Layout B/C/D view

- `web/ui/layout-module-view.js` owns Layout's title/status, command-density slider, toolbar-presentation controls, command grid, refresh path, and listener cleanup. It receives only caller-provided DOM slots and the existing command callbacks.
- `web/ui/standalone-layout-panel.js` now owns only the standalone A-area: sidebar registration, emoji/sidebar styling, the standalone chrome, and construction of three B/C/D hosts. It calls the shared view without changing `legacy-command-registry.js`, Selection Service, NodeAligner compatibility bridge, or the twelve command definitions.
- A new `tests/layout-module-view.test.mjs` verifies B/C/D allocation, the twelve-button grid, injected command callback delivery, persisted density updates, and global-listener cleanup. Existing geometry and legacy-command tests also passed.
- Real test-package acceptance on port 8190: after a fresh page reload, standalone Layout rendered one shell, one title/status, one density slider, three toolbar-mode buttons, one hide/restore control, and twelve command buttons. Closing and reopening produced `0 → 1` shells and `0 → 12` command buttons, proving no duplicate mount on the standalone lifecycle.

### 2026-07-23 — Public Layout Provider discovery

- `web/ui/workspacekit-provider.js` defines the versioned `workspacekit.layout` Provider. Its render callback delegates only to `layout-module-view.js`; it receives Layout command behavior through the existing callbacks from `main.js` and has no sidebar-registration authority.
- `web/integrations/workspacekit-adapter.js` publishes `window.WorkspaceKitPanelProviderRegistry` version 1. Layout records itself there first, then registers immediately with a compatible `window.WorkspaceKitPanelAPI` when it is already available. This removes load-order timing guesses without yet claiming or hiding the standalone sidebar.
- `tests/workspacekit-adapter.test.mjs` covers Layout-first deferred registration, WorkspaceKit-first immediate registration, and incompatible registry/API rejection. `tests/workspacekit-provider.test.mjs` locks the public Provider shape. All Layout view, geometry, legacy-command, adapter, and Provider tests passed together.
- Test-package resources at port 8190 served `main.js`, `workspacekit-adapter.js`, and `workspacekit-provider.js` with HTTP 200. A new Chrome tab could not complete the final page navigation because the local browser reported `ERR_BLOCKED_BY_CLIENT`; no browser configuration or plugin behavior was changed to bypass that external interception. The already verified standalone panel behavior remains the current UI baseline.

### 2026-07-24 — WorkspaceKit host claim acceptance

- WorkspaceKit scans the public pending Provider registry after publishing Panel API v1, subscribes to later Provider registration, and adds registered providers to its generic module tabs.
- After WorkspaceKit's own sidebar registration succeeds, it calls the Provider's optional host-claim callback. Layout then uses the current official `unregisterSidebarTab()` path to remove its standalone fallback, leaving one primary Layout entry instead of using a timing-based hide.
- User acceptance in the running test package: opening WorkspaceKit showed the `📐 Layout` tab; the Layout alignment controls rendered below it and executed successfully. This confirms the host mount, B/C/D slot handoff, command callback path, and successful integration-visible entry.

### 2026-07-26 — product UI convergence and presentation-icon repair

- Template v1.2.0 makes the existing WorkspaceKit product title/status DOM the
  shared Template header. The Layout control band uses the same compact spacing
  vocabulary as WorkspaceKit panel actions, while the Layout command grid
  remains feature-owned.
- The generated Vendor runtime is the standalone source of the same product
  UI. If a compatible WorkspaceKit is installed, `resolveStandalonePanelUi()`
  and the Provider both prefer its current public Template automatically.
- The four presentation controls beside the command-density range now apply an
  explicit 16px SVG box, `currentColor` stroke, rounded caps, and rounded joins.
  This is scoped to those controls and does not alter legacy command-grid SVG
  sizing.
- Real port-8190 light-theme acceptance after reload confirmed four 16px
  centered presentation SVGs and a clean hosted Layout panel. The integration-
  disabled standalone path and WorkspaceKit appearance modes were user-tested
  as effective. A true Layout-only Vendor test remains pending a separate
  isolated test environment; the shared test package Junction is not removed.

### 2026-07-26 — shared segmented-control alignment

- Panel UI Template v1.2.1 moves the segmented presentation buttons onto the
  same flex-centering rule used by WorkspaceKit toolbar icon buttons. This
  removes baseline-driven vertical drift without introducing a Layout-specific
  CSS override.
- The generated Vendor runtime was exported and verified from the same v1.2.1
  source, so standalone Layout and a hosted Layout tab receive identical
  button geometry.

### 2026-07-26 — UI Template compatibility contract v1.3.0

- Layout now requests Template major v1 plus the exact primitives it renders:
  module header, range, segmented control, icon button, control row, and
  command grid. The check requires both declared capability names and real
  factory functions.
- A newer v1.x WorkspaceKit host is accepted without requiring an identical
  minor version. A future v2 host must expose a v1 adapter to render Layout
  with the host UI; otherwise Layout safely uses its bundled Vendor v1.3.0.
- `web/vendor/workspacekit-ui` is generated by WorkspaceKit's export command,
  including its manifest and capability code. It is never hand-edited.

## 10. Acceptance matrix

| Scenario | Expected result |
|---|---|
| Layout only | `📐` standalone sidebar panel; floating and Top toolbar work |
| Layout + compatible WorkspaceKit | one localized WorkspaceKit Layout tab; no duplicate standalone panel |
| Layout before WorkspaceKit | later provider claim; no duplicate panel |
| WorkspaceKit before Layout | immediate provider registration |
| Incompatible API | safe standalone fallback and a concise diagnostic |
| Tab close/reopen | no duplicate listeners or duplicated command grid |
| Workspace restore | WorkspaceKit restores host state; Layout restores only its own persisted values |
| Toolbar modes | Pinned, selection, Top toolbar, hide/restore remain functional in both hosts |
| Command behavior | all entry points still call the same command registry and NodeAligner baseline |
| Workflow safety | Clear and official/WorkspaceKit workflow-open paths continue to work |

## 11. Non-goals for this integration step

This work does not add Reference, key-node handling, numeric spacing, automatic layout, radial menus, a second Dock Manager, or a replacement layout algorithm. Those remain Layout feature work after the dual-host boundary is stable.
