// Adapted from ComfyUI-WorkspaceKit/entry/ui/panel-chrome.js and entry/entry.js
// (MIT License). Copyright (c) 2026 ZiYao00 and WorkspaceKit contributors.

const STYLE_ID = "workspacekit-layout-standalone-panel-style";

function settingsIcon() {
  return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15.5A3.5 3.5 0 1 0 12 8a3.5 3.5 0 0 0 0 7.5z"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.6 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.6-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.6-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1A2 2 0 1 1 7.1 4l.1.1a1.7 1.7 0 0 0 1.9.3h.1A1.7 1.7 0 0 0 10 2.9V3a2 2 0 1 1 4 0v-.1a1.7 1.7 0 0 0 1 1.6h.1a1.7 1.7 0 0 0 1.9-.3l.1-.1A2 2 0 1 1 19.9 7l-.1.1a1.7 1.7 0 0 0-.3 1.9v.1a1.7 1.7 0 0 0 1.6 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';
}

function toolbarIcon() {
  return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h11M4 18h16"/><path d="M17 9.5 20 12l-3 2.5"/></svg>';
}

function closeIcon() {
  return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 7 10 10M17 7 7 17"/></svg>';
}

export function ensureStandalonePanelStyles(document) {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .workspacekit-layout-shell { --workspace2-border:var(--border-color,var(--p-content-border-color,rgba(255,255,255,.14))); --workspace2-accent:var(--p-primary-color,var(--accent-color,#0A84FF)); --workspace2-muted:var(--descrip-text,var(--p-text-muted-color,rgba(255,255,255,.55))); --workspace2-tab-bg:var(--comfy-menu-secondary-bg,var(--comfy-menu-bg,var(--content-bg,#202124))); --workspace2-tab-active-bg:color-mix(in srgb,var(--workspace2-accent) 12%,var(--workspace2-tab-bg)); height:100%; min-height:0; display:flex; flex-direction:column; color:var(--fg-color,var(--p-text-color,#ddd)); background:transparent; overflow:hidden; }
    .workspacekit-layout-tabs { display:grid; grid-template-columns:minmax(0,1fr) 30px; gap:7px; padding:9px 10px 7px; border-bottom:1px solid color-mix(in srgb,var(--workspace2-border) 62%,transparent); }
    .workspacekit-layout-tab,.workspacekit-layout-settings,.workspacekit-layout-toggle,.workspacekit-layout-command { color:inherit; background:transparent; cursor:pointer; }
    .workspacekit-layout-tab { position:relative; min-height:30px; border:1px solid color-mix(in srgb,var(--workspace2-border) 78%,transparent); border-radius:8px; color:var(--workspace2-muted); font:500 12px/1.2 var(--font-family,Arial,sans-serif); }
    .workspacekit-layout-tab.is-active { color:var(--p-text-color,var(--fg-color,#f5f8ff)); border-color:color-mix(in srgb,var(--workspace2-accent) 28%,var(--workspace2-border)); background:var(--workspace2-tab-active-bg); box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--workspace2-accent) 8%,transparent); }
    .workspacekit-layout-tab.is-active::after { content:""; position:absolute; left:12px; right:12px; bottom:4px; height:2px; border-radius:2px; background:color-mix(in srgb,var(--workspace2-accent) 58%,var(--workspace2-tab-bg)); }
    .workspacekit-layout-settings,.workspacekit-layout-toggle { min-width:30px; min-height:28px; display:grid; place-items:center; border:1px solid var(--workspace2-border); border-radius:6px; }
    .workspacekit-layout-settings svg,.workspacekit-layout-toggle svg { width:15px; height:15px; stroke:currentColor; fill:none; stroke-width:1.8; stroke-linecap:round; stroke-linejoin:round; }
    .workspacekit-layout-settings:hover,.workspacekit-layout-toggle:hover,.workspacekit-layout-command:not(:disabled):hover { background:var(--comfy-menu-hover-bg,var(--p-list-option-hover-background,rgba(255,255,255,.075))); }
    .workspacekit-layout-module { flex:1 1 auto; min-height:0; overflow:auto; padding:10px; display:grid; align-content:start; gap:0; }
    .workspacekit-layout-header { display:flex; align-items:center; gap:8px; min-height:28px; }
    .workspacekit-layout-title { font-size:14px; font-weight:700; flex:0 0 auto; white-space:nowrap; }
    .workspacekit-layout-status { min-width:0; flex:1 1 auto; opacity:.72; text-align:right; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
    .workspacekit-layout-context { display:flex; gap:10px; align-items:center; min-height:30px; margin:9px -10px 10px; padding:8px 10px; border-top:1px solid color-mix(in srgb,var(--workspace2-border) 68%,transparent); border-bottom:1px solid color-mix(in srgb,var(--workspace2-border) 68%,transparent); background:color-mix(in srgb,var(--workspace2-tab-bg) 56%,transparent); }
    .workspacekit-layout-density { display:flex; align-items:center; flex:1 1 110px; min-width:66px; max-width:156px; height:30px; }
    .workspacekit-layout-density-slider { width:100%; accent-color:var(--workspace2-accent); cursor:pointer; }
    .workspacekit-layout-presentation-controls { display:flex; align-items:center; gap:7px; flex:0 0 auto; margin-left:auto; }
    .workspacekit-layout-mode-group { display:flex; min-width:0; overflow:hidden; border:1px solid var(--workspace2-border); border-radius:6px; }
    .workspacekit-layout-mode,.workspacekit-layout-floating-action { flex:0 0 30px; width:30px; min-width:30px; height:30px; min-height:30px; display:grid; place-items:center; padding:0; color:var(--workspace2-muted); background:transparent; border:0; cursor:pointer; }
    .workspacekit-layout-mode + .workspacekit-layout-mode { border-left:1px solid var(--workspace2-border); }
    .workspacekit-layout-mode svg,.workspacekit-layout-floating-action svg { width:19px; height:19px; stroke:currentColor; fill:none; stroke-width:2.1; stroke-linecap:round; stroke-linejoin:round; pointer-events:none; }
    .workspacekit-layout-mode:hover,.workspacekit-layout-floating-action:hover { color:var(--p-text-color,var(--fg-color,#fff)); background:var(--comfy-menu-hover-bg,var(--p-list-option-hover-background,rgba(255,255,255,.075))); }
    .workspacekit-layout-mode[aria-checked="true"] { color:var(--workspace2-accent); background:color-mix(in srgb,var(--workspace2-accent) 15%,transparent); box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--workspace2-accent) 62%,transparent); }
    .workspacekit-layout-mode-separator { width:1px; height:18px; flex:0 0 1px; background:var(--workspace2-border); opacity:.8; }
    .workspacekit-layout-floating-action { color:var(--workspace2-accent); border:1px solid color-mix(in srgb,var(--workspace2-accent) 52%,var(--workspace2-border)); border-radius:6px; }
    .workspacekit-layout-floating-action[aria-pressed="true"] { color:var(--workspace2-muted); background:color-mix(in srgb,var(--workspace2-border) 22%,transparent); border-color:var(--workspace2-border); }
    .workspacekit-layout-floating-action:hover { background:var(--comfy-menu-hover-bg,var(--p-list-option-hover-background,rgba(255,255,255,.075))); }
    .workspacekit-layout-command-grid { display:grid; grid-template-columns:repeat(6,minmax(0,1fr)); gap:6px; padding-top:2px; }
    .workspacekit-layout-command { --workspacekit-layout-command-available-opacity:1; --workspacekit-layout-command-disabled-opacity:.42; --workspacekit-layout-command-color:var(--p-text-color,var(--fg-color,#ddd)); --workspacekit-layout-command-disabled-color:var(--p-text-color,var(--fg-color,#ddd)); min-width:0; min-height:calc(var(--workspacekit-layout-command-icon-size,22px) + 17px); display:grid; place-items:center; color:var(--workspacekit-layout-command-color); opacity:var(--workspacekit-layout-command-available-opacity); border:.5px solid color-mix(in srgb,var(--workspace2-border) 84%,transparent); border-radius:6px; padding:6px; }
    .workspacekit-layout-command[data-command-state="available"] { color:var(--p-text-color,var(--fg-color,#ddd)); opacity:1; filter:brightness(1.08); }
    .workspacekit-layout-command[data-command-state="disabled"],.workspacekit-layout-command:disabled { color:var(--workspacekit-layout-command-disabled-color); opacity:var(--workspacekit-layout-command-disabled-opacity); cursor:not-allowed; }
    .workspacekit-layout-command svg { width:var(--workspacekit-layout-command-icon-size,22px); height:var(--workspacekit-layout-command-icon-size,22px); max-width:100%; max-height:100%; }
    .workspacekit-layout-command svg path { fill:currentColor !important; }
    .workspacekit-layout-host-header { flex:0 0 auto; padding:10px 10px 0; }
    .workspacekit-layout-host-context { flex:0 0 auto; padding:0 10px; }
    .workspacekit-layout-host-context .workspacekit-layout-context { margin:9px 0 10px; }
    .workspacekit-layout-host-content { flex:1 1 auto; min-height:0; overflow:auto; padding:0 10px 10px; }
  `;
  document.head.append(style);
}

export function createStandalonePanelChrome({ document, translate, onSettings }) {
  ensureStandalonePanelStyles(document);
  const createShell = () => {
    const shell = document.createElement("section");
    shell.className = "workspacekit-layout-shell";
    const tabs = document.createElement("div");
    tabs.className = "workspacekit-layout-tabs";
    const tab = document.createElement("button");
    tab.type = "button";
    tab.className = "workspacekit-layout-tab is-active";
    tab.textContent = translate("layout.title");
    tab.setAttribute("aria-current", "page");
    const settings = document.createElement("button");
    settings.type = "button";
    settings.className = "workspacekit-layout-settings";
    settings.title = translate("layout.settings");
    settings.setAttribute("aria-label", settings.title);
    settings.innerHTML = settingsIcon();
    settings.addEventListener("click", (event) => { event.preventDefault(); onSettings?.(); });
    tabs.append(tab, settings);
    const module = document.createElement("div");
    module.className = "workspacekit-layout-module";
    shell.append(tabs, module);
    return { shell, module };
  };
  const createPanelHeader = (titleText, statusText = "") => {
    const header = document.createElement("div");
    header.className = "workspacekit-layout-header";
    const title = document.createElement("div"); title.className = "workspacekit-layout-title"; title.textContent = titleText;
    const status = document.createElement("div"); status.className = "workspacekit-layout-status"; status.textContent = statusText; status.title = statusText;
    header.append(title, status);
    return { header, title, status };
  };
  const createToolbarToggle = (label, visible) => {
    const button = document.createElement("button");
    button.type = "button"; button.className = "workspacekit-layout-toggle";
    button.setAttribute("aria-pressed", String(visible));
    button.title = label; button.setAttribute("aria-label", label);
    button.innerHTML = visible ? closeIcon() : toolbarIcon();
    return button;
  };
  return { createShell, createPanelHeader, createToolbarToggle };
}
