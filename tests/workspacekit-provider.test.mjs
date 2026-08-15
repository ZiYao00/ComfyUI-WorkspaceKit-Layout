import assert from "node:assert/strict";
import test from "node:test";

import {
  WORKSPACEKIT_LAYOUT_PROVIDER_ID,
  createWorkspaceKitLayoutProvider,
  supportsWorkspaceKitLayoutUi,
} from "../web/ui/workspacekit-provider.js";
import { createPanelUiTemplateContract } from "../web/vendor/workspacekit-ui/compatibility.js";

test("exposes the versioned public Layout provider contract", () => {
  const provider = createWorkspaceKitLayoutProvider({
    app: { canvas: {}, graph: {} }, commandState() { return { enabled: false, selectedCount: 0 }; },
    executeCommand() {}, toolbarState() { return {}; }, toggleToolbar() {}, setToolbarMode() {}, translate: (key) => key,
  });
  assert.equal(provider.apiVersion, 1);
  assert.equal(provider.id, WORKSPACEKIT_LAYOUT_PROVIDER_ID);
  assert.equal(provider.icon, "");
  assert.equal(provider.iconKey, "layout");
  assert.equal(provider.tabLabel, "layout.tab");
  assert.equal(provider.tabTooltip, "layout.title");
  assert.equal(typeof provider.render, "function");
});

test("requires the complete host UI primitive set before leaving the fallback path", () => {
  assert.equal(supportsWorkspaceKitLayoutUi({ supports: () => true }), false);
  assert.equal(supportsWorkspaceKitLayoutUi({
    supports: () => true,
    contract: createPanelUiTemplateContract({ major: 1, version: "1.3.0" }),
    createModuleHeader() {},
    createRangeControl() {},
    createSegmentedControl() {},
    createIconButton() {},
    createControlRow() {},
    createCommandGrid() {},
  }), true);
});

class FakeElement {
  constructor(tagName) {
    this.tagName = tagName;
    this.children = [];
    this.dataset = {};
    this.style = { setProperty: (name, value) => { this.style[name] = value; } };
    this.classList = { add() {}, remove() {} };
    this.listeners = new Map();
  }
  append(...items) { this.children.push(...items); }
  replaceChildren(...items) { this.children = [...items]; }
  querySelector() { return null; }
  setAttribute() {}
  addEventListener(type, listener) {
    this.listeners.set(type, [...(this.listeners.get(type) ?? []), listener]);
  }
  removeEventListener(type, listener) {
    this.listeners.set(type, (this.listeners.get(type) ?? []).filter((item) => item !== listener));
  }
}

class FakeDocument {
  constructor() {
    this.head = new FakeElement("head");
    this.listeners = new Map();
  }
  createElement(tagName) { return new FakeElement(tagName); }
  getElementById() { return null; }
  querySelector() { return null; }
  addEventListener(type, listener) {
    this.listeners.set(type, [...(this.listeners.get(type) ?? []), listener]);
  }
  removeEventListener(type, listener) {
    this.listeners.set(type, (this.listeners.get(type) ?? []).filter((item) => item !== listener));
  }
}

test("renders Layout-owned content with its own translator, never the host translator", () => {
  const document = new FakeDocument();
  const layoutTranslate = (key, values = {}) => key === "layout.title" || key === "layout.headerTitle"
    ? "Layout-owned title"
    : key === "layout.selected"
      ? `${values.count} Layout-owned selected`
      : key;
  const provider = createWorkspaceKitLayoutProvider({
    app: { canvas: {}, graph: {} },
    commandState() { return { enabled: false, selectedCount: 0 }; },
    executeCommand() {},
    toolbarState() { return { mode: "top", userHidden: false }; },
    toggleToolbar() {},
    setToolbarMode() {},
    translate: layoutTranslate,
  });
  const headerHost = new FakeElement("div");
  const contextHost = new FakeElement("div");
  const contentHost = new FakeElement("div");

  const dispose = provider.render({
    document,
    headerHost,
    contextHost,
    contentHost,
    surface: new FakeElement("section"),
    translate: () => "HOST TRANSLATOR MUST NOT RENDER LAYOUT",
  });

  const header = headerHost.children[0];
  assert.equal(header.children[0].textContent, "Layout-owned title");
  assert.equal(header.children[1].textContent, "0 Layout-owned selected");
  dispose();
});
