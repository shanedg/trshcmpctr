import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

async function readInputToString() {
  try {
    const filePath = join(import.meta.dirname, 'foggy-forest-input.txt');
    return await readFile(filePath, { encoding: 'utf-8' });
  } catch {
    return null;
  }
}

const rawInput = await readInputToString();
if (!rawInput) {
  throw new Error('attn: missing input');
}

const normalizedInput = rawInput.trim();
const rows = normalizedInput.split('\n');

/**
 * @param {Array<string>} grid
 */
function extractTreeCoordinates(grid) {
  const coords = [];
  grid.forEach((row, rowIndex) => {
    const columns = Array.from(row);
    columns.forEach((element, columnIndex) => {
      if (element === '#') {
        coords.push({
          column: columnIndex,
          row: rowIndex,
        });
      }
    });
  });
  return coords;
}

const coords = extractTreeCoordinates(rows);

/**
 * @param {Array<{ row: number; column: number; }>} coordinates
 */
function countGridAlignedSquares(coordinates) {
  let gridAlignedSquareCount = 0;
  coordinates.forEach((candidateTopLeft, _, originalArray) => {
    // 1 - find candidate top right corners
    const topRightCandidates = originalArray.filter(candidateTopRight => {
      // Top right corner must be in the same row
      if (candidateTopRight.row !== candidateTopLeft.row) {
        return false;
      }
      // Top right column must be greater than top left
      if (candidateTopRight.column <= candidateTopLeft.column) {
        return false;
      }
      return true;
    });
  
    // 2 - validate bottom corners
    topRightCandidates.forEach(topRightCandidate => {
      const squareSize = topRightCandidate.column - candidateTopLeft.column;
      const bottomLeft = originalArray.find(({ column, row }) => {
        if (candidateTopLeft.column !== column) {
          return false;
        }
        if (row === candidateTopLeft.row + squareSize) {
          return true;
        }
        return false;
      });
  
      if (!bottomLeft) {
        return;
      }
      const bottomRight = originalArray.find(({ column, row }) => {
        if (topRightCandidate.column !== column) {
          return false;
        }
        if (row === topRightCandidate.row + squareSize) {
          return true;
        }
        return false;
      });
      if (!bottomRight) {
        return;
      }
      gridAlignedSquareCount++;
    });
  });
  return gridAlignedSquareCount;
}

const gridAlignedSquareCount = countGridAlignedSquares(coords);
console.log(`part 1 - ${gridAlignedSquareCount}`);

/**
 * @param {Array<{ row: number; column: number; }>} coordinates
 */
function countRotatedSquares(coordinates) {
  let squareCount = 0;
  coordinates.forEach((topLeft, _, originalCoordinates) => {
    // 1 - find candidate top right corners
    const topRightCandidates = originalCoordinates.filter(topRightCandidate => {
      // Assuming clockwise rotation, top right row value must be greater
      if (topLeft.row >= topRightCandidate.row) {
        return false;
      }
      // Assuming clockwise rotation, top right column must be greater
      if (topLeft.column >= topRightCandidate.column) {
        return false;
      }
      return true;
    });

    // 2 - validate bottom corners
    topRightCandidates.forEach((topRight) => {
      const deltaRows = topRight.row - topLeft.row;
      const deltaColumns = topRight.column - topLeft.column;
      const foundBottomRight = originalCoordinates.find(({ column, row }) => {
        if (column !== topRight.column - deltaRows) {
          return false;
        }
        if (row === topRight.row + deltaColumns) {
          return true;
        }
        return false;
      });
      if (!foundBottomRight) {
        return;
      }
      const foundBottomLeft = originalCoordinates.find(({ column, row }) => {
        if (column !== topLeft.column - deltaRows) {
          return false;
        }
        if (row === topLeft.row + deltaColumns) {
          return true;
        }
        return false;
      });
      if (!foundBottomLeft) {
        return;
      }
      squareCount++;
    });
  });
  return squareCount;
}

const rotatedSquareCount = countRotatedSquares(coords);
console.log(`part 2 - ${gridAlignedSquareCount + rotatedSquareCount}`);
