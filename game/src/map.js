// Branching run map for The Drowned Lantern: 12 floors of choices that all
// converge on the Sunken Cantor. Every path is a different run — rest and
// shop detours trade against elite relics and event gambles.

export const MAP_ROWS = 12; // rows 0..11, boss sits above row 11

function nodeTypeFor(row, rng, forced) {
  if (forced) return forced;
  if (row === 0) return 'combat';
  if (row === MAP_ROWS - 1) return 'rest';
  const roll = rng();
  if (row >= 3 && roll < 0.14) return 'elite';
  if (roll < 0.28) return 'rest';
  if (roll < 0.40) return 'shop';
  if (roll < 0.56) return 'event';
  return 'combat';
}

export function generateMap(rng) {
  const rows = [];
  for (let row = 0; row < MAP_ROWS; row++) {
    const count = row === 0 ? 3 : 3 + Math.floor(rng() * 2); // 3-4 choices
    const nodes = [];
    for (let i = 0; i < count; i++) {
      // Guarantee each mid-run row offers at least one non-combat choice.
      let forced = null;
      if (row >= 2 && row < MAP_ROWS - 1 && i === count - 1) {
        forced = ['rest', 'shop', 'event'][Math.floor(rng() * 3)];
      }
      if (row === 5 && i === 0) forced = 'elite';
      if (row === 8 && i === count - 1) forced = 'shop';
      nodes.push({
        id: `r${row}n${i}`, row, col: i, cols: count,
        type: nodeTypeFor(row, rng, forced),
        next: [], visited: false,
      });
    }
    rows.push(nodes);
  }
  // Wire edges: each node links to the 1-2 nearest nodes in the next row,
  // and every next-row node keeps at least one incoming edge.
  for (let row = 0; row < MAP_ROWS - 1; row++) {
    const cur = rows[row], nxt = rows[row + 1];
    for (const node of cur) {
      const frac = cur.length === 1 ? 0.5 : node.col / (cur.length - 1);
      const sorted = [...nxt].sort((a, b) => {
        const fa = nxt.length === 1 ? 0.5 : a.col / (nxt.length - 1);
        const fb = nxt.length === 1 ? 0.5 : b.col / (nxt.length - 1);
        return Math.abs(fa - frac) - Math.abs(fb - frac);
      });
      node.next.push(sorted[0].id);
      if (sorted[1] && rng() < 0.62) node.next.push(sorted[1].id);
    }
    for (const node of nxt) {
      if (!cur.some((c) => c.next.includes(node.id))) {
        const frac = nxt.length === 1 ? 0.5 : node.col / (nxt.length - 1);
        const nearest = [...cur].sort((a, b) => {
          const fa = cur.length === 1 ? 0.5 : a.col / (cur.length - 1);
          const fb = cur.length === 1 ? 0.5 : b.col / (cur.length - 1);
          return Math.abs(fa - frac) - Math.abs(fb - frac);
        })[0];
        nearest.next.push(node.id);
      }
    }
  }
  const boss = { id: 'boss', row: MAP_ROWS, col: 0, cols: 1, type: 'boss', next: [], visited: false };
  for (const node of rows[MAP_ROWS - 1]) node.next.push('boss');
  return { rows, boss };
}

export function findNode(map, id) {
  if (id === 'boss') return map.boss;
  for (const row of map.rows) {
    const hit = row.find((n) => n.id === id);
    if (hit) return hit;
  }
  return null;
}

export function reachableNodes(map, currentId) {
  if (!currentId) return map.rows[0].map((n) => n.id);
  const cur = findNode(map, currentId);
  return cur ? cur.next : [];
}
