import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

import {
  executeLegacyLayoutCommand,
  legacyLayoutCommandState,
} from "../web/core/legacy-command-registry.js";
import { normalizeLocale } from "../web/foundation/i18n.js";

test("reports left-align availability from supported selected nodes", () => {
  const graph = { _nodes: [{ id: 1 }, { id: 2 }, { id: 3 }] };
  const canvas = { selectedItems: new Set([graph._nodes[2], graph._nodes[0]]) };

  assert.deepEqual(
    legacyLayoutCommandState("workspacekit.layout.align.left", canvas, graph),
    { enabled: true, selectedCount: 2, minimumSelection: 2, reasonKey: "" },
  );
  assert.deepEqual(
    legacyLayoutCommandState("workspacekit.layout.align.left", { selectedItems: new Set() }, graph),
    { enabled: false, selectedCount: 0, minimumSelection: 2, reasonKey: "layout.minimumSelection" },
  );
});

test("forwards all public layout commands to their legacy toolbar buttons", () => {
  const clicks = { left: 0, horizontalCenter: 0, right: 0, top: 0, verticalCenter: 0, bottom: 0, horizontalDistribution: 0, verticalDistribution: 0, equalWidth: 0, equalMinWidth: 0, equalHeight: 0, equalMinHeight: 0 };
  const buttons = {
    "#alignLeft": { click: () => (clicks.left += 1) },
    "#alignCenterVertically": { click: () => (clicks.horizontalCenter += 1) },
    "#alignRight": { click: () => (clicks.right += 1) },
    "#alignTop": { click: () => (clicks.top += 1) },
    "#alignCenterHorizontally": { click: () => (clicks.verticalCenter += 1) },
    "#alignBottom": { click: () => (clicks.bottom += 1) },
    "#horizontalDistribution": { click: () => (clicks.horizontalDistribution += 1) },
    "#verticalDistribution": { click: () => (clicks.verticalDistribution += 1) },
    "#equalWidth": { click: () => (clicks.equalWidth += 1) },
    "#equalMinWidth": { click: () => (clicks.equalMinWidth += 1) },
    "#equalHeight": { click: () => (clicks.equalHeight += 1) },
    "#equalMinHeight": { click: () => (clicks.equalMinHeight += 1) },
  };
  const root = {
    querySelector: (selector) =>
      selector === "#alignment-buttons"
        ? { shadowRoot: { querySelector: (buttonSelector) => buttons[buttonSelector] ?? null } }
        : null,
  };

  assert.deepEqual(executeLegacyLayoutCommand("workspacekit.layout.align.left", root), {
    ok: true,
    reasonKey: "",
  });
  assert.deepEqual(executeLegacyLayoutCommand("workspacekit.layout.align.top", root), {
    ok: true,
    reasonKey: "",
  });
  for (const commandId of [
    "workspacekit.layout.align.horizontal-center",
    "workspacekit.layout.align.right",
    "workspacekit.layout.align.vertical-center",
    "workspacekit.layout.align.bottom",
    "workspacekit.layout.distribute.horizontal",
    "workspacekit.layout.distribute.vertical",
    "workspacekit.layout.size.equal-width",
    "workspacekit.layout.size.equal-min-width",
    "workspacekit.layout.size.equal-height",
    "workspacekit.layout.size.equal-min-height",
  ]) {
    assert.deepEqual(executeLegacyLayoutCommand(commandId, root), { ok: true, reasonKey: "" });
  }
  assert.deepEqual(clicks, { left: 1, horizontalCenter: 1, right: 1, top: 1, verticalCenter: 1, bottom: 1, horizontalDistribution: 1, verticalDistribution: 1, equalWidth: 1, equalMinWidth: 1, equalHeight: 1, equalMinHeight: 1 });
  assert.deepEqual(executeLegacyLayoutCommand("unknown", root), {
    ok: false,
    reasonKey: "layout.unknownCommand",
  });
});

test("normalizes ComfyUI locales to the supported bilingual set", () => {
  assert.equal(normalizeLocale("zh-CN"), "zh-CN");
  assert.equal(normalizeLocale("zh-TW"), "zh-CN");
  assert.equal(normalizeLocale("en-US"), "en-US");
});

test("keeps the legacy floating toolbar out of an active WorkspaceKit shell", async () => {
  const source = await readFile(new URL("../web/legacy/nodealigner/node_info.js", import.meta.url), "utf8");
  assert.match(source, /body:has\(\.workspace2-shell\) #alignment-buttons/);
  assert.doesNotMatch(source, /body:has\(\.workspace2-panel\) #alignment-buttons/);
});

test("does not evaluate an undeclared legacy toolbar state during module startup", async () => {
  const source = await readFile(new URL("../web/legacy/nodealigner/node_info.js", import.meta.url), "utf8");
  // `storedMode` already folds the former NodeAligner permanent-mode key into
  // the current three-state mode. A later bare `isPermanent` reference aborts
  // the entire ESM module before Layout can register its Provider.
  assert.doesNotMatch(source, /else if \(isPermanent\)/);
});
