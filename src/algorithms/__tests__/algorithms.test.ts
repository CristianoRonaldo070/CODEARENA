import { describe, expect, it } from 'vitest';
import { generateSortingSteps, SortingAlgorithmId } from '../sorting';
import { generateSearchingSteps } from '../searching';
import {
  BSTNode,
  insertBST,
  runGraphTraversal,
  searchBST,
  traverseBST,
} from '../dataStructures';

describe('Sorting Algorithms', () => {
  const algos: SortingAlgorithmId[] = ['bubble', 'selection', 'insertion', 'merge', 'quick'];

  it.each(algos)('%s sorts an unsorted array with duplicates accurately', (algo) => {
    const input = [42, 7, 19, 42, 3, 25, 11];
    const steps = generateSortingSteps(algo, input);
    const last = steps[steps.length - 1];
    expect(last.array).toEqual([3, 7, 11, 19, 25, 42, 42]);
    expect(last.states.every((s) => s === 'sorted')).toBe(true);
    expect(steps.length).toBeGreaterThan(1);
  });

  it.each(algos)('%s handles reverse-sorted input', (algo) => {
    const input = [9, 7, 5, 3, 1];
    const steps = generateSortingSteps(algo, input);
    const last = steps[steps.length - 1];
    expect(last.array).toEqual([1, 3, 5, 7, 9]);
  });
});

describe('Searching Algorithms', () => {
  it('Linear Search finds target at exact index and handles missing target', () => {
    const foundSteps = generateSearchingSteps('linear', [15, 8, 22, 4, 19], 22);
    expect(foundSteps[foundSteps.length - 1].foundIndex).toBe(2);

    const missSteps = generateSearchingSteps('linear', [15, 8, 22], 99);
    expect(missSteps[missSteps.length - 1].foundIndex).toBeNull();
  });

  it('Binary Search sorts input copy and finds target accurately', () => {
    const steps = generateSearchingSteps('binary', [40, 10, 30, 20, 50], 40);
    const last = steps[steps.length - 1];
    expect(last.array).toEqual([10, 20, 30, 40, 50]);
    expect(last.foundIndex).toBe(3);

    const missSteps = generateSearchingSteps('binary', [10, 20, 30], 25);
    expect(missSteps[missSteps.length - 1].foundIndex).toBeNull();
  });
});

describe('Data Structures', () => {
  it('BST supports insert, search, and all three traversals', () => {
    let root: BSTNode | null = null;
    for (const v of [50, 30, 70, 20, 40]) {
      root = insertBST(root, v).root;
    }
    expect(searchBST(root, 40).found).toBe(true);
    expect(searchBST(root, 99).found).toBe(false);
    expect(traverseBST(root, 'inorder')).toEqual([20, 30, 40, 50, 70]);
    expect(traverseBST(root, 'preorder')).toEqual([50, 30, 20, 40, 70]);
    expect(traverseBST(root, 'postorder')).toEqual([20, 40, 30, 70, 50]);
  });

  it('Graph BFS and DFS visit reachable vertices', () => {
    const vertices = [
      { id: 'A', x: 0, y: 0 },
      { id: 'B', x: 1, y: 0 },
      { id: 'C', x: 2, y: 0 },
      { id: 'D', x: 0, y: 1 },
    ];
    const edges = [
      { from: 'A', to: 'B' },
      { from: 'A', to: 'D' },
      { from: 'B', to: 'C' },
    ];
    const bfsSteps = runGraphTraversal(vertices, edges, 'A', 'bfs');
    expect(bfsSteps[bfsSteps.length - 1].visited).toEqual(['A', 'B', 'D', 'C']);

    const dfsSteps = runGraphTraversal(vertices, edges, 'A', 'dfs');
    expect(dfsSteps[dfsSteps.length - 1].visited).toEqual(['A', 'B', 'C', 'D']);
  });
});
