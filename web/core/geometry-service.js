function finiteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

function boundsFromRectangle(left, top, width, height) {
  if (![left, top, width, height].every(finiteNumber) || width < 0 || height < 0) {
    return null;
  }

  return Object.freeze({
    left,
    top,
    right: left + width,
    bottom: top + height,
    width,
    height,
  });
}

function measuredVisualBounds(node) {
  if (typeof node?.getBounding !== "function") {
    return null;
  }

  try {
    const [left, top, width, height] = node.getBounding();
    return boundsFromRectangle(left, top, width, height);
  } catch {
    return null;
  }
}

/**
 * Normalize an ordinary ComfyUI node without mutating it. `logicalBounds`
 * reflect stored node position/size; `visualBounds` use a valid ComfyUI
 * getBounding() measurement when available, otherwise safely fall back to
 * the logical rectangle. This does not change any live legacy command.
 */
export function normalizedNodeGeometry(node) {
  const [x, y] = node?.pos ?? [];
  const [width, height] = node?.size ?? [];

  if (
    node?.id == null ||
    ![x, y, width, height].every(finiteNumber) ||
    width < 0 ||
    height < 0
  ) {
    return null;
  }

  const position = Object.freeze({ x, y });
  const size = Object.freeze({ width, height });
  const logicalBounds = boundsFromRectangle(x, y, width, height);
  const visualBounds = measuredVisualBounds(node) ?? logicalBounds;

  return Object.freeze({
    id: String(node.id),
    position,
    size,
    logicalBounds,
    visualBounds,
    collapsed: Boolean(node.flags?.collapsed),
  });
}

function visualEntries(nodes) {
  return nodes
    .map((node) => ({ node, geometry: normalizedNodeGeometry(node) }))
    .filter((entry) => entry.geometry);
}

function visualAxisBounds(entry, axis) {
  return axis === 0
    ? { start: entry.geometry.visualBounds.left, end: entry.geometry.visualBounds.right }
    : { start: entry.geometry.visualBounds.top, end: entry.geometry.visualBounds.bottom };
}

function moveVisualStart(entry, axis, nextStart) {
  const current = visualAxisBounds(entry, axis).start;
  entry.node.pos[axis] += nextStart - current;
}

/**
 * Align node edges using the rectangle the user can actually see.  This is
 * deliberately separate from `node.size`: collapsed nodes retain their saved
 * size, but their visual rectangle is smaller and can have a different top.
 */
export function alignNodesByVisualEdge(nodes, axis, edge) {
  const entries = visualEntries(nodes);
  if (!entries.length) return false;

  const target = edge === "start"
    ? Math.min(...entries.map((entry) => visualAxisBounds(entry, axis).start))
    : Math.max(...entries.map((entry) => visualAxisBounds(entry, axis).end));

  for (const entry of entries) {
    const bounds = visualAxisBounds(entry, axis);
    moveVisualStart(entry, axis, edge === "start" ? target : target - (bounds.end - bounds.start));
  }
  return true;
}

/** Align visual centres across the whole selection. */
export function alignNodesByVisualCenter(nodes, axis) {
  const entries = visualEntries(nodes);
  if (!entries.length) return false;

  const starts = entries.map((entry) => visualAxisBounds(entry, axis).start);
  const ends = entries.map((entry) => visualAxisBounds(entry, axis).end);
  const targetCenter = (Math.min(...starts) + Math.max(...ends)) / 2;
  for (const entry of entries) {
    const bounds = visualAxisBounds(entry, axis);
    moveVisualStart(entry, axis, targetCenter - (bounds.end - bounds.start) / 2);
  }
  return true;
}

/**
 * Evenly distribute visible rectangles while preserving the visible extents
 * of the first and last item.  The function snapshots geometry before moving
 * anything so a collapsed node's measurement cannot affect later siblings.
 */
export function distributeNodesByVisualBounds(nodes, axis) {
  const entries = visualEntries(nodes);
  if (entries.length < 2) return false;

  const ordered = [...entries].sort(
    (left, right) => visualAxisBounds(left, axis).start - visualAxisBounds(right, axis).start,
  );
  const first = visualAxisBounds(ordered[0], axis);
  const last = visualAxisBounds(ordered.at(-1), axis);
  const totalSize = ordered.reduce((sum, entry) => {
    const bounds = visualAxisBounds(entry, axis);
    return sum + bounds.end - bounds.start;
  }, 0);
  const gap = (last.end - first.start - totalSize) / (ordered.length - 1);
  let nextStart = first.start;
  for (const entry of ordered) {
    const bounds = visualAxisBounds(entry, axis);
    moveVisualStart(entry, axis, nextStart);
    nextStart += bounds.end - bounds.start + gap;
  }
  return true;
}
