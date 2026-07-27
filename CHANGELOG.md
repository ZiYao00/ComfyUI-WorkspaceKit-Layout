# Changelog

All notable changes to this project are documented here.

The project follows [Keep a Changelog](https://keepachangelog.com/) and will
use Semantic Versioning when its first public release is published.

## [Unreleased]

### Documentation

- Added a public testing log with static checks, Vendor verification, real-page
  acceptance boundaries, and regression rules.
- Added Chinese roadmap and dual-host documentation, and synchronized the
  English README and terminology around the migrated NodeAligner baseline.

## [0.1.0a0] - 2026-07-27

### Added

- Twelve alignment, distribution, equal-size, and spacing commands backed by
  the existing compatibility and undo layers.
- Standalone ComfyUI sidebar mode, including command-density and presentation
  controls.
- Optional WorkspaceKit Panel API v1 integration. When a compatible
  WorkspaceKit is installed, Layout appears as one localized `📐 排版` / `📐
  Layout` tab instead of creating a duplicate primary sidebar panel.
- Chinese and English localization for the panel and its hosted tab.
- Automated contracts for layout geometry, shared B/C/D rendering, Provider
  discovery, load-order behavior, command wiring, and Panel UI Template
  export.

### Changed

- The standalone and hosted panels now render the same Layout B/C/D module
  content rather than maintaining separate visual implementations.
- Layout now uses the reusable WorkspaceKit Panel UI Template. A compatible
  installed WorkspaceKit supplies its current shared template; standalone
  Layout uses the bundled Vendor copy as a fallback.
- UI Template v1.3.0 now negotiates a stable major plus named capabilities.
  Newer compatible WorkspaceKit releases are accepted without matching each
  minor version; incompatible future majors safely use the bundled Vendor.
- The Layout header, status, control band, command-grid spacing, rounded
  controls, and theme tokens now follow the same visual language as the
  WorkspaceKit Workflows, Nodes, and Templates tabs.

### Fixed

- Repaired whole-selection base alignment so selections containing four or
  more nodes are no longer restricted by the legacy coordinate grouping path.
- Removed timing-based integration assumptions: the pending Provider registry
  supports both plugin load orders without a duplicate Layout entry.
- Normalized the four presentation-control SVGs beside the command-density
  range to a fixed 16px current-color stroke box.
- Centered segmented presentation controls using the same button geometry as
  WorkspaceKit panel toolbars, preventing baseline drift next to the slider.

### Verification status

- Hosted Layout, integration-disabled standalone Layout, and WorkspaceKit
  light, transparent, and frosted appearances have been accepted in the test
  package.
- A truly isolated Layout-only Vendor visual run remains a release gate. The
  shared test package is intentionally not modified to simulate that case.

### Publication

- Published the first public-alpha repository baseline, including the dual-host
  integration contract, generated Vendor UI runtime, tests, provenance records,
  and bilingual documentation.

## Historical repository foundation

The initial repository foundation, Python/frontend entry points, baseline
documentation, and third-party policy were established before the current
functional implementation. See [docs/WORKSPACEKIT_INTEGRATION.md](docs/WORKSPACEKIT_INTEGRATION.md)
for the technical implementation record and [ROADMAP.md](ROADMAP.md) for
planned work.
