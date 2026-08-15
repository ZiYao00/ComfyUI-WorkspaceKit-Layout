import {
  LEGACY_LAYOUT_COMMANDS,
  legacyLayoutCommandIcon,
} from "../core/legacy-command-registry.js";
import { presentationIcon } from "./presentation-icons.js";
import { ensureLayoutModuleStyles } from "./layout-module-style.js";

const COMMAND_ICON_SIZE_STORAGE_KEY = "WorkspaceKitLayoutCommandIconSize";
const COMMAND_ICON_SIZE_MIN = 18;
const COMMAND_ICON_SIZE_MAX = 25;
const COMMAND_ICON_SIZE_DEFAULT = 22;

function normalizedCommandIconSize(value) {
  const numeric = Number.parseFloat(value);
  if (!Number.isFinite(numeric)) return COMMAND_ICON_SIZE_DEFAULT;
  return Math.min(COMMAND_ICON_SIZE_MAX, Math.max(COMMAND_ICON_SIZE_MIN, numeric));
}

function savedCommandIconSize(storage) {
  return normalizedCommandIconSize(storage?.getItem(COMMAND_ICON_SIZE_STORAGE_KEY));
}

function trustedIcon(document, markup) {
  const icon = document.createElement("span");
  icon.className = "workspacekit-layout-icon";
  // Layout's own registry and presentation module provide these fixed SVG
  // strings. Keep HTML parsing at this narrow compatibility boundary so the
  // public UI Template continues to accept only text or DOM nodes.
  icon.innerHTML = markup || "•";
  return icon;
}

function replaceTrustedIcon(element, document, markup) {
  if (typeof element.replaceChildren === "function") {
    element.replaceChildren(trustedIcon(document, markup));
  } else {
    element.innerHTML = markup || "•";
  }
}

function supportsHostUi(ui) {
  return Boolean(
    ui?.supports?.(1)
    && typeof ui.createModuleHeader === "function"
    && typeof ui.createControlRow === "function"
    && typeof ui.createRangeControl === "function"
    && typeof ui.createSegmentedControl === "function"
    && typeof ui.createIconButton === "function"
    && typeof ui.createCommandGrid === "function",
  );
}

/**
 * Renders the Layout-owned B/C/D regions into caller-owned slots.
 *
 * The caller owns the A-area/sidebar lifecycle. This view deliberately knows
 * nothing about ComfyUI sidebar registration or WorkspaceKit internals: all
 * layout semantics remain injected through the existing command callbacks.
 *
 * Visual boundary: this module deliberately has no Layout-specific DOM/CSS
 * fallback. Both standalone and merged callers resolve a complete WorkspaceKit
 * Panel UI Template first (host runtime or generated Vendor copy). Keeping an
 * inline fallback here previously allowed a second design source to return,
 * which broke the product requirement that both modes share one UI.
 */
export function renderLayoutModuleView({
  document = globalThis.document,
  storage = globalThis.localStorage,
  headerHost,
  contextHost,
  toolbarHost = null,
  controlsHost = contextHost,
  contentHost,
  surface = contentHost,
  commandState,
  executeCommand,
  toolbarState,
  toggleToolbar,
  setToolbarMode,
  translate,
  ui = null,
}) {
  if (!document?.createElement || !headerHost || !controlsHost || !contentHost || !supportsHostUi(ui)) {
    throw new TypeError("Layout module view requires a complete WorkspaceKit Panel UI Template and Header/Controls/Content hosts.");
  }

  ensureLayoutModuleStyles(document);

  headerHost.replaceChildren();
  controlsHost.replaceChildren();
  contentHost.replaceChildren();
  // Layout has no search or immediate action toolbar. Hide the optional
  // Blueprint band rather than rendering a decorative empty divider.
  if (toolbarHost) {
    toolbarHost.replaceChildren();
    toolbarHost.hidden = true;
  }

  const densityLabel = translate("layout.displaySize");
  const modeSpecs = [
    ["pinned", "layout.toolbar.pinned"],
    ["selection", "layout.toolbar.selection"],
    ["top", "layout.toolbar.top"],
  ];
  let refresh = () => {};
  let status;
  let setStatus;
  let densityControl = null;
  let modeControl = null;
  let modes = [];
  let toggle;
  let buttons;

  const onToggle = () => { toggleToolbar?.(); refresh(); };
  const onHostMode = (mode) => { setToolbarMode?.(mode); refresh(); };

  const header = ui.createModuleHeader({ title: translate("layout.headerTitle") });
  status = header.status;
  setStatus = header.setStatus;
  densityControl = ui.createRangeControl({
    label: densityLabel,
    value: COMMAND_ICON_SIZE_DEFAULT,
    min: COMMAND_ICON_SIZE_MIN,
    max: COMMAND_ICON_SIZE_MAX,
    step: 0.25,
    formatValue: (value) => `${Math.round(value)}px`,
    onInput: (value) => applyDensity(value, true),
  });
  modeControl = ui.createSegmentedControl({
    label: translate("layout.toolbar.pinned"),
    options: modeSpecs.map(([value, key]) => ({
      id: value,
      label: translate(key),
      content: trustedIcon(document, presentationIcon(`layout.toolbar.mode.${value}`)),
    })),
    onChange: onHostMode,
  });
  modes = modeSpecs.map(([value, key]) => {
    const button = modeControl.buttons.get(value);
    button.dataset.mode = value;
    return { button, key };
  });
  toggle = ui.createIconButton({
    label: translate("layout.toolbar.hideAll"),
    content: trustedIcon(document, presentationIcon("layout.toolbar.hide")),
    onPress: onToggle,
  });
  const context = ui.createControlRow({
    leading: densityControl.element,
    trailing: [modeControl.element, toggle],
  });
  const grid = ui.createCommandGrid({
    columns: 6,
    commands: Object.entries(LEGACY_LAYOUT_COMMANDS).map(([id, command]) => ({
      id,
      label: translate(command.labelKey),
      content: trustedIcon(document, legacyLayoutCommandIcon(id, document)),
      onPress: () => {
        const state = commandState(id);
        if (state.enabled) executeCommand(id);
        refresh();
      },
    })),
  });
  buttons = [...grid.buttons].map(([id, button]) => ({ id, button }));
  headerHost.append(header.element);
  controlsHost.append(context.element);
  contentHost.append(grid.element);

  refresh = () => {
    const state = commandState("workspacekit.layout.align.left");
    setStatus(translate("layout.selected", { count: state.selectedCount }));
    for (const item of buttons) {
      const enabled = commandState(item.id).enabled;
      item.button.disabled = !enabled;
      item.button.dataset.commandState = enabled ? "available" : "disabled";
    }
    const toolbar = toolbarState?.() ?? { visible: false, mode: "pinned" };
    modeControl?.setValue(toolbar.mode || "pinned");
    for (const mode of modes) {
      const active = mode.button.dataset.mode === (toolbar.mode || "pinned");
      mode.button.setAttribute("aria-checked", String(active));
      const label = translate(mode.key);
      mode.button.title = label;
      mode.button.setAttribute("aria-label", label);
    }
    const userHidden = Boolean(toolbar.userHidden);
    const label = translate(userHidden ? "layout.toolbar.restore" : "layout.toolbar.hideAll");
    toggle.setAttribute("aria-pressed", String(userHidden));
    toggle.title = label;
    toggle.setAttribute("aria-label", label);
    replaceTrustedIcon(toggle, document, presentationIcon(userHidden ? "layout.toolbar.show" : "layout.toolbar.hide"));
  };
  const applyDensity = (value, persist = false) => {
    const size = normalizedCommandIconSize(value);
    surface?.style?.setProperty("--workspacekit-layout-command-icon-size", `${size}px`);
    if (densityControl) densityControl.setValue(size);
    if (persist) storage?.setItem(COMMAND_ICON_SIZE_STORAGE_KEY, String(size));
  };
  // ComfyUI finalizes a canvas selection during its click handler. A document
  // bubble listener runs after it; capture-phase pointerup read one state old.
  const onRefresh = () => queueMicrotask(refresh);
  document.addEventListener("click", onRefresh);
  document.addEventListener("keyup", onRefresh, true);
  document.addEventListener("workspacekit-layout:toolbar-visibility", refresh);
  applyDensity(savedCommandIconSize(storage));
  refresh();

  return () => {
    document.removeEventListener("click", onRefresh);
    document.removeEventListener("keyup", onRefresh, true);
    document.removeEventListener("workspacekit-layout:toolbar-visibility", refresh);
    headerHost.replaceChildren();
    controlsHost.replaceChildren();
    contentHost.replaceChildren();
    if (toolbarHost) toolbarHost.replaceChildren();
  };
}
