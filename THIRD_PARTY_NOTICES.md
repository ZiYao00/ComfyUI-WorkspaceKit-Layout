# Third-Party Notices

## License policy

WorkspaceKit Layout is GPL-3.0-only. It may reuse GPL-3.0 code from ComfyUI-NodeAligner subject to the notices below. ComfyUI-WorkspaceKit remains a separate repository; integration is through a generic public Panel API only.

## Approved baseline: ComfyUI-NodeAligner

| Field | Record |
| --- | --- |
| Project | ComfyUI-NodeAligner |
| Repository | https://github.com/Tenney95/ComfyUI-NodeAligner |
| Fixed commit | `321ec9dcb859404f4b89cbd359ebc2c25ac59146` |
| License | GNU General Public License v3.0 |
| Upstream files in scope | `node_info.js` was copied unchanged on 2026-07-22. It is loaded by Layout's own `web/main.js`; no upstream Python loader was copied. The current local file is an intentionally modified compatibility derivative; the dated modification record is below. |
| Permitted first-version scope | Selection-adjacent toolbar, temporary/permanent display mode, six basic alignment actions, horizontal/vertical distribution, and equal width/height. |
| Local destination | `web/legacy/nodealigner/node_info.js` |
| Required preservation | Upstream copyright notices, GPL-3.0 license, fixed commit, source paths, copied/adapted functions, local destinations, and modification dates. |
| Migration rule | Copy First, Refactor Second. Restore an upstream behavior, lock it with tests, then replace one layer at a time. |

### Local NodeAligner modification record

| Date | Local scope | Reason and compatibility impact |
| --- | --- | --- |
| 2026-07-23 | Canvas facade, command bridge, UI entry points, and translated presentation controls in Layout-owned files | Lets the legacy toolbar read modern ComfyUI selection safely without replacing the real `selected_nodes` property. The original command functions remain the execution baseline. |
| 2026-07-24 | `web/legacy/nodealigner/node_info.js`: six alignments and two distribution commands delegate their visual-bound calculation to `web/core/geometry-service.js` | Corrects approved Layout behavior for mixed expanded/collapsed selections. The legacy command functions still apply the resulting node moves, retain the existing toolbar/selection shell, and remain GPL-derived compatibility code. |
| 2026-07-24 | Default presentation fallback | A fresh installation defaults to Top toolbar; stored user mode choices are retained. |

The detailed intake evidence is at `docs/research/plugin-audits/ComfyUI-NodeAligner_321ec9dc.md`. Provenance remains required until each derived portion is independently replaced and verified; local modification does not erase the original GPL source record.

## Approved shared UI baseline: ComfyUI-WorkspaceKit

| Field | Record |
| --- | --- |
| Project | ComfyUI-WorkspaceKit |
| Repository | https://github.com/ZiYao00/ComfyUI-WorkspaceKit |
| Fixed commit | `191e8459ca8270d1ee9cd9bdf4947c28ddc58aae` |
| License | MIT License |
| Upstream files in scope | `entry/core/i18n.js`, `entry/ui/panel-chrome.js`, and the A/B/C/D panel-shell CSS/DOM patterns in `entry/entry.js` |
| Local destinations | `web/foundation/i18n.js` and `web/foundation/panel-chrome.js` |
| Adaptation | Retains the source copyright and MIT notice. The locale loader, standalone A-zone module tab, B-zone header, C-zone context row, and panel theme rules are adapted to Layout's standalone extension paths; no WorkspaceKit runtime state, docking code, or private registry is copied. |
| Compatibility boundary | This reuse makes the standalone Layout panel follow WorkspaceKit's locale and header conventions. It is not WorkspaceKit panel registration or a substitute for a future public Panel API. |

The two local copies are intentionally narrow. Their purpose is visual and language consistency while Layout remains independently usable. In particular, Layout copies the panel shell conventions, not WorkspaceKit's Workflow/Node/Template data or behavior.

## Research-only references

| Project | Reason code may not be copied |
| --- | --- |
| ComfyUI-Align | README explicitly prohibits integration, modification, or redistribution without authorization. |
| ComfyUI-AlignLayout | No explicit license file was present in the audited fixed checkout. |

Both can be used for behavior study, runtime comparison, and future permission requests. Product inspiration does not imply endorsement or maintenance by the referenced authors.

## Required record before each copy or adaptation

Before copying or adapting implementation code, add a dated entry containing:

```text
Project:
Repository:
Source file:
Commit:
License:
Copyright notice:
Copied or adapted scope:
Local destination:
Modifications:
Compatibility impact:
```

For NodeAligner, the license decision is complete. For any other source, if license compatibility is unclear, do not copy the implementation. Reproduce only independently understood behavior using official APIs and a clean implementation.
