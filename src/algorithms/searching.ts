import { SearchElementState, SearchStep } from '../types';

export type SearchingAlgorithmId = 'linear' | 'binary';

export interface SearchingAlgorithmMeta {
  id: SearchingAlgorithmId;
  name: string;
  timeBest: string;
  timeWorst: string;
  spaceComplexity: string;
  requiresSorted: boolean;
  description: string;
  pseudocode: string[];
}

export const SEARCHING_ALGORITHMS: Record<SearchingAlgorithmId, SearchingAlgorithmMeta> = {
  linear: {
    id: 'linear',
    name: 'Linear Search',
    timeBest: 'O(1)',
    timeWorst: 'O(n)',
    spaceComplexity: 'O(1)',
    requiresSorted: false,
    description:
      'Checks each element sequentially from index 0 until the target value is found or the array ends. Works on unsorted arrays.',
    pseudocode: [
      'for i = 0 to n - 1:',
      '  if arr[i] == target:',
      '    return i',
      'return -1',
    ],
  },
  binary: {
    id: 'binary',
    name: 'Binary Search',
    timeBest: 'O(1)',
    timeWorst: 'O(log n)',
    spaceComplexity: 'O(1)',
    requiresSorted: true,
    description:
      'Repeatedly compares the target to the middle element of the sorted search range, discarding half of the remaining elements each step.',
    pseudocode: [
      'low = 0, high = n - 1',
      'while low <= high:',
      '  mid = floor((low + high) / 2)',
      '  if arr[mid] == target: return mid',
      '  if arr[mid] < target: low = mid + 1',
      '  else: high = mid - 1',
      'return -1',
    ],
  },
};

export function generateSearchingSteps(
  algorithm: SearchingAlgorithmId,
  rawArray: number[],
  target: number
): SearchStep[] {
  const arr = algorithm === 'binary' ? [...rawArray].sort((a, b) => a - b) : [...rawArray];
  const n = arr.length;
  const steps: SearchStep[] = [];
  let comparisons = 0;

  if (n === 0) {
    return [
      {
        array: [],
        states: [],
        currentIndex: -1,
        comparisons: 0,
        foundIndex: null,
        done: true,
        activeLine: 0,
        description: 'Array is empty.',
      },
    ];
  }

  if (algorithm === 'linear') {
    steps.push({
      array: [...arr],
      states: Array(n).fill('in_range'),
      currentIndex: -1,
      comparisons: 0,
      foundIndex: null,
      done: false,
      activeLine: 0,
      description: `Starting Linear Search for target ${target}.`,
    });

    for (let i = 0; i < n; i++) {
      comparisons += 1;
      const states: SearchElementState[] = arr.map((_, idx) =>
        idx < i ? 'eliminated' : idx === i ? 'checking' : 'in_range'
      );
      steps.push({
        array: [...arr],
        states,
        currentIndex: i,
        comparisons,
        foundIndex: null,
        done: false,
        activeLine: 1,
        description: `Check index ${i}: is ${arr[i]} == ${target}?`,
      });

      if (arr[i] === target) {
        const foundStates: SearchElementState[] = arr.map((_, idx) =>
          idx === i ? 'found' : 'eliminated'
        );
        steps.push({
          array: [...arr],
          states: foundStates,
          currentIndex: i,
          comparisons,
          foundIndex: i,
          done: true,
          activeLine: 2,
          description: `Found target ${target} at index ${i} after ${comparisons} comparison(s)!`,
        });
        return steps;
      }
    }

    steps.push({
      array: [...arr],
      states: Array(n).fill('eliminated'),
      currentIndex: -1,
      comparisons,
      foundIndex: null,
      done: true,
      activeLine: 3,
      description: `Target ${target} not found in the array after checking all ${n} elements.`,
    });
    return steps;
  }

  // Binary Search
  let low = 0;
  let high = n - 1;

  steps.push({
    array: [...arr],
    states: Array(n).fill('in_range'),
    low,
    high,
    currentIndex: -1,
    comparisons: 0,
    foundIndex: null,
    done: false,
    activeLine: 0,
    description: `Starting Binary Search for ${target} on sorted array [${arr.join(', ')}].`,
  });

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    comparisons += 1;
    const states: SearchElementState[] = arr.map((_, idx) => {
      if (idx === mid) return 'checking';
      if (idx >= low && idx <= high) return 'in_range';
      return 'eliminated';
    });

    steps.push({
      array: [...arr],
      states,
      low,
      high,
      mid,
      currentIndex: mid,
      comparisons,
      foundIndex: null,
      done: false,
      activeLine: 2,
      description: `Range [${low}..${high}] -> mid = ${mid} (value ${arr[mid]}). Compare with target ${target}.`,
    });

    if (arr[mid] === target) {
      const foundStates: SearchElementState[] = arr.map((_, idx) =>
        idx === mid ? 'found' : 'eliminated'
      );
      steps.push({
        array: [...arr],
        states: foundStates,
        low,
        high,
        mid,
        currentIndex: mid,
        comparisons,
        foundIndex: mid,
        done: true,
        activeLine: 3,
        description: `Found ${target} at index ${mid} in ${comparisons} comparison(s)!`,
      });
      return steps;
    } else if (arr[mid] < target) {
      low = mid + 1;
      const nextStates: SearchElementState[] = arr.map((_, idx) =>
        idx >= low && idx <= high ? 'in_range' : 'eliminated'
      );
      steps.push({
        array: [...arr],
        states: nextStates,
        low,
        high,
        mid,
        currentIndex: mid,
        comparisons,
        foundIndex: null,
        done: false,
        activeLine: 4,
        description: `${arr[mid]} < ${target}: discard left half, move low to ${low}.`,
      });
    } else {
      high = mid - 1;
      const nextStates: SearchElementState[] = arr.map((_, idx) =>
        idx >= low && idx <= high ? 'in_range' : 'eliminated'
      );
      steps.push({
        array: [...arr],
        states: nextStates,
        low,
        high,
        mid,
        currentIndex: mid,
        comparisons,
        foundIndex: null,
        done: false,
        activeLine: 5,
        description: `${arr[mid]} > ${target}: discard right half, move high to ${high}.`,
      });
    }
  }

  steps.push({
    array: [...arr],
    states: Array(n).fill('eliminated'),
    low,
    high,
    currentIndex: -1,
    comparisons,
    foundIndex: null,
    done: true,
    activeLine: 6,
    description: `Search range is empty (low=${low} > high=${high}). Target ${target} not found.`,
  });

  return steps;
}
