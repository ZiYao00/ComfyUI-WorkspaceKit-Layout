import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";
import {
  alignNodesByVisualCenter,
  alignNodesByVisualEdge,
  distributeNodesByVisualBounds,
} from "../web/core/geometry-service.js";

const legacySourcePath = new URL("../web/legacy/nodealigner/node_info.js", import.meta.url);

function createLegacyButtonManager(nodes) {
  const canvas = {
    selected_nodes: Object.fromEntries(nodes.map((node, index) => [index, node])),
    dirtyCalls: 0,
    setDirty() { this.dirtyCalls += 1; },
  };
  const context = {
    document: { querySelector: () => null },
    setTimeout() {},
    LGraphCanvas: { active_canvas: canvas },
    __visualGeometry: {
      alignNodesByVisualCenter,
      alignNodesByVisualEdge,
      distributeNodesByVisualBounds,
    },
  };
  context.globalThis = context;
  const source = readFileSync(legacySourcePath, "utf8")
    .replace(/^import \{[\s\S]*?\} from "\.\.\/\.\.\/core\/geometry-service\.js";\r?\n/, "const { alignNodesByVisualCenter, alignNodesByVisualEdge, distributeNodesByVisualBounds } = globalThis.__visualGeometry;\n")
    .replace(/\npollForCanvas\(\);[\s\S]*$/, "\nglobalThis.__buttonManager = ButtonManager;\n");
  vm.runInNewContext(source, context, { filename: legacySourcePath.pathname });
  return { manager: context.__buttonManager, canvas };
}

function fourNodes() {
  return [
    { id: 1, pos: [20, 30], size: [60, 30] },
    { id: 2, pos: [160, 90], size: [40, 60] },
    { id: 3, pos: [310, 200], size: [90, 50] },
    { id: 4, pos: [460, 260], size: [30, 100] },
  ];
}

test("six base alignments treat four selected nodes as one selection", () => {
  const cases = [
    ["alignLeft", 0, [20, 20, 20, 20]],
    ["alignRight", 0, [430, 450, 400, 460]],
    ["alignTop", 1, [30, 30, 30, 30]],
    ["alignBottom", 1, [330, 300, 310, 260]],
    ["alignCenterVertically", 0, [225, 235, 210, 240]],
    ["alignCenterHorizontally", 1, [180, 165, 170, 145]],
  ];
  for (const [method, axis, expected] of cases) {
    const nodes = fourNodes();
    const { manager, canvas } = createLegacyButtonManager(nodes);
    manager[method]();
    assert.deepEqual(nodes.map((node) => node.pos[axis]), expected, method);
    assert.equal(canvas.dirtyCalls, 1, method);
  }
});

function collapsedNode(id, pos, size, visualOffset, visualSize) {
  return {
    id,
    pos: [...pos],
    size: [...size],
    flags: { collapsed: true },
    getBounding() {
      return [
        this.pos[0] + visualOffset[0],
        this.pos[1] + visualOffset[1],
        visualSize[0],
        visualSize[1],
      ];
    },
  };
}

function visibleBounds(node) {
  const [left, top, width, height] = node.getBounding?.() ?? [node.pos[0], node.pos[1], node.size[0], node.size[1]];
  return { left, top, right: left + width, bottom: top + height };
}

test("all eight position commands use visible bounds for mixed collapsed selections", () => {
  const factories = [
    () => ({ id: 1, pos: [20, 30], size: [100, 80] }),
    () => collapsedNode(2, [240, 130], [320, 180], [12, -10], [150, 30]),
    () => ({ id: 3, pos: [530, 250], size: [80, 60] }),
  ];

  for (const [method, axis, edge] of [
    ["alignLeft", 0, "left"], ["alignRight", 0, "right"],
    ["alignTop", 1, "top"], ["alignBottom", 1, "bottom"],
  ]) {
    const nodes = factories.map((factory) => factory());
    const { manager } = createLegacyButtonManager(nodes);
    manager[method]();
    const values = nodes.map((node) => visibleBounds(node)[edge]);
    assert.ok(values.every((value) => value === values[0]), method);
  }

  for (const [method, axis] of [["alignCenterVertically", 0], ["alignCenterHorizontally", 1]]) {
    const nodes = factories.map((factory) => factory());
    const { manager } = createLegacyButtonManager(nodes);
    manager[method]();
    const values = nodes.map((node) => {
      const bounds = visibleBounds(node);
      return axis === 0 ? (bounds.left + bounds.right) / 2 : (bounds.top + bounds.bottom) / 2;
    });
    assert.ok(values.every((value) => value === values[0]), method);
  }

  for (const [method, axis] of [["horizontalDistribution", 0], ["verticalDistribution", 1]]) {
    const nodes = factories.map((factory) => factory());
    const { manager } = createLegacyButtonManager(nodes);
    const untouchedAxis = axis === 0 ? 1 : 0;
    const before = nodes.map((node) => node.pos[untouchedAxis]);
    manager[method]();
    const ordered = [...nodes].sort((left, right) => {
      const first = visibleBounds(left);
      const second = visibleBounds(right);
      return axis === 0 ? first.left - second.left : first.top - second.top;
    });
    const gaps = ordered.slice(1).map((node, index) => {
      const previous = visibleBounds(ordered[index]);
      const current = visibleBounds(node);
      return axis === 0 ? current.left - previous.right : current.top - previous.bottom;
    });
    assert.ok(gaps.every((gap) => Math.abs(gap - gaps[0]) < 1e-9), method);
    assert.deepEqual(nodes.map((node) => node.pos[untouchedAxis]), before, `${method} keeps the other axis`);
  }
});
