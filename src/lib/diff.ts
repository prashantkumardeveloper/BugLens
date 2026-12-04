export interface DiffLine {
  type: 'unchanged' | 'removed' | 'added';
  lineNumberOld: number | null;
  lineNumberNew: number | null;
  content: string;
}

/**
 * Computes a clean LCS-based line diff between original and fixed code.
 */
export function computeLineDiff(original: string, fixed: string): DiffLine[] {
  const oldLines = original.replace(/\r\n/g, '\n').split('\n');
  const newLines = fixed.replace(/\r\n/g, '\n').split('\n');

  const m = oldLines.length;
  const n = newLines.length;

  // Build DP table for LCS
  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    new Array<number>(n + 1).fill(0),
  );

  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (oldLines[i] === newLines[j]) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
  }

  const diff: DiffLine[] = [];
  let i = 0;
  let j = 0;
  let oldLineNum = 1;
  let newLineNum = 1;

  while (i < m && j < n) {
    if (oldLines[i] === newLines[j]) {
      diff.push({
        type: 'unchanged',
        lineNumberOld: oldLineNum++,
        lineNumberNew: newLineNum++,
        content: oldLines[i],
      });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      diff.push({
        type: 'removed',
        lineNumberOld: oldLineNum++,
        lineNumberNew: null,
        content: oldLines[i],
      });
      i++;
    } else {
      diff.push({
        type: 'added',
        lineNumberOld: null,
        lineNumberNew: newLineNum++,
        content: newLines[j],
      });
      j++;
    }
  }

  while (i < m) {
    diff.push({
      type: 'removed',
      lineNumberOld: oldLineNum++,
      lineNumberNew: null,
      content: oldLines[i++],
    });
  }

  while (j < n) {
    diff.push({
      type: 'added',
      lineNumberOld: null,
      lineNumberNew: newLineNum++,
      content: newLines[j++],
    });
  }

  return diff;
}
