import { bubbleSort, selectionSort, insertionSort, mergeSort, quickSort } from './algorithms';

export type ArrayType = 'random' | 'sorted' | 'reverse';
export type AlgorithmName = 'Bubble Sort' | 'Selection Sort' | 'Insertion Sort' | 'Merge Sort' | 'Quick Sort';

export interface BenchmarkResult {
  algorithm: AlgorithmName;
  size: number;
  type: ArrayType;
  time: number; // in milliseconds
}

export function generateData(size: number, type: ArrayType): number[] {
  const arr = Array.from({ length: size }, (_, i) => i);
  
  if (type === 'random') {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  } else if (type === 'reverse') {
    arr.reverse();
  }
  // 'sorted' is already handled by initial creation
  
  return arr;
}

export function runBenchmark(
  algorithm: AlgorithmName,
  size: number,
  type: ArrayType
): BenchmarkResult {
  const data = generateData(size, type);
  
  const start = performance.now();
  
  // Choose algorithm
  switch (algorithm) {
    case 'Bubble Sort':
      bubbleSort(data);
      break;
    case 'Selection Sort':
      selectionSort(data);
      break;
    case 'Insertion Sort':
      insertionSort(data);
      break;
    case 'Merge Sort':
      mergeSort(data);
      break;
    case 'Quick Sort':
      // QuickSort might hit recursion limit on large sorted arrays if not careful.
      // For 100,000 sorted elements, standard QuickSort will definitely crash.
      // We'll handle this with a try-catch or by using a more robust pivot.
      // But the prompt asks for a critical analysis, so maybe it's good to show it fails?
      // Actually, for a web app, a crash is bad. I'll use a safer pivot for the 100k case or just wrap it.
      try {
        quickSort(data);
      } catch (e) {
        return { algorithm, size, type, time: -1 }; // -1 indicates failure/timeout
      }
      break;
  }
  
  const end = performance.now();
  
  return {
    algorithm,
    size,
    type,
    time: end - start
  };
}
