// Pure algorithms and helpers for Visual Lab Data Structures

export interface BSTNode {
  value: number;
  left: BSTNode | null;
  right: BSTNode | null;
}

export interface PositionedBSTNode {
  value: number;
  x: number;
  y: number;
  parentX: number | null;
  parentY: number | null;
}

export function insertBST(root: BSTNode | null, value: number): { root: BSTNode; inserted: boolean; path: number[] } {
  const path: number[] = [];

  const insertRec = (node: BSTNode | null): { node: BSTNode; inserted: boolean } => {
    if (!node) {
      path.push(value);
      return { node: { value, left: null, right: null }, inserted: true };
    }
    path.push(node.value);
    if (value === node.value) {
      return { node, inserted: false };
    }
    if (value < node.value) {
      const res = insertRec(node.left);
      return { node: { ...node, left: res.node }, inserted: res.inserted };
    }
    const res = insertRec(node.right);
    return { node: { ...node, right: res.node }, inserted: res.inserted };
  };

  const result = insertRec(root);
  return { root: result.node, inserted: result.inserted, path };
}

export function searchBST(root: BSTNode | null, value: number): { found: boolean; path: number[] } {
  const path: number[] = [];
  let curr = root;
  while (curr) {
    path.push(curr.value);
    if (value === curr.value) {
      return { found: true, path };
    }
    curr = value < curr.value ? curr.left : curr.right;
  }
  return { found: false, path };
}

export function traverseBST(
  root: BSTNode | null,
  order: 'inorder' | 'preorder' | 'postorder'
): number[] {
  const result: number[] = [];
  const visit = (node: BSTNode | null) => {
    if (!node) return;
    if (order === 'preorder') result.push(node.value);
    visit(node.left);
    if (order === 'inorder') result.push(node.value);
    visit(node.right);
    if (order === 'postorder') result.push(node.value);
  };
  visit(root);
  return result;
}

export function layoutBST(root: BSTNode | null): PositionedBSTNode[] {
  const nodes: PositionedBSTNode[] = [];
  if (!root) return nodes;

  const traverse = (
    node: BSTNode | null,
    depth: number,
    xMin: number,
    xMax: number,
    parentX: number | null,
    parentY: number | null
  ) => {
    if (!node) return;
    const x = (xMin + xMax) / 2;
    const y = 44 + depth * 64;
    nodes.push({ value: node.value, x, y, parentX, parentY });
    traverse(node.left, depth + 1, xMin, x, x, y);
    traverse(node.right, depth + 1, x, xMax, x, y);
  };

  traverse(root, 0, 20, 580, null, null);
  return nodes;
}

export interface GraphVertex {
  id: string;
  x: number;
  y: number;
}

export interface GraphEdge {
  from: string;
  to: string;
}

export interface GraphTraversalStep {
  current: string | null;
  visited: string[];
  frontier: string[];
  description: string;
}

export function runGraphTraversal(
  vertices: GraphVertex[],
  edges: GraphEdge[],
  startId: string,
  mode: 'bfs' | 'dfs'
): GraphTraversalStep[] {
  if (!vertices.some((v) => v.id === startId)) return [];

  const adj: Record<string, string[]> = {};
  for (const v of vertices) adj[v.id] = [];
  for (const e of edges) {
    if (adj[e.from] && adj[e.to]) {
      if (!adj[e.from].includes(e.to)) adj[e.from].push(e.to);
      if (!adj[e.to].includes(e.from)) adj[e.to].push(e.from);
    }
  }
  for (const key of Object.keys(adj)) {
    adj[key].sort();
  }

  const steps: GraphTraversalStep[] = [];
  const visitedOrder: string[] = [];

  if (mode === 'bfs') {
    const visited = new Set<string>([startId]);
    const queue: string[] = [startId];
    steps.push({
      current: null,
      visited: [],
      frontier: [...queue],
      description: `Enqueue starting vertex ${startId}.`,
    });

    while (queue.length > 0) {
      const curr = queue.shift()!;
      visitedOrder.push(curr);
      steps.push({
        current: curr,
        visited: [...visitedOrder],
        frontier: [...queue],
        description: `Dequeue and visit vertex ${curr}.`,
      });

      for (const neighbor of adj[curr]) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          queue.push(neighbor);
          steps.push({
            current: curr,
            visited: [...visitedOrder],
            frontier: [...queue],
            description: `Discover neighbor ${neighbor} from ${curr} -> enqueue ${neighbor}.`,
          });
        }
      }
    }
  } else {
    const visited = new Set<string>();
    const stack: string[] = [startId];
    steps.push({
      current: null,
      visited: [],
      frontier: [...stack],
      description: `Push starting vertex ${startId} onto DFS stack.`,
    });

    while (stack.length > 0) {
      const curr = stack.pop()!;
      if (visited.has(curr)) continue;
      visited.add(curr);
      visitedOrder.push(curr);

      const neighbors = [...adj[curr]].reverse();
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor)) {
          stack.push(neighbor);
        }
      }

      steps.push({
        current: curr,
        visited: [...visitedOrder],
        frontier: [...stack],
        description: `Pop and visit ${curr}; push unvisited neighbors onto stack.`,
      });
    }
  }

  steps.push({
    current: null,
    visited: [...visitedOrder],
    frontier: [],
    description: `${mode.toUpperCase()} complete! Traversal order: ${visitedOrder.join(' -> ')}`,
  });

  return steps;
}
