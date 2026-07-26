/**
 * Read the modern ComfyUI selection without exposing its mutable container.
 * This intentionally accepts only canvas/graph values so future command
 * surfaces can share the same filtered, stable node list.
 */
export function selectedGraphNodes(canvas, fallbackGraph) {
  const graphNodes = new Set(canvas?.graph?._nodes ?? fallbackGraph?._nodes ?? []);
  const selectedItems = canvas?.selectedItems;

  if (!selectedItems || typeof selectedItems[Symbol.iterator] !== "function") {
    return [];
  }

  return [...selectedItems]
    .filter((item) => graphNodes.has(item))
    .sort((left, right) => Number(left.id) - Number(right.id));
}

export function asLegacySelectedNodes(nodes) {
  return Object.fromEntries(nodes.map((node) => [node.id, node]));
}
