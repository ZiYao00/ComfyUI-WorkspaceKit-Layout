import assert from "node:assert/strict";
import test from "node:test";

import { normalizedNodeGeometry } from "../web/core/geometry-service.js";

test("normalizes logical and measured visual geometry without changing its source", () => {
  const node = {
    id: 7,
    pos: [100, -20],
    size: [315, 106],
    flags: {},
    getBounding: () => [100, -50, 315, 136],
  };

  const geometry = normalizedNodeGeometry(node);

  assert.deepEqual(geometry, {
    id: "7",
    position: { x: 100, y: -20 },
    size: { width: 315, height: 106 },
    logicalBounds: {
      left: 100,
      top: -20,
      right: 415,
      bottom: 86,
      width: 315,
      height: 106,
    },
    visualBounds: {
      left: 100,
      top: -50,
      right: 415,
      bottom: 86,
      width: 315,
      height: 136,
    },
    collapsed: false,
  });
  assert.deepEqual(node, {
    id: 7,
    pos: [100, -20],
    size: [315, 106],
    flags: {},
    getBounding: node.getBounding,
  });
});

test("captures collapsed visual bounds and safely falls back on an invalid measurement", () => {
  const collapsed = normalizedNodeGeometry({
    id: "collapsed",
    pos: [450, 350],
    size: [315, 106],
    flags: { collapsed: true },
    getBounding: () => [450, 320, 172.8984375, 30],
  });

  assert.equal(collapsed.collapsed, true);
  assert.deepEqual(collapsed.visualBounds, {
    left: 450,
    top: 320,
    right: 622.8984375,
    bottom: 350,
    width: 172.8984375,
    height: 30,
  });
  assert.deepEqual(
    normalizedNodeGeometry({
      id: "fallback",
      pos: [0, 0],
      size: [100, 40],
      getBounding: () => [0, 0, -1, 40],
    }).visualBounds,
    { left: 0, top: 0, right: 100, bottom: 40, width: 100, height: 40 },
  );
  assert.deepEqual(
    normalizedNodeGeometry({
      id: "throws",
      pos: [0, 0],
      size: [100, 40],
      getBounding: () => {
        throw new Error("unavailable");
      },
    }).visualBounds,
    { left: 0, top: 0, right: 100, bottom: 40, width: 100, height: 40 },
  );
  assert.equal(normalizedNodeGeometry({ id: 1, pos: [0], size: [100, 40] }), null);
  assert.equal(normalizedNodeGeometry({ id: 1, pos: [0, 0], size: [-1, 40] }), null);
});
