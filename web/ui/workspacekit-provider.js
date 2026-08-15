import { createPanelUiTemplate as createVendorPanelUiTemplate } from "../vendor/workspacekit-ui/template.js";
import { supportsPanelUiTemplateContract } from "../vendor/workspacekit-ui/compatibility.js";
import { renderLayoutModuleView } from "./layout-module-view.js";

export const WORKSPACEKIT_LAYOUT_PROVIDER_ID = "workspacekit.layout";
export const WORKSPACEKIT_LAYOUT_PROVIDER_VERSION = 1;
export const WORKSPACEKIT_LAYOUT_UI_REQUIREMENTS = Object.freeze({
  requiredMajor: 1,
  requiredCapabilities: Object.freeze([
    "module-header",
    "range-control",
    "segmented-control",
    "icon-button",
    "control-row",
    "command-grid",
  ]),
});

// A host may advertise a compatible major before it has every primitive that
// Layout needs. Treat that as an older host and retain the fully functional
// standalone fallback instead of rendering a partially shared panel.
export function supportsWorkspaceKitLayoutUi(ui) {
  return supportsPanelUiTemplateContract(ui, WORKSPACEKIT_LAYOUT_UI_REQUIREMENTS);
}

/**
 * Creates the public provider object without registering it or owning a
 * sidebar. Layout semantics stay in the injected callbacks from main.js.
 */
export function createWorkspaceKitLayoutProvider({
  app,
  commandState,
  executeCommand,
  toolbarState,
  toggleToolbar,
  setToolbarMode,
  translate,
  onHostClaimed,
}) {
  return Object.freeze({
    apiVersion: WORKSPACEKIT_LAYOUT_PROVIDER_VERSION,
    id: WORKSPACEKIT_LAYOUT_PROVIDER_ID,
    title: "WK Layout",
    icon: "",
    iconKey: "layout",
    // WorkspaceKit must not import Layout locale files. The Provider resolves
    // its own current-language title and retains title as a safe fallback.
    getTitle: () => translate("layout.title"),
    // The host owns the common tab chrome. Layout owns its localized words,
    // so an installed host never has to duplicate Layout's locale catalog.
    tabLabel: translate("layout.tab"),
    tabTooltip: translate("layout.title"),
    onHostClaimed,
    render({
      document = globalThis.document,
      headerHost,
      toolbarHost,
      controlsHost,
      contextHost,
      contentHost,
      surface,
      ui,
    }) {
      // Provider API v1 and the UI Template are versioned independently. An
      // older host can still render Layout through the generated Vendor copy;
      // only a complete compatible host runtime may replace that copy.
      const panelUi = supportsWorkspaceKitLayoutUi(ui)
        ? ui
        : createVendorPanelUiTemplate({ document });
      // Blueprint v1 exposes Header / Toolbar / Controls / Content. Layout
      // has no toolbar, so its density and presentation controls belong in
      // Controls; `contextHost` remains the fallback for older hosts.
      const layoutControlsHost = controlsHost || contextHost;
      const layoutToolbarHost = toolbarHost || null;
      headerHost.hidden = false;
      layoutControlsHost.hidden = false;
      // Use the exact same header / control-band / content spacing vocabulary
      // as WorkspaceKit's built-in Workflows, Nodes, and Templates panels.
      headerHost.classList.add("workspacekit-ui-root", "workspacekit-ui-panel-header-slot", "workspacekit-ui-product-header-slot");
      layoutControlsHost.classList.add("workspacekit-ui-root", "workspacekit-ui-panel-controls-slot", "workspacekit-ui-product-controls-slot");
      contentHost.classList.add("workspacekit-ui-root", "workspacekit-ui-panel-content-slot", "workspacekit-ui-product-content-slot");
      const dispose = renderLayoutModuleView({
        document,
        headerHost,
        toolbarHost: layoutToolbarHost,
        controlsHost: layoutControlsHost,
        contextHost,
        contentHost,
        surface: surface ?? contentHost,
        commandState: (id) => commandState(id, app.canvas, app.graph),
        executeCommand,
        toolbarState,
        toggleToolbar,
        setToolbarMode,
        ui: panelUi,
        // WorkspaceKit owns the shared panel chrome, but Layout owns every
        // word rendered in its B/C/D module regions. Passing the host's
        // translator here leaks raw Layout keys because WorkspaceKit correctly
        // does not duplicate this plugin's locale catalog.
        translate,
      });
      return () => {
        dispose();
        headerHost.hidden = true;
        layoutControlsHost.hidden = true;
        headerHost.classList.remove("workspacekit-ui-root", "workspacekit-ui-panel-header-slot", "workspacekit-ui-product-header-slot");
        layoutControlsHost.classList.remove("workspacekit-ui-root", "workspacekit-ui-panel-controls-slot", "workspacekit-ui-product-controls-slot");
        contentHost.classList.remove("workspacekit-ui-root", "workspacekit-ui-panel-content-slot", "workspacekit-ui-product-content-slot");
      };
    },
  });
}
