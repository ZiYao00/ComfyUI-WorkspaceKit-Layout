// Layout owns the geometry of its legacy command SVGs. Some upstream icons
// contain large width/height attributes, so this boundary remains scoped to
// Layout rather than becoming a global Panel UI Template rule.
const STYLE_ID = "workspacekit-layout-module-style";

export const LAYOUT_MODULE_CSS = `
  .workspacekit-ui-standalone-content.workspacekit-layout-blueprint-host {
    display: block;
    padding: 0;
    overflow: hidden;
  }
  .workspacekit-ui-command .workspacekit-layout-icon {
    display: grid;
    place-items: center;
    width: var(--workspacekit-layout-command-icon-size, 22px);
    height: var(--workspacekit-layout-command-icon-size, 22px);
    max-width: 100%;
    max-height: 100%;
    line-height: 0;
  }
  .workspacekit-ui-command .workspacekit-layout-icon > svg {
    display: block;
    width: 100% !important;
    height: 100% !important;
    max-width: 100% !important;
    max-height: 100% !important;
  }
  /* The copied NodeAligner SVGs carry a legacy #666666 fill. The top-toolbar
     adapter already maps its paths to currentColor; apply the same mapping to
     the WorkspaceKit UI Template command surface. */
  .workspacekit-ui-command {
    color: var(--p-text-color, var(--fg-color, #ddd));
    opacity: 1;
  }
  .workspacekit-ui-command .workspacekit-layout-icon > svg path {
    fill: currentColor !important;
  }
  .workspacekit-ui-command:disabled {
    opacity: .42;
  }
  /* The presentation controls beside the density range are not command-grid
     buttons. Give their inline SVGs an explicit square box and stroke policy;
     otherwise browser-default SVG sizing can compress the viewBox differently
     in each segmented button. */
  .workspacekit-ui-segment .workspacekit-layout-icon,
  .workspacekit-ui-icon-button .workspacekit-layout-icon {
    display: grid;
    place-items: center;
    width: 16px;
    height: 16px;
    flex: 0 0 16px;
    line-height: 0;
  }
  .workspacekit-ui-segment .workspacekit-layout-icon > svg,
  .workspacekit-ui-icon-button .workspacekit-layout-icon > svg {
    display: block;
    width: 100%;
    height: 100%;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
`;

export function ensureLayoutModuleStyles(document = globalThis.document) {
  if (!document?.createElement || !document?.head) return false;
  if (document.getElementById?.(STYLE_ID)) return true;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = LAYOUT_MODULE_CSS;
  document.head.append(style);
  return true;
}
