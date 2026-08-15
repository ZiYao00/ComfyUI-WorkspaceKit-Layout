import { app } from "../../scripts/app.js";
import {
  asLegacySelectedNodes,
  selectedGraphNodes,
} from "./core/selection-service.js";
import {
  executeLegacyLayoutCommand,
  legacyLayoutCommandState,
} from "./core/legacy-command-registry.js";
import { configureI18n, t } from "./foundation/i18n.js";
import { registerWorkspaceKitProvider } from "./integrations/workspacekit-adapter.js";
import { registerStandaloneLayoutPanel, unregisterStandaloneLayoutPanel } from "./ui/standalone-layout-panel.js?layoutPanel=5";
import { createTopToolbarAdapter } from "./ui/top-toolbar.js";
import { createWorkspaceKitLayoutProvider } from "./ui/workspacekit-provider.js";

// GPL-3.0 NodeAligner baseline. Retain the upstream file as a compatibility
// unit until its behavior has been characterized and a replacement is proven.
import {
  configureLegacyToolbarTranslations,
  legacyFloatingToolbarState,
  setLegacyFloatingToolbarMode,
  toggleLegacyFloatingToolbar,
} from "./legacy/nodealigner/node_info.js?overlayFix=20260727_r1";

const EXTENSION_NAME = "WorkspaceKit.Layout";
let canvasBridgeTimer = null;
let legacyCanvasFacade = null;
let facadeCanvas = null;
let canvasBridgeInstalled = false;
const commandBridgeContainers = new WeakSet();

function selectedItemsAsLegacyObject(canvas) {
  return asLegacySelectedNodes(selectedGraphNodes(canvas, app.graph));
}

function createLegacyCanvasFacade(canvas) {
  return new Proxy(canvas, {
    get(target, property) {
      if (property === "selected_nodes") {
        return selectedItemsAsLegacyObject(target);
      }

      const value = Reflect.get(target, property, target);
      if (property === "setDirty" && typeof value === "function") {
        return (...args) => {
          const result = value.apply(target, args);
          // NodeAligner changes node geometry directly. Modern ComfyUI also
          // needs both dirty-canvas and graph-change notifications to make the
          // edit saveable through ComfyUI and WorkspaceKit.
          app.graph?.setDirtyCanvas?.(true, true);
          app.graph?.change?.();
          return result;
        };
      }
      return typeof value === "function" ? value.bind(target) : value;
    },
  });
}

function trackLegacyLayoutCommand(event) {
  // Modern ComfyUI keeps its save state and undo stack in the active
  // workflow's ChangeTracker. NodeAligner mutates geometry directly, so its
  // commands must be bracketed as one official change transaction.
  const commandButton = event
    .composedPath()
    .find(
      (item) =>
        item instanceof HTMLButtonElement &&
        item.classList.contains("custom-button"),
    );
  if (!commandButton) {
    return;
  }

  const tracker = app.extensionManager?.workflow?.activeWorkflow?.changeTracker;
  if (
    typeof tracker?.beforeChange !== "function" ||
    typeof tracker?.afterChange !== "function"
  ) {
    return;
  }

  tracker.beforeChange();
  queueMicrotask(() => tracker.afterChange());
}

function installNodeAlignerCanvasBridge() {
  const canvas = app.canvas;
  const legacyCanvasClass =
    typeof LGraphCanvas === "undefined" ? null : LGraphCanvas;

  if (!canvas || !legacyCanvasClass) {
    return false;
  }

  if (facadeCanvas !== canvas) {
    facadeCanvas = canvas;
    legacyCanvasFacade = createLegacyCanvasFacade(canvas);
  }

  // Keep ComfyUI's real canvas untouched. The upstream NodeAligner only reads
  // LGraphCanvas.active_canvas, so it receives a transparent facade whose
  // legacy `selected_nodes` view is derived from modern `selectedItems`.
  if (legacyCanvasClass.active_canvas !== legacyCanvasFacade) {
    legacyCanvasClass.active_canvas = legacyCanvasFacade;
  }

  const toolbar = document.querySelector("#alignment-buttons");
  if (toolbar && !commandBridgeContainers.has(toolbar)) {
    // Shadow-DOM button clicks are composed. Capturing on the host restores
    // the facade immediately before an upstream NodeAligner command runs and
    // records the direct geometry mutation in ComfyUI's official tracker.
    toolbar.addEventListener(
      "click",
      (event) => {
        installNodeAlignerCanvasBridge();
        trackLegacyLayoutCommand(event);
      },
      true,
    );
    commandBridgeContainers.add(toolbar);
  }

  return true;
}

function installNodeAlignerCanvasBridgeWhenReady() {
  if (!installNodeAlignerCanvasBridge()) {
    return false;
  }

  if (!canvasBridgeInstalled) {
    canvasBridgeInstalled = true;
    console.info(
      "[WorkspaceKit Layout] NodeAligner compatibility baseline loaded with the current canvas bridge.",
    );
  }
  return true;
}

canvasBridgeTimer = setInterval(installNodeAlignerCanvasBridgeWhenReady, 100);

app.registerExtension({
  name: EXTENSION_NAME,
  async setup() {
    await configureI18n(app);
    configureLegacyToolbarTranslations(t);
    // NodeAligner's copied canvas poll may create its Shadow DOM after this
    // extension setup has run. Apply the same translator once more after that
    // bounded initialization window so existing elements receive its labels.
    setTimeout(() => configureLegacyToolbarTranslations(t), 1500);
    installNodeAlignerCanvasBridgeWhenReady();
    const topToolbar = createTopToolbarAdapter({
      app,
      commandState: (commandId) => legacyLayoutCommandState(commandId, app.canvas, app.graph),
      executeCommand: (commandId) => executeLegacyLayoutCommand(commandId),
      translate: t,
    });
    topToolbar.setToolbarState(legacyFloatingToolbarState());
    document.addEventListener("workspacekit-layout:toolbar-visibility", (event) => {
      topToolbar.setToolbarState(event.detail);
    });
    const commandState = (commandId) =>
      legacyLayoutCommandState(commandId, app.canvas, app.graph);
    const executeCommand = (commandId) => executeLegacyLayoutCommand(commandId);
    const setToolbarMode = (mode) => {
      setLegacyFloatingToolbarMode(mode);
      topToolbar.setToolbarState(legacyFloatingToolbarState());
    };
    registerStandaloneLayoutPanel({
      app, commandState, executeCommand, toolbarState: legacyFloatingToolbarState,
      toggleToolbar: toggleLegacyFloatingToolbar, setToolbarMode, translate: t,
    });
    const provider = createWorkspaceKitLayoutProvider({
      app, commandState, executeCommand, toolbarState: legacyFloatingToolbarState,
      toggleToolbar: toggleLegacyFloatingToolbar, setToolbarMode, translate: t,
      onHostClaimed: () => unregisterStandaloneLayoutPanel(app),
    });
    const providerRegistration = registerWorkspaceKitProvider(provider);
    if (!providerRegistration.ok) {
      console.warn("[WorkspaceKit Layout] WorkspaceKit provider registration was not accepted", providerRegistration.code);
    }
  },
});
