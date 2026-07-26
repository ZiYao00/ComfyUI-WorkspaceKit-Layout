// Layout ships a generated copy so it remains a complete standalone plugin.
// When a compatible WorkspaceKit host is present, it wins at runtime so Layout
// immediately receives the host's newer UI Template without duplicating UI.
import { createPanelUiTemplate as createVendorPanelUiTemplate } from "../vendor/workspacekit-ui/template.js";
import { renderLayoutModuleView } from "./layout-module-view.js?layoutModuleView=1";
import { supportsWorkspaceKitLayoutUi } from "./workspacekit-provider.js";

const PANEL_ID = "workspacekit-layout-panel";
const SIDEBAR_ICON_STYLE_ID = "workspacekit-layout-sidebar-emoji-style";

function ensureSidebarEmojiIconStyle(document) {
  if (document.getElementById(SIDEBAR_ICON_STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = SIDEBAR_ICON_STYLE_ID;
  style.textContent = `
    .workspacekit-layout-panel-tab-button .side-bar-button-icon { display:none; }
    .workspacekit-layout-panel-tab-button .sidebar-icon-wrapper { display:grid; place-items:center; min-width:1.25rem; min-height:1.25rem; }
    .workspacekit-layout-panel-tab-button .sidebar-icon-wrapper::before { content:"📐"; font:normal 1.1rem/1 "Segoe UI Emoji","Apple Color Emoji",sans-serif; }
  `;
  document.head.append(style);
}

export function resolveStandalonePanelUi(document, target = globalThis) {
  const hostTemplate = target.WorkspaceKitPanelUITemplate;
  if (hostTemplate?.supports?.(1) && typeof hostTemplate.create === "function") {
    const hostUi = hostTemplate.create({ document });
    if (supportsWorkspaceKitLayoutUi(hostUi)) return hostUi;
  }
  return createVendorPanelUiTemplate({ document });
}

export function registerStandaloneLayoutPanel({ app, commandState, executeCommand, toolbarState, toggleToolbar, setToolbarMode, translate }) {
  if (typeof app?.extensionManager?.registerSidebarTab !== "function") return false;
  ensureSidebarEmojiIconStyle(document);
  app.extensionManager.registerSidebarTab({
    id: PANEL_ID, icon: "pi pi-minus", title: translate("layout.title"), tooltip: translate("layout.title"), type: "custom",
    render: (host) => {
      host.replaceChildren();
      const ui = resolveStandalonePanelUi(document);
      const chrome = ui.createStandaloneShell({
        title: translate("layout.title"),
        settingsLabel: translate("layout.settings"),
        settingsContent: "⚙",
        onSettings: () => app?.ui?.settings?.showDialog?.(),
      });
      // Standalone Layout uses the exact same Blueprint anatomy as the
      // merged provider. The Vendor copy supplies it when WorkspaceKit is not
      // installed; a compatible host Template replaces it automatically.
      const blueprint = ui.createPanelBlueprint?.();
      const slots = blueprint || ui.createContentSlots();
      // The generated Vendor Template uses the same product slot geometry as
      // the hosted Layout tab, so standalone placement is not a second UI.
      slots.element.classList?.add("workspacekit-ui-product-panel");
      chrome.content.classList.add("workspacekit-layout-blueprint-host");
      chrome.content.replaceChildren(slots.element);
      const dispose = renderLayoutModuleView({
        document,
        headerHost: slots.header,
        toolbarHost: slots.toolbar,
        controlsHost: slots.controls || slots.context,
        contextHost: slots.context,
        contentHost: slots.content, surface: chrome.shell,
        commandState, executeCommand, toolbarState, toggleToolbar, setToolbarMode,
        translate, ui,
      });
      host.append(chrome.shell);
      return dispose;
    },
  });
  return true;
}

// ComfyUI's current public sidebar store destroys custom-tab content before it
// removes the entry. This is called only after WorkspaceKit confirms it can
// host the Provider, so a failed or incompatible host leaves the fallback.
export function unregisterStandaloneLayoutPanel(app) {
  if (typeof app?.extensionManager?.unregisterSidebarTab !== "function") return false;
  app.extensionManager.unregisterSidebarTab(PANEL_ID);
  return true;
}
