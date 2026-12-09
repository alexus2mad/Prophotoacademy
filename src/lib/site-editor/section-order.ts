/** The first region is pinned: it holds the page heading, the main image and the header style. */
export const pinnedRegion = 'hero';

/**
 * Returns a complete order of the designed regions. Unknown and repeated ids are dropped, regions
 * the saved order does not list are inserted after their designed predecessor, and the pinned
 * region comes first.
 */
export function normalizeSectionOrder(saved: readonly string[] | undefined, designed: string[]) {
  const known = new Set(designed);
  const order: string[] = [];
  for (const id of saved ?? []) if (known.has(id) && !order.includes(id)) order.push(id);
  for (const [index, id] of designed.entries()) {
    if (order.includes(id)) continue;
    const previous = designed
      .slice(0, index)
      .reverse()
      .find((item) => order.includes(item));
    order.splice(previous === undefined ? 0 : order.indexOf(previous) + 1, 0, id);
  }
  if (known.has(pinnedRegion)) order.splice(order.indexOf(pinnedRegion), 1);
  return known.has(pinnedRegion) ? [pinnedRegion, ...order] : order;
}

/** True when `order` lists every designed region exactly once and starts with the pinned one. */
export function isCompleteSectionOrder(order: readonly string[], designed: string[]) {
  return (
    order.length === designed.length &&
    new Set(order).size === order.length &&
    order.every((id) => designed.includes(id)) &&
    (!designed.includes(pinnedRegion) || order[0] === pinnedRegion)
  );
}

/** Moves `id` before `beforeId` (or to the end). Returns the same array when nothing changes. */
export function reorderRegions(order: string[], id: string, beforeId?: string) {
  if (id === pinnedRegion || id === beforeId || !order.includes(id)) return order;
  if (beforeId !== undefined && (!order.includes(beforeId) || beforeId === pinnedRegion))
    return order;
  const at = order.indexOf(id);
  if ((beforeId === undefined && at === order.length - 1) || order[at + 1] === beforeId)
    return order;
  const rest = order.filter((item) => item !== id);
  rest.splice(beforeId === undefined ? rest.length : rest.indexOf(beforeId), 0, id);
  return rest;
}
