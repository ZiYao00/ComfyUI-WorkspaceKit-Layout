import assert from "node:assert/strict";
import test from "node:test";

import { resolveStandalonePanelUi } from "../web/ui/standalone-layout-panel.js";
import { createPanelUiTemplateContract } from "../web/vendor/workspacekit-ui/compatibility.js";
import { PANEL_UI_TEMPLATE_VERSION } from "../web/vendor/workspacekit-ui/version.js";

class FakeElement {
  constructor() {
    this.children = [];
    this.classList = { add() {}, remove() {} };
    this.style = { setProperty() {} };
  }
  append(...items) { this.children.push(...items); }
  setAttribute() {}
  addEventListener() {}
}

class FakeDocument {
  constructor() { this.head = new FakeElement(); }
  createElement() { return new FakeElement(); }
  getElementById() { return null; }
}

test("uses the shipped Vendor UI Template when WorkspaceKit is unavailable", () => {
  const ui = resolveStandalonePanelUi(new FakeDocument(), {});
  assert.equal(ui.version, PANEL_UI_TEMPLATE_VERSION);
  assert.equal(typeof ui.createStandaloneShell, "function");
  assert.equal(typeof ui.createContentSlots, "function");
});

test("prefers a complete compatible WorkspaceKit UI Template at runtime", () => {
  const document = new FakeDocument();
  const hostUi = {
    supports: () => true,
    contract: createPanelUiTemplateContract({ major: 1, version: "1.3.1" }),
    createModuleHeader() {}, createRangeControl() {}, createSegmentedControl() {},
    createIconButton() {}, createControlRow() {}, createCommandGrid() {},
  };
  const ui = resolveStandalonePanelUi(document, {
    WorkspaceKitPanelUITemplate: { supports: () => true, create: () => hostUi },
  });
  assert.equal(ui, hostUi);
});

test("accepts a WorkspaceKit 2.0 host when it explicitly supplies the v1 adapter", () => {
  const document = new FakeDocument();
  const hostUi = {
    supports: (major) => major === 1,
    contract: createPanelUiTemplateContract({ major: 1, version: "2.0.0-v1-adapter" }),
    createModuleHeader() {}, createRangeControl() {}, createSegmentedControl() {},
    createIconButton() {}, createControlRow() {}, createCommandGrid() {},
  };
  const ui = resolveStandalonePanelUi(document, {
    WorkspaceKitPanelUITemplate: { supports: (major) => major === 1, create: () => hostUi },
  });
  assert.equal(ui, hostUi);
});

test("uses the shipped Vendor when a pure WorkspaceKit 2.0 host cannot satisfy v1", () => {
  const document = new FakeDocument();
  const pureV2 = {
    supports: (major) => major === 2,
    contract: createPanelUiTemplateContract({ major: 2, version: "2.0.0" }),
  };
  const ui = resolveStandalonePanelUi(document, {
    WorkspaceKitPanelUITemplate: { supports: (major) => major === 2, create: () => pureV2 },
  });
  assert.equal(ui.version, PANEL_UI_TEMPLATE_VERSION);
  assert.notEqual(ui, pureV2);
});
