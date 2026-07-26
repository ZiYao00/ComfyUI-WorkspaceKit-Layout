# NodeAligner compatibility baseline

This directory began as a compatibility copy of `node_info.js` from:

- Project: ComfyUI-NodeAligner
- Repository: https://github.com/Tenney95/ComfyUI-NodeAligner
- Fixed commit: `321ec9dcb859404f4b89cbd359ebc2c25ac59146`
- License: GNU General Public License v3.0
- Source file: `node_info.js`
- Local file: `web/legacy/nodealigner/node_info.js`
- Copy date: 2026-07-22

The local file is now a GPL-3.0-compatible derivative, not an unmodified copy.
Its dated source and modification record is maintained in
`../../../THIRD_PARTY_NOTICES.md`. In particular, the eight position commands
use Layout's `web/core/geometry-service.js` for visual-bound calculations while
the legacy command shell remains in place during gradual migration.

The source file is intentionally retained as one compatibility unit during the first baseline phase. Its JavaScript text is identical to the fixed upstream source after UTF-8 BOM and CRLF/LF normalization; no semantic code changes were made. `web/main.js` contains a small boundary adapter for the current ComfyUI canvas and selection APIs; it does not alter this copied file. Future changes must be recorded in `THIRD_PARTY_NOTICES.md` and validated against characterization records.
