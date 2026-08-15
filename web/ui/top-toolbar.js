import {
  LEGACY_LAYOUT_COMMANDS,
  legacyLayoutCommandIcon,
} from "../core/legacy-command-registry.js";
import { ensureTopToolbarStyles } from "./top-toolbar-styles.js";

export const TOP_TOOLBAR_COMMAND_IDS = Object.freeze([
  "workspacekit.layout.align.left",
  "workspacekit.layout.align.horizontal-center",
  "workspacekit.layout.align.right",
  "workspacekit.layout.align.top",
  "workspacekit.layout.align.vertical-center",
  "workspacekit.layout.align.bottom",
  "workspacekit.layout.distribute.horizontal",
  "workspacekit.layout.distribute.vertical",
]);

/**
 * Adapts the first eight Layout commands to ComfyUI's current top menu.
 * It deliberately contains presentation only: command semantics stay in the
 * shared registry and continue to forward to the verified NodeAligner base.
 */
export function createTopToolbarAdapter({ app, commandState, executeCommand, translate }) {
  ensureTopToolbarStyles(document);
  let root = null;
  let visible = false;

  function attach() {
    const anchor = app.menu?.settingsGroup?.element;
    if (visible && root && anchor && root.parentElement !== anchor.parentElement) {
      anchor.before(root);
    }
  }

  function refresh() {
    if (!root) return;
    attach();
    root.hidden = !visible;
    for (const button of root.querySelectorAll("[data-command-id]")) {
      const commandId = button.dataset.commandId;
      const definition = LEGACY_LAYOUT_COMMANDS[commandId];
      const state = commandState(commandId);
      const label = translate(definition.labelKey);
      const icon = legacyLayoutCommandIcon(commandId);
      button.disabled = !state.enabled;
      button.dataset.commandState = state.enabled ? "available" : "disabled";
      button.title = translate(definition.descriptionKey);
      button.setAttribute("aria-label", label);
      if (icon && button.innerHTML !== icon) button.innerHTML = icon;
    }
  }

  function build() {
    if (root) return;
    root = document.createElement("div");
    root.className = "workspacekit-layout-top-toolbar-group";
    root.setAttribute("role", "group");
    root.setAttribute("aria-label", translate("layout.title"));

    TOP_TOOLBAR_COMMAND_IDS.forEach((commandId, index) => {
      if (index === 3 || index === 6) {
        const divider = document.createElement("span");
        divider.className = "workspacekit-layout-top-toolbar-divider";
        divider.setAttribute("aria-hidden", "true");
        root.append(divider);
      }
      const button = document.createElement("button");
      button.type = "button";
      button.className = "workspacekit-layout-top-toolbar-command";
      button.dataset.commandId = commandId;
      button.addEventListener("click", () => {
        if (!commandState(commandId).enabled) return;
        executeCommand(commandId);
        refresh();
      });
      root.append(button);
    });
  }

  function setToolbarState({ mode, userHidden } = {}) {
    visible = mode === "top" && !userHidden;
    if (visible) build();
    refresh();
  }

  // Capture-phase pointerup ran before ComfyUI had cleared the canvas
  // selection, leaving the previous enabled state visible for one click.
  const refreshAfterCanvasChange = () => queueMicrotask(refresh);
  document.addEventListener("click", refreshAfterCanvasChange);
  document.addEventListener("keyup", refreshAfterCanvasChange, true);

  return Object.freeze({ setToolbarState, refresh });
}
