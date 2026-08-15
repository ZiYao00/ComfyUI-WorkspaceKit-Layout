const icons = Object.freeze({
  pinned: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 4 8 8-2 2 4 4-2 2-4-4-2 2-8-8 4-4Z"/><path d="m8 16-3 4"/></svg>',
  selection: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8V5h3M16 5h3v3M19 16v3h-3M8 19H5v-3"/><path d="m10 10 5 3-2.3.8L12 16z"/></svg>',
  top: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h11M4 18h16"/><path d="m17 9.5 3 2.5-3 2.5"/></svg>',
  hide: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18"/><path d="M10.6 6.2A10.7 10.7 0 0 1 12 6c5.5 0 9 6 9 6a16 16 0 0 1-3.1 3.7M6.2 6.2C4.2 7.6 3 9.7 3 12c0 0 3.5 6 9 6 1.4 0 2.7-.4 3.8-1"/><path d="M9.9 9.9A3 3 0 0 0 14.1 14.1"/></svg>',
  show: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6Z"/><circle cx="12" cy="12" r="3"/></svg>',
});

// Layout keeps these small presentation glyphs local because they describe
// Layout-only toolbar states. Callers name the action, not the SVG asset, so a
// future shared Icon Kit can replace the assets without changing panel logic.
export const LAYOUT_PRESENTATION_ICON_SEMANTICS = Object.freeze({
  "layout.toolbar.mode.pinned": "pinned",
  "layout.toolbar.mode.selection": "selection",
  "layout.toolbar.mode.top": "top",
  "layout.toolbar.hide": "hide",
  "layout.toolbar.show": "show",
});

export function presentationIcon(name) {
  return icons[LAYOUT_PRESENTATION_ICON_SEMANTICS[name] || name] || icons.top;
}
