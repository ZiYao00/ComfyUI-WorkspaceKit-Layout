import { selectedGraphNodes } from "./selection-service.js";

export const LEGACY_LAYOUT_COMMANDS = Object.freeze({
  "workspacekit.layout.align.left": Object.freeze({ section: "align", labelKey: "layout.align.left", descriptionKey: "layout.align.left.tooltip", legacyButtonSelector: "#alignLeft", minimumSelection: 2 }),
  "workspacekit.layout.align.horizontal-center": Object.freeze({ section: "align", labelKey: "layout.align.horizontalCenter", descriptionKey: "layout.align.horizontalCenter.tooltip", legacyButtonSelector: "#alignCenterVertically", minimumSelection: 2 }),
  "workspacekit.layout.align.right": Object.freeze({ section: "align", labelKey: "layout.align.right", descriptionKey: "layout.align.right.tooltip", legacyButtonSelector: "#alignRight", minimumSelection: 2 }),
  "workspacekit.layout.align.top": Object.freeze({ section: "align", labelKey: "layout.align.top", descriptionKey: "layout.align.top.tooltip", legacyButtonSelector: "#alignTop", minimumSelection: 2 }),
  "workspacekit.layout.align.vertical-center": Object.freeze({ section: "align", labelKey: "layout.align.verticalCenter", descriptionKey: "layout.align.verticalCenter.tooltip", legacyButtonSelector: "#alignCenterHorizontally", minimumSelection: 2 }),
  "workspacekit.layout.align.bottom": Object.freeze({ section: "align", labelKey: "layout.align.bottom", descriptionKey: "layout.align.bottom.tooltip", legacyButtonSelector: "#alignBottom", minimumSelection: 2 }),
  "workspacekit.layout.distribute.horizontal": Object.freeze({ section: "distribution", labelKey: "layout.distribute.horizontal", descriptionKey: "layout.distribute.horizontal.tooltip", legacyButtonSelector: "#horizontalDistribution", minimumSelection: 2 }),
  "workspacekit.layout.distribute.vertical": Object.freeze({ section: "distribution", labelKey: "layout.distribute.vertical", descriptionKey: "layout.distribute.vertical.tooltip", legacyButtonSelector: "#verticalDistribution", minimumSelection: 2 }),
  "workspacekit.layout.size.equal-width": Object.freeze({ section: "size", labelKey: "layout.size.equalWidth", descriptionKey: "layout.size.equalWidth.tooltip", legacyButtonSelector: "#equalWidth", minimumSelection: 2 }),
  "workspacekit.layout.size.equal-min-width": Object.freeze({ section: "size", labelKey: "layout.size.equalMinWidth", descriptionKey: "layout.size.equalMinWidth.tooltip", legacyButtonSelector: "#equalMinWidth", minimumSelection: 2 }),
  "workspacekit.layout.size.equal-height": Object.freeze({ section: "size", labelKey: "layout.size.equalHeight", descriptionKey: "layout.size.equalHeight.tooltip", legacyButtonSelector: "#equalHeight", minimumSelection: 2 }),
  "workspacekit.layout.size.equal-min-height": Object.freeze({ section: "size", labelKey: "layout.size.equalMinHeight", descriptionKey: "layout.size.equalMinHeight.tooltip", legacyButtonSelector: "#equalMinHeight", minimumSelection: 2 }),
});

function commandDefinition(commandId) {
  return LEGACY_LAYOUT_COMMANDS[commandId] ?? null;
}

function legacyToolbarButton(command, root = document) {
  const toolbar = root.querySelector("#alignment-buttons");
  return toolbar?.shadowRoot?.querySelector(command.legacyButtonSelector) ?? null;
}

export function legacyLayoutCommandIcon(commandId, root = document) {
  const command = commandDefinition(commandId);
  return command ? legacyToolbarButton(command, root)?.innerHTML ?? "" : "";
}

export function legacyLayoutCommandState(commandId, canvas, fallbackGraph) {
  const command = commandDefinition(commandId);
  if (!command) return Object.freeze({ enabled: false, selectedCount: 0, minimumSelection: 0, reasonKey: "layout.unknownCommand" });

  const selectedCount = selectedGraphNodes(canvas, fallbackGraph).length;
  const enabled = selectedCount >= command.minimumSelection;
  return Object.freeze({
    enabled,
    selectedCount,
    minimumSelection: command.minimumSelection,
    reasonKey: enabled ? "" : "layout.minimumSelection",
  });
}

/** Transitional registry: no geometry algorithm is duplicated here. */
export function executeLegacyLayoutCommand(commandId, root = document) {
  const command = commandDefinition(commandId);
  if (!command) return Object.freeze({ ok: false, reasonKey: "layout.unknownCommand" });

  const button = legacyToolbarButton(command, root);
  if (!button) return Object.freeze({ ok: false, reasonKey: "layout.legacyNotReady" });

  button.click();
  return Object.freeze({ ok: true, reasonKey: "" });
}
