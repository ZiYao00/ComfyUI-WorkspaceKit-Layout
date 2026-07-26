import assert from "node:assert/strict";
import test from "node:test";

import { renderLayoutModuleView } from "../web/ui/layout-module-view.js";
import { LAYOUT_MODULE_CSS } from "../web/ui/layout-module-style.js";

test("keeps legacy Layout SVG dimensions inside shared command buttons", () => {
  assert.match(LAYOUT_MODULE_CSS, /\.workspacekit-ui-command \.workspacekit-layout-icon/);
  assert.match(LAYOUT_MODULE_CSS, /height: 100% !important/);
  assert.match(LAYOUT_MODULE_CSS, /--workspacekit-layout-command-icon-size/);
  assert.match(LAYOUT_MODULE_CSS, /workspacekit-ui-segment \.workspacekit-layout-icon/);
  assert.match(LAYOUT_MODULE_CSS, /width: 16px/);
  assert.match(LAYOUT_MODULE_CSS, /stroke-linejoin: round/);
});

class FakeElement {
  constructor(tagName) {
    this.tagName = tagName;
    this.children = [];
    this.dataset = {};
    this.attributes = new Map();
    this.listeners = new Map();
    this.style = { setProperty: (name, value) => { this.style[name] = value; } };
  }
  append(...items) { this.children.push(...items); }
  replaceChildren(...items) { this.children = [...items]; }
  setAttribute(name, value) { this.attributes.set(name, value); }
  addEventListener(type, listener) {
    const listeners = this.listeners.get(type) ?? [];
    listeners.push(listener);
    this.listeners.set(type, listeners);
  }
  removeEventListener(type, listener) {
    this.listeners.set(type, (this.listeners.get(type) ?? []).filter((item) => item !== listener));
  }
  trigger(type) {
    for (const listener of this.listeners.get(type) ?? []) listener({ currentTarget: this });
  }
}

class FakeDocument {
  constructor() { this.listeners = new Map(); }
  createElement(tagName) { return new FakeElement(tagName); }
  querySelector() { return null; }
  addEventListener(type, listener) {
    const listeners = this.listeners.get(type) ?? [];
    listeners.push(listener);
    this.listeners.set(type, listeners);
  }
  removeEventListener(type, listener) {
    this.listeners.set(type, (this.listeners.get(type) ?? []).filter((item) => item !== listener));
  }
}

function descendants(element, predicate) {
  const found = [];
  for (const child of element.children) {
    if (predicate(child)) found.push(child);
    found.push(...descendants(child, predicate));
  }
  return found;
}

function createHostUi(document, calls) {
  const button = (className, { label, content, onPress } = {}) => {
    const element = new FakeElement("button");
    element.className = className;
    element.textContent = label || "";
    if (content) element.append(content);
    if (onPress) element.addEventListener("click", onPress);
    return element;
  };
  return {
    supports: (major) => major === 1,
    createModuleHeader({ title }) {
      calls.push("header");
      const element = new FakeElement("div"); element.className = "host-header";
      const titleElement = new FakeElement("div"); titleElement.textContent = title;
      const status = new FakeElement("div"); element.append(titleElement, status);
      return { element, title: titleElement, status, setStatus(value) { status.textContent = value; status.title = value; } };
    },
    createRangeControl({ onInput }) {
      calls.push("range");
      const element = new FakeElement("label"); element.className = "host-range";
      const input = new FakeElement("input"); input.value = "22"; input.addEventListener("input", () => onInput(input.value));
      const value = new FakeElement("output"); element.append(input, value);
      return { element, input, value, setValue(next) { input.value = String(next); value.textContent = `${Math.round(next)}px`; } };
    },
    createSegmentedControl({ options }) {
      calls.push("segmented");
      const element = new FakeElement("div"); element.className = "host-segmented";
      const buttons = new Map(options.map((option) => {
        const item = button("host-segment", option); item.dataset = {}; element.append(item); return [option.id, item];
      }));
      return { element, buttons, setValue() {} };
    },
    createIconButton(options) { calls.push("icon-button"); return button("host-icon-button", options); },
    createControlRow({ leading, trailing }) {
      calls.push("control-row");
      const element = new FakeElement("div"); element.className = "host-control-row"; element.append(leading, ...trailing);
      return { element };
    },
    createCommandGrid({ commands }) {
      calls.push("command-grid");
      const element = new FakeElement("div"); element.className = "host-command-grid";
      const buttons = new Map(commands.map((command) => {
        const item = button("host-command", command); element.append(item); return [command.id, item];
      }));
      return { element, buttons };
    },
  };
}

test("requires the shared UI Template and mounts into the named Blueprint controls slot", () => {
  const document = new FakeDocument();
  const storageValues = new Map();
  const storage = { getItem: (key) => storageValues.get(key) ?? null, setItem: (key, value) => storageValues.set(key, value) };
  const headerHost = new FakeElement("div");
  const contextHost = new FakeElement("div");
  const toolbarHost = new FakeElement("div");
  const controlsHost = new FakeElement("div");
  const contentHost = new FakeElement("div");
  const surface = new FakeElement("section");
  const executed = [];
  const translate = (key, values = {}) => key === "layout.selected" ? `Selected ${values.count}` : key;
  const commandState = (id) => ({ enabled: id !== "workspacekit.layout.align.left", selectedCount: 3 });
  const calls = [];
  const dispose = renderLayoutModuleView({
    document, storage, headerHost, contextHost, toolbarHost, controlsHost, contentHost, surface,
    commandState,
    executeCommand: (id) => executed.push(id),
    toolbarState: () => ({ mode: "selection", userHidden: false }),
    toggleToolbar: () => executed.push("toggle"),
    setToolbarMode: (mode) => executed.push(`mode:${mode}`),
    translate,
    ui: createHostUi(document, calls),
  });

  assert.equal(headerHost.children.length, 1);
  assert.equal(contextHost.children.length, 0);
  assert.equal(toolbarHost.children.length, 0);
  assert.equal(toolbarHost.hidden, true);
  assert.equal(controlsHost.children.length, 1);
  assert.equal(contentHost.children.length, 1);
  assert.deepEqual(calls, ["header", "range", "segmented", "icon-button", "control-row", "command-grid"]);
  const grid = contentHost.children[0];
  assert.equal(grid.className, "host-command-grid");
  const commandButtons = descendants(grid, (element) => element.className === "host-command");
  assert.equal(commandButtons.length, 12);
  assert.equal(commandButtons[0].disabled, true);
  commandButtons[1].trigger("click");
  assert.deepEqual(executed, ["workspacekit.layout.align.horizontal-center"]);

  const slider = descendants(controlsHost, (element) => element.className === "host-range")[0].children[0];
  slider.value = "24";
  slider.trigger("input");
  assert.equal(storageValues.get("WorkspaceKitLayoutCommandIconSize"), "24");
  assert.equal(surface.style["--workspacekit-layout-command-icon-size"], "24px");
  assert.equal(document.listeners.get("click").length, 1);

  dispose();
  assert.equal(headerHost.children.length, 0);
  assert.equal(contextHost.children.length, 0);
  assert.equal(toolbarHost.children.length, 0);
  assert.equal(controlsHost.children.length, 0);
  assert.equal(contentHost.children.length, 0);
  assert.equal(document.listeners.get("click").length, 0);
  assert.equal(document.listeners.get("keyup").length, 0);
  assert.equal(document.listeners.get("workspacekit-layout:toolbar-visibility").length, 0);
});

test("rejects a missing UI Template instead of recreating a second Layout visual system", () => {
  const document = new FakeDocument();
  assert.throws(() => renderLayoutModuleView({
    document,
    headerHost: new FakeElement("div"),
    contextHost: new FakeElement("div"),
    controlsHost: new FakeElement("div"),
    contentHost: new FakeElement("div"),
    commandState() { return { enabled: true, selectedCount: 0 }; },
    executeCommand() {}, toolbarState() { return { mode: "pinned", userHidden: false }; },
    toggleToolbar() {}, setToolbarMode() {}, translate: (key) => key,
  }), /complete WorkspaceKit Panel UI Template/);
});

test("uses compatible host UI primitives without legacy Layout chrome", () => {
  const document = new FakeDocument();
  const headerHost = new FakeElement("div");
  const contextHost = new FakeElement("div");
  const toolbarHost = new FakeElement("div");
  const controlsHost = new FakeElement("div");
  const contentHost = new FakeElement("div");
  const calls = [];
  const dispose = renderLayoutModuleView({
    document,
    storage: { getItem() { return null; }, setItem() {} },
    headerHost, contextHost, toolbarHost, controlsHost, contentHost, surface: new FakeElement("section"),
    ui: createHostUi(document, calls),
    commandState() { return { enabled: true, selectedCount: 2 }; },
    executeCommand() {}, toolbarState() { return { mode: "selection", userHidden: false }; },
    toggleToolbar() {}, setToolbarMode() {}, translate: (key, values = {}) => key === "layout.selected" ? `Selected ${values.count}` : key,
  });

  assert.deepEqual(calls, ["header", "range", "segmented", "icon-button", "control-row", "command-grid"]);
  assert.equal(headerHost.children[0].className, "host-header");
  assert.equal(contextHost.children.length, 0);
  assert.equal(toolbarHost.hidden, true);
  assert.equal(controlsHost.children[0].className, "host-control-row");
  assert.equal(contentHost.children[0].className, "host-command-grid");
  assert.equal(headerHost.children[0].children[1].textContent, "Selected 2");
  dispose();
});
