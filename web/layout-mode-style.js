// Loaded as its own ComfyUI web-extension module. Keep this small override
// separate from the cached legacy panel module while the standalone shell is
// being incrementally migrated.
const STYLE_ID = "workspacekit-layout-mode-style-override";

if (!document.getElementById(STYLE_ID)) {
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .workspacekit-layout-mode-group { display:flex; }
    .workspacekit-layout-mode:nth-child(3) { border-top:0; border-left:1px solid var(--workspace2-border); }
    .workspacekit-layout-floating-action { justify-self:end; }
  `;
  document.head.append(style);
}
