/**
 * Sorting Algorithms Implementation
 */

// Bubble Sort (Improved with a flag to stop if already sorted)
export function bubbleSort(arr: number[]): number[] {
  const n = arr.length;
  const result = [...arr];
  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - i - 1; j++) {
      if (result[j] > result[j + 1]) {
        [result[j], result[j + 1]] = [result[j + 1], result[j]];
        swapped = true;
      }
    }
    if (!swapped) break;
  }
  return result;
}

// Selection Sort
export function selectionSort(arr: number[]): number[] {
  const n = arr.length;
  const result = [...arr];
  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    for (let j = i + 1; j < n; j++) {
      if (result[j] < result[minIdx]) {
        minIdx = j;
      }
    }
    if (minIdx !== i) {
      [result[i], result[minIdx]] = [result[minIdx], result[i]];
    }
  }
  return result;
}

// Insertion Sort
export function insertionSort(arr: number[]): number[] {
  const n = arr.length;
  const result = [...arr];
  for (let i = 1; i < n; i++) {
    let key = result[i];
    let j = i - 1;
    while (j >= 0 && result[j] > key) {
      result[j + 1] = result[j];
      j = j - 1;
    }
    result[j + 1] = key;
  }
  return result;
}

// Merge Sort
export function mergeSort(arr: number[]): number[] {
  if (arr.length <= 1) return arr;

  const mid = Math.floor(arr.length / 2);
  const left = mergeSort(arr.slice(0, mid));
  const right = mergeSort(arr.slice(mid));

  return merge(left, right);
}

function merge(left: number[], right: number[]): number[] {
  let result: number[] = [];
  let leftIdx = 0;
  let rightIdx = 0;

  while (leftIdx < left.length && rightIdx < right.length) {
    if (left[leftIdx] < right[rightIdx]) {
      result.push(left[leftIdx]);
      leftIdx++;
    } else {
      result.push(right[rightIdx]);
      rightIdx++;
    }
  }

  return result.concat(left.slice(leftIdx)).concat(right.slice(rightIdx));
}

// Quick Sort (Robust implementation with random pivot)
export function quickSort(arr: number[]): number[] {
  const result = [...arr];
  
  function sort(low: number, high: number) {
    if (low < high) {
      // For very large arrays, recursion depth might still be an issue.
      // But random pivot helps avoid O(n^2) on sorted data.
      const pivotIdx = partition(low, high);
      sort(low, pivotIdx - 1);
      sort(pivotIdx + 1, high);
    }
  }

  function partition(low: number, high: number): number {
    // Random pivot selection
    const randomIdx = Math.floor(Math.random() * (high - low + 1)) + low;
    [result[randomIdx], result[high]] = [result[high], result[randomIdx]];
    
    const pivot = result[high];
    let i = low - 1;
    for (let j = low; j < high; j++) {
      if (result[j] < pivot) {
        i++;
        [result[i], result[j]] = [result[j], result[i]];
      }
    }
    [result[i + 1], result[high]] = [result[high], result[i + 1]];
    return i + 1;
  }

  sort(0, result.length - 1);
  return result;
}
