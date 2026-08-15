const STYLE_ID = "workspacekit-layout-top-toolbar-style";

// This stylesheet is deliberately independent of the standalone sidebar.
// A saved Top toolbar mode can build its controls before that sidebar is ever
// rendered, so waiting for panel chrome would leave legacy SVGs unconstrained.
export function ensureTopToolbarStyles(document) {
  if (document.getElementById(STYLE_ID)) return;

  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .workspacekit-layout-top-toolbar-group { display:inline-flex; align-items:center; gap:2px; min-height:30px; margin-inline:4px; }
    .workspacekit-layout-top-toolbar-group[hidden] { display:none !important; }
    .workspacekit-layout-top-toolbar-command { appearance:none; box-sizing:border-box; display:grid; place-items:center; width:30px; min-width:30px; height:30px; min-height:30px; margin:0; padding:5px; border:0 !important; border-radius:6px; background:transparent !important; box-shadow:none !important; color:var(--workspacekit-layout-command-color,var(--fg-color,var(--p-text-color,#ddd))); opacity:var(--workspacekit-layout-command-available-opacity,1); cursor:pointer; }
    .workspacekit-layout-top-toolbar-command[data-command-state="disabled"] { color:var(--workspacekit-layout-command-disabled-color,var(--fg-color,var(--p-text-color,#ddd))); opacity:var(--workspacekit-layout-command-disabled-opacity,.42); }
    .workspacekit-layout-top-toolbar-command:not(:disabled):hover { background:var(--comfy-menu-hover-bg,var(--p-list-option-hover-background,rgba(255,255,255,.075))) !important; }
    .workspacekit-layout-top-toolbar-command:disabled { cursor:default; }
    .workspacekit-layout-top-toolbar-command svg { display:block; width:18px !important; height:18px !important; max-width:18px !important; max-height:18px !important; overflow:visible; }
    .workspacekit-layout-top-toolbar-command svg path { fill:currentColor !important; }
    .workspacekit-layout-top-toolbar-divider { width:1px; height:18px; flex:0 0 1px; margin-inline:3px; background:var(--comfy-menu-border,var(--border-color,rgba(255,255,255,.2))); opacity:.7; }
  `;
  document.head.append(style);
}
