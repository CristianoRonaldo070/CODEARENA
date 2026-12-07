import { SortElementState, SortStep } from '../types';

export type SortingAlgorithmId = 'bubble' | 'selection' | 'insertion' | 'merge' | 'quick';

export interface SortingAlgorithmMeta {
  id: SortingAlgorithmId;
  name: string;
  timeBest: string;
  timeAverage: string;
  timeWorst: string;
  spaceComplexity: string;
  description: string;
  pseudocode: string[];
}

export const SORTING_ALGORITHMS: Record<SortingAlgorithmId, SortingAlgorithmMeta> = {
  bubble: {
    id: 'bubble',
    name: 'Bubble Sort',
    timeBest: 'O(n)',
    timeAverage: 'O(n²)',
    timeWorst: 'O(n²)',
    spaceComplexity: 'O(1)',
    description:
      'Repeatedly compares adjacent elements and swaps them if they are out of order, bubbling the largest remaining element to the end of each pass.',
    pseudocode: [
      'for i = 0 to n - 2:',
      '  swapped = false',
      '  for j = 0 to n - i - 2:',
      '    if arr[j] > arr[j + 1]:',
      '      swap(arr[j], arr[j + 1])',
      '      swapped = true',
      '  if not swapped: break',
    ],
  },
  selection: {
    id: 'selection',
    name: 'Selection Sort',
    timeBest: 'O(n²)',
    timeAverage: 'O(n²)',
    timeWorst: 'O(n²)',
    spaceComplexity: 'O(1)',
    description:
      'Scans the unsorted suffix to find the minimum element and swaps it into the next sorted position at the front.',
    pseudocode: [
      'for i = 0 to n - 2:',
      '  minIdx = i',
      '  for j = i + 1 to n - 1:',
      '    if arr[j] < arr[minIdx]:',
      '      minIdx = j',
      '  if minIdx != i:',
      '    swap(arr[i], arr[minIdx])',
    ],
  },
  insertion: {
    id: 'insertion',
    name: 'Insertion Sort',
    timeBest: 'O(n)',
    timeAverage: 'O(n²)',
    timeWorst: 'O(n²)',
    spaceComplexity: 'O(1)',
    description:
      'Builds a sorted prefix one element at a time by shifting larger sorted elements right until the current key fits.',
    pseudocode: [
      'for i = 1 to n - 1:',
      '  key = arr[i], j = i - 1',
      '  while j >= 0 and arr[j] > key:',
      '    arr[j + 1] = arr[j]',
      '    j = j - 1',
      '  arr[j + 1] = key',
    ],
  },
  merge: {
    id: 'merge',
    name: 'Merge Sort',
    timeBest: 'O(n log n)',
    timeAverage: 'O(n log n)',
    timeWorst: 'O(n log n)',
    spaceComplexity: 'O(n)',
    description:
      'Divide-and-conquer algorithm that splits the array into halves, recursively sorts each half, and merges them in sorted order.',
    pseudocode: [
      'function mergeSort(arr, left, right):',
      '  if left >= right: return',
      '  mid = floor((left + right) / 2)',
      '  mergeSort(arr, left, mid)',
      '  mergeSort(arr, mid + 1, right)',
      '  merge(arr, left, mid, right)',
    ],
  },
  quick: {
    id: 'quick',
    name: 'Quick Sort',
    timeBest: 'O(n log n)',
    timeAverage: 'O(n log n)',
    timeWorst: 'O(n²)',
    spaceComplexity: 'O(log n)',
    description:
      'Selects a pivot element, partitions smaller elements to its left and larger elements to its right, then recursively sorts both partitions.',
    pseudocode: [
      'function quickSort(arr, low, high):',
      '  if low < high:',
      '    pivotIdx = partition(arr, low, high)',
      '    quickSort(arr, low, pivotIdx - 1)',
      '    quickSort(arr, pivotIdx + 1, high)',
      'function partition: place pivot & swap',
    ],
  },
};

function makeStates(length: number, sortedIndices: Set<number>): SortElementState[] {
  return Array.from({ length }, (_, idx) => (sortedIndices.has(idx) ? 'sorted' : 'default'));
}

export function generateSortingSteps(algorithm: SortingAlgorithmId, input: number[]): SortStep[] {
  const arr = [...input];
  const n = arr.length;
  const steps: SortStep[] = [];
  let comparisons = 0;
  let swaps = 0;
  const sortedSet = new Set<number>();

  if (n === 0) {
    return [
      {
        array: [],
        states: [],
        comparisons: 0,
        swaps: 0,
        activeLine: 0,
        description: 'Empty array — nothing to sort.',
      },
    ];
  }

  steps.push({
    array: [...arr],
    states: makeStates(n, sortedSet),
    comparisons: 0,
    swaps: 0,
    activeLine: 0,
    description: `Initialized ${SORTING_ALGORITHMS[algorithm].name} with ${n} elements.`,
  });

  if (algorithm === 'bubble') {
    for (let i = 0; i < n - 1; i++) {
      let swapped = false;
      for (let j = 0; j < n - i - 1; j++) {
        comparisons += 1;
        const cmpStates = makeStates(n, sortedSet);
        cmpStates[j] = 'comparing';
        cmpStates[j + 1] = 'comparing';
        steps.push({
          array: [...arr],
          states: cmpStates,
          comparisons,
          swaps,
          activeLine: 3,
          description: `Compare index ${j} (${arr[j]}) and index ${j + 1} (${arr[j + 1]}).`,
        });

        if (arr[j] > arr[j + 1]) {
          [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
          swaps += 1;
          swapped = true;
          const swapStates = makeStates(n, sortedSet);
          swapStates[j] = 'swapping';
          swapStates[j + 1] = 'swapping';
          steps.push({
            array: [...arr],
            states: swapStates,
            comparisons,
            swaps,
            activeLine: 4,
            description: `Swap ${arr[j + 1]} and ${arr[j]} because ${arr[j + 1]} > ${arr[j]}.`,
          });
        }
      }
      sortedSet.add(n - 1 - i);
      if (!swapped) {
        for (let k = 0; k < n; k++) sortedSet.add(k);
        steps.push({
          array: [...arr],
          states: makeStates(n, sortedSet),
          comparisons,
          swaps,
          activeLine: 6,
          description: 'No swaps occurred on this pass — array is already sorted!',
        });
        return steps;
      }
    }
    for (let k = 0; k < n; k++) sortedSet.add(k);
  } else if (algorithm === 'selection') {
    for (let i = 0; i < n - 1; i++) {
      let minIdx = i;
      const startStates = makeStates(n, sortedSet);
      startStates[minIdx] = 'pivot';
      steps.push({
        array: [...arr],
        states: startStates,
        comparisons,
        swaps,
        activeLine: 1,
        description: `Pass ${i + 1}: Assume minimum at index ${i} (${arr[i]}).`,
      });

      for (let j = i + 1; j < n; j++) {
        comparisons += 1;
        const cmpStates = makeStates(n, sortedSet);
        cmpStates[minIdx] = 'pivot';
        cmpStates[j] = 'comparing';
        steps.push({
          array: [...arr],
          states: cmpStates,
          comparisons,
          swaps,
          activeLine: 3,
          description: `Compare candidate ${arr[j]} (index ${j}) with current min ${arr[minIdx]} (index ${minIdx}).`,
        });

        if (arr[j] < arr[minIdx]) {
          minIdx = j;
          const newMinStates = makeStates(n, sortedSet);
          newMinStates[minIdx] = 'pivot';
          steps.push({
            array: [...arr],
            states: newMinStates,
            comparisons,
            swaps,
            activeLine: 4,
            description: `New minimum found: ${arr[minIdx]} at index ${minIdx}.`,
          });
        }
      }

      if (minIdx !== i) {
        [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
        swaps += 1;
        const swapStates = makeStates(n, sortedSet);
        swapStates[i] = 'swapping';
        swapStates[minIdx] = 'swapping';
        steps.push({
          array: [...arr],
          states: swapStates,
          comparisons,
          swaps,
          activeLine: 6,
          description: `Swap minimum ${arr[i]} into position ${i}.`,
        });
      }
      sortedSet.add(i);
    }
    for (let k = 0; k < n; k++) sortedSet.add(k);
  } else if (algorithm === 'insertion') {
    sortedSet.add(0);
    for (let i = 1; i < n; i++) {
      const key = arr[i];
      let j = i - 1;
      const pickStates = makeStates(n, sortedSet);
      pickStates[i] = 'pivot';
      steps.push({
        array: [...arr],
        states: pickStates,
        comparisons,
        swaps,
        activeLine: 1,
        description: `Select key = ${key} at index ${i} to insert into sorted prefix.`,
      });

      while (j >= 0) {
        comparisons += 1;
        const cmpStates = makeStates(n, sortedSet);
        cmpStates[j] = 'comparing';
        cmpStates[j + 1] = 'pivot';
        steps.push({
          array: [...arr],
          states: cmpStates,
          comparisons,
          swaps,
          activeLine: 2,
          description: `Compare key (${key}) with arr[${j}] (${arr[j]}).`,
        });

        if (arr[j] > key) {
          arr[j + 1] = arr[j];
          swaps += 1;
          const shiftStates = makeStates(n, sortedSet);
          shiftStates[j] = 'swapping';
          shiftStates[j + 1] = 'swapping';
          steps.push({
            array: [...arr],
            states: shiftStates,
            comparisons,
            swaps,
            activeLine: 3,
            description: `Shift ${arr[j]} right to index ${j + 1}.`,
          });
          j -= 1;
        } else {
          break;
        }
      }
      arr[j + 1] = key;
      sortedSet.add(i);
      const placeStates = makeStates(n, sortedSet);
      placeStates[j + 1] = 'sorted';
      steps.push({
        array: [...arr],
        states: placeStates,
        comparisons,
        swaps,
        activeLine: 5,
        description: `Place key (${key}) at index ${j + 1}.`,
      });
    }
    for (let k = 0; k < n; k++) sortedSet.add(k);
  } else if (algorithm === 'merge') {
    const merge = (left: number, mid: number, right: number) => {
      const leftArr = arr.slice(left, mid + 1);
      const rightArr = arr.slice(mid + 1, right + 1);
      let i = 0;
      let j = 0;
      let k = left;

      while (i < leftArr.length && j < rightArr.length) {
        comparisons += 1;
        const cmpStates = makeStates(n, sortedSet);
        cmpStates[left + i] = 'comparing';
        cmpStates[mid + 1 + j] = 'comparing';
        steps.push({
          array: [...arr],
          states: cmpStates,
          comparisons,
          swaps,
          activeLine: 5,
          description: `Merging [${left}..${mid}] and [${mid + 1}..${right}]: compare ${leftArr[i]} and ${rightArr[j]}.`,
        });

        if (leftArr[i] <= rightArr[j]) {
          arr[k] = leftArr[i];
          i += 1;
        } else {
          arr[k] = rightArr[j];
          j += 1;
        }
        swaps += 1;
        const writeStates = makeStates(n, sortedSet);
        writeStates[k] = 'swapping';
        steps.push({
          array: [...arr],
          states: writeStates,
          comparisons,
          swaps,
          activeLine: 5,
          description: `Write ${arr[k]} into merged position ${k}.`,
        });
        k += 1;
      }

      while (i < leftArr.length) {
        arr[k] = leftArr[i];
        swaps += 1;
        const writeStates = makeStates(n, sortedSet);
        writeStates[k] = 'swapping';
        steps.push({
          array: [...arr],
          states: writeStates,
          comparisons,
          swaps,
          activeLine: 5,
          description: `Copy remaining left element ${arr[k]} to index ${k}.`,
        });
        i += 1;
        k += 1;
      }

      while (j < rightArr.length) {
        arr[k] = rightArr[j];
        swaps += 1;
        const writeStates = makeStates(n, sortedSet);
        writeStates[k] = 'swapping';
        steps.push({
          array: [...arr],
          states: writeStates,
          comparisons,
          swaps,
          activeLine: 5,
          description: `Copy remaining right element ${arr[k]} to index ${k}.`,
        });
        j += 1;
        k += 1;
      }

      if (left === 0 && right === n - 1) {
        for (let idx = 0; idx < n; idx++) sortedSet.add(idx);
      }
    };

    const mergeSort = (left: number, right: number) => {
      if (left >= right) return;
      const mid = Math.floor((left + right) / 2);
      const splitStates = makeStates(n, sortedSet);
      for (let idx = left; idx <= right; idx++) splitStates[idx] = 'comparing';
      steps.push({
        array: [...arr],
        states: splitStates,
        comparisons,
        swaps,
        activeLine: 2,
        description: `Split range [${left}..${right}] at midpoint ${mid}.`,
      });
      mergeSort(left, mid);
      mergeSort(mid + 1, right);
      merge(left, mid, right);
    };

    mergeSort(0, n - 1);
    for (let k = 0; k < n; k++) sortedSet.add(k);
  } else if (algorithm === 'quick') {
    const partition = (low: number, high: number): number => {
      const pivotVal = arr[high];
      let i = low - 1;
      const initStates = makeStates(n, sortedSet);
      initStates[high] = 'pivot';
      steps.push({
        array: [...arr],
        states: initStates,
        comparisons,
        swaps,
        activeLine: 5,
        description: `Partition [${low}..${high}] using pivot ${pivotVal} at index ${high}.`,
      });

      for (let j = low; j < high; j++) {
        comparisons += 1;
        const cmpStates = makeStates(n, sortedSet);
        cmpStates[high] = 'pivot';
        cmpStates[j] = 'comparing';
        steps.push({
          array: [...arr],
          states: cmpStates,
          comparisons,
          swaps,
          activeLine: 5,
          description: `Compare arr[${j}] (${arr[j]}) with pivot (${pivotVal}).`,
        });

        if (arr[j] <= pivotVal) {
          i += 1;
          if (i !== j) {
            [arr[i], arr[j]] = [arr[j], arr[i]];
            swaps += 1;
            const swapStates = makeStates(n, sortedSet);
            swapStates[high] = 'pivot';
            swapStates[i] = 'swapping';
            swapStates[j] = 'swapping';
            steps.push({
              array: [...arr],
              states: swapStates,
              comparisons,
              swaps,
              activeLine: 5,
              description: `Swap ${arr[j]} and ${arr[i]} so smaller values stay left of pivot boundary.`,
            });
          }
        }
      }

      if (i + 1 !== high) {
        [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
        swaps += 1;
      }
      sortedSet.add(i + 1);
      const pivotDoneStates = makeStates(n, sortedSet);
      pivotDoneStates[i + 1] = 'sorted';
      steps.push({
        array: [...arr],
        states: pivotDoneStates,
        comparisons,
        swaps,
        activeLine: 2,
        description: `Pivot ${pivotVal} placed at its final sorted index ${i + 1}.`,
      });
      return i + 1;
    };

    const quickSort = (low: number, high: number) => {
      if (low < high) {
        const pi = partition(low, high);
        quickSort(low, pi - 1);
        quickSort(pi + 1, high);
      } else if (low === high && low >= 0 && low < n) {
        sortedSet.add(low);
      }
    };

    quickSort(0, n - 1);
    for (let k = 0; k < n; k++) sortedSet.add(k);
  }

  steps.push({
    array: [...arr],
    states: Array(n).fill('sorted'),
    comparisons,
    swaps,
    activeLine: 0,
    description: `${SORTING_ALGORITHMS[algorithm].name} complete! Total comparisons: ${comparisons}, swaps/writes: ${swaps}.`,
  });

  return steps;
}
