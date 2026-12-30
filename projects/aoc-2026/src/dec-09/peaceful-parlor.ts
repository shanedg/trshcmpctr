import { equal } from 'node:assert/strict';

import { getProblemInput } from '../get-problem-input.ts';

/**
 * Perform a single pass of filling in knowable traces
 * @param originalTrace Damaged board traces
 * @returns Board with any knowable traces filled in
 */
function deriveDamagedTiles(originalTrace: string) {
  const tiles = originalTrace
    .split('\n')
    .map(line => line.split(''));
  tiles.forEach((row, i) => {
    row.forEach((tile, j) => {
      // The mainboard uses an unusual design; everything is aligned to a grid.
      // Each position on the grid contains one of the following tiles:

      // # is an obstruction; no traces can pass through this tile.
      const OBSTRUCTION = '#';
      
      const TRACE = {
        // . is a damaged trace. A trace clearly was supposed to be here, but you can't tell what shape it needs to be.
        DAMAGED: '.',
        // | is a vertical trace. It connects to the tiles above and below it.
        // - is a horizontal trace. It connects to its left and right.
        VERTICAL: '|',
        HORIZONTAL: '-',
        // There are four corner-shaped traces:
        // F connects to the tile below it and the tile to the right.
        // 7 connects to the tile below it and the tile to the left.
        // L connects to the tile above it and the tile to the right.
        // J connects to the tile above it and the tile to the left.
        TOP_LEFT_CORNER: 'F',
        TOP_RIGHT_CORNER: '7',
        BOTTOM_RIGHT_CORNER: 'J',
        BOTTOM_LEFT_CORNER: 'L',
      } as const;

      if (tile !== TRACE.DAMAGED) return;

      const neighborAbove = i > 0 ? tiles[i - 1][j] : OBSTRUCTION;
      const neighborRight = j < row.length - 1 ? tiles[i][j + 1] : OBSTRUCTION;
      const neighborBelow = i < tiles.length - 1 ? tiles[i + 1][j] : OBSTRUCTION;
      const neighborLeft = j > 0 ? tiles[i][j - 1] : OBSTRUCTION;

      const DIRECTION = {
        ABOVE: 'ABOVE',
        RIGHT: 'RIGHT',
        BELOW: 'BELOW',
        LEFT: 'LEFT',
      } as const;

      const knownDirections = new Set<keyof typeof DIRECTION>();
      if (
        neighborAbove === TRACE.VERTICAL ||
        neighborAbove === TRACE.TOP_LEFT_CORNER ||
        neighborAbove === TRACE.TOP_RIGHT_CORNER
      ) {
        knownDirections.add(DIRECTION.ABOVE);
      }
      if (
        neighborRight === TRACE.HORIZONTAL ||
        neighborRight === TRACE.TOP_RIGHT_CORNER ||
        neighborRight === TRACE.BOTTOM_RIGHT_CORNER
      ) {
        knownDirections.add(DIRECTION.RIGHT);
      }
      if (
        neighborBelow === TRACE.VERTICAL ||
        neighborBelow === TRACE.BOTTOM_LEFT_CORNER ||
        neighborBelow === TRACE.BOTTOM_RIGHT_CORNER
      ) {
        knownDirections.add(DIRECTION.BELOW);
      }
      if (
        neighborLeft === TRACE.HORIZONTAL ||
        neighborLeft === TRACE.TOP_LEFT_CORNER ||
        neighborLeft === TRACE.BOTTOM_LEFT_CORNER
      ) {
        knownDirections.add(DIRECTION.LEFT);
      }

      const possibleDirections = new Set<keyof typeof DIRECTION>();
      if (
        neighborAbove === TRACE.DAMAGED ||
        neighborAbove === TRACE.VERTICAL ||
        neighborAbove === TRACE.TOP_LEFT_CORNER ||
        neighborAbove === TRACE.TOP_RIGHT_CORNER
      ) {
        possibleDirections.add(DIRECTION.ABOVE);
      }
      if (
        neighborRight === TRACE.DAMAGED ||
        neighborRight === TRACE.HORIZONTAL ||
        neighborRight === TRACE.TOP_RIGHT_CORNER ||
        neighborRight === TRACE.BOTTOM_RIGHT_CORNER
      ) {
        possibleDirections.add(DIRECTION.RIGHT);
      }
      if (
        neighborBelow === TRACE.DAMAGED ||
        neighborBelow === TRACE.VERTICAL ||
        neighborBelow === TRACE.BOTTOM_LEFT_CORNER ||
        neighborBelow === TRACE.BOTTOM_RIGHT_CORNER
      ) {
        possibleDirections.add(DIRECTION.BELOW);
      }
      if (
        neighborLeft === TRACE.DAMAGED ||
        neighborLeft === TRACE.HORIZONTAL ||
        neighborLeft === TRACE.TOP_LEFT_CORNER ||
        neighborLeft === TRACE.BOTTOM_LEFT_CORNER
      ) {
        possibleDirections.add(DIRECTION.LEFT);
      }

      // Traces always connect in exactly two directions.
      if (possibleDirections.size < 2) {
        throw new Error(`attn: unexpected number of directions: ${possibleDirections.size.toString()}`);
      }

      // KNOWN - ELBOW
      const topLeftCornerDirectionsKnown = new Set([DIRECTION.BELOW, DIRECTION.RIGHT]);
      if (topLeftCornerDirectionsKnown.intersection(knownDirections).size === 2) {
        tiles[i][j] = TRACE.TOP_LEFT_CORNER;
        return;
      }
      const topRightCornerDirectionsKnown = new Set([DIRECTION.BELOW, DIRECTION.LEFT]);
      if (topRightCornerDirectionsKnown.intersection(knownDirections).size === 2) {
        tiles[i][j] = TRACE.TOP_RIGHT_CORNER;
        return;
      }
      const bottomRightCornerDirectionsKnown = new Set([DIRECTION.ABOVE, DIRECTION.LEFT]);
      if (bottomRightCornerDirectionsKnown.intersection(knownDirections).size === 2) {
        tiles[i][j] = TRACE.BOTTOM_RIGHT_CORNER;
        return;
      }
      const bottomLeftCornerDirectionsKnown = new Set([DIRECTION.ABOVE, DIRECTION.RIGHT]);
      if (bottomLeftCornerDirectionsKnown.intersection(knownDirections).size === 2) {
        tiles[i][j] = TRACE.BOTTOM_LEFT_CORNER;
        return;
      }

      // KNOWN - STRAIGHT LINE
      const verticalDirectionsKnown = new Set([DIRECTION.ABOVE, DIRECTION.BELOW]);
      if (verticalDirectionsKnown.intersection(knownDirections).size === 2) {
        tiles[i][j] = TRACE.VERTICAL;
        return;
      }
      const horizontalDirectionsKnown = new Set([DIRECTION.LEFT, DIRECTION.RIGHT]);
      if (horizontalDirectionsKnown.intersection(knownDirections).size === 2) {
        tiles[i][j] = TRACE.HORIZONTAL;
        return;
      }

      // There are no T-shaped or X-shaped junctions.
      if (possibleDirections.size > 2) return;

      // VALID - ELBOW
      const topLeftCornerDirections = new Set([DIRECTION.BELOW, DIRECTION.RIGHT]);
      if (topLeftCornerDirections.intersection(possibleDirections).size === 2) {
        tiles[i][j] = TRACE.TOP_LEFT_CORNER;
        return;
      }
      const topRightCornerDirections = new Set([DIRECTION.BELOW, DIRECTION.LEFT]);
      if (topRightCornerDirections.intersection(possibleDirections).size === 2) {
        tiles[i][j] = TRACE.TOP_RIGHT_CORNER;
        return;
      }
      const bottomRightCornerDirections = new Set([DIRECTION.ABOVE, DIRECTION.LEFT]);
      if (bottomRightCornerDirections.intersection(possibleDirections).size === 2) {
        tiles[i][j] = TRACE.BOTTOM_RIGHT_CORNER;
        return;
      }
      const bottomLeftCornerDirections = new Set([DIRECTION.ABOVE, DIRECTION.RIGHT]);
      if (bottomLeftCornerDirections.intersection(possibleDirections).size === 2) {
        tiles[i][j] = TRACE.BOTTOM_LEFT_CORNER;
        return;
      }

      // VALID - STRAIGHT LINE
      const verticalDirections = new Set([DIRECTION.ABOVE, DIRECTION.BELOW]);
      if (verticalDirections.intersection(possibleDirections).size === 2) {
        tiles[i][j] = TRACE.VERTICAL;
        return;
      }
      const horizontalDirections = new Set([DIRECTION.LEFT, DIRECTION.RIGHT]);
      if (horizontalDirections.intersection(possibleDirections).size === 2) {
        tiles[i][j] = TRACE.HORIZONTAL;
        return;
      }

      throw new Error('attn: maybe missed a known tile configuration?');
    });
  });
  return tiles
    .map(line => line.join(''))
    .join('\n');
}

/**
 * Fill in all knowable traces
 * @param originalTrace Damaged board to complete
 * @returns Board with all knowable traces filled in
 */
function completeTrace(originalTrace: string) {
  let completedTrace = ''.concat(originalTrace);
  let lastPass = '';
  do {
    lastPass = ''.concat(completedTrace);
    completedTrace = deriveDamagedTiles(completedTrace);
  } while (lastPass !== completedTrace);
  return completedTrace;
}

/**
 * Estimate mainboard print time
 * @param trace Board to estimate
 * @returns The estimated board print time in microseconds
 */
function estimatePrintTime(trace: string) {
  const tiles = trace
    .split('\n')
    .map(line => line.split(''));
  return tiles.reduce((total, nextRow, i) => {
    return total + nextRow.reduce((rowTotal, nextTile, j) => {
      if (nextTile === '#' || nextTile === '.') return rowTotal;
      // 1. get base print time:
      // - `|`: 2 microseconds
      // - `-`: 3 microseconds
      // - `F`: 5 microseconds
      // - `7`: 7 microseconds
      // - `L`: 11 microseconds
      // - `J`: 13 microseconds
      const printHash: Record<string, number> = {
        '|': 2,
        '-': 3,
        'F': 5,
        '7': 7,
        'L': 11,
        'J': 13,
      } as const;
      // 2. get the position factor (1 + i + 1000 * j):
      // - The position factor starts at 1;
      // - it goes up by 1 for each tile between this tile and the top edge of the board,
      // - and it goes up by 1000 for each tile between this tile and the left edge of the board.
      // 3. multiple base print time by position factor
      const basePrint = printHash[nextTile];
      const positionFactor = 1 + i + (1000 * j);
      return rowTotal + basePrint * positionFactor;
    }, 0);
  }, 0);
}

/**
 * TODO:
 * @param trace
 * @returns
 */
// function completeClosedLoops(trace: string) {
//   const tiles = trace
//     .split('\n')
//     .map(line => line.split(''));
//   return tiles
//     .map(line => line.join(''))
//     .join('\n');
// }

/**
 * Validate all provided examples
 */
function runExamples() {
  const example1 = `...#..
......
F...F.
L..7..
......
...#..`;
  const expected1 = `F-7#F7
L.....
F..JF.
L..7..
F.....
L-J#LJ`;
  const completed1 = completeTrace(example1);
  equal(
    completed1,
    expected1,
    new Error(`\n${completed1} \n\nis not \n\n${expected1}\n`)
  );
  equal(estimatePrintTime(completed1), 290521);
  // TODO:
  //   const closedLoops1 = completeClosedLoops(completed1);
  //   const expectedClosedLoops1 = `F-7#F7
  // L7|FJ|
  // FJLJFJ
  // L7F7L7
  // FJ|L7|
  // L-J#LJ`;
  //   equal(
  //     closedLoops1,
  //     expectedClosedLoops1,
  //     new Error(`\n${closedLoops1} \n\nis not \n\n${expectedClosedLoops1}`)
  //   );
  //   equal(estimatePrintTime(closedLoops1), 662985);

  const tinyTimeExample = `F-7
|#|
L-J`;
  const expectedTinyTime = 50104;
  equal(estimatePrintTime(tinyTimeExample), expectedTinyTime);

  const example2 = `..........
.|.F..|...
..|....-..
...L.F-..J
L...#...-.
.....-...|
..7#L..|..
|.........
..||..-.-.
..........`;

  const expected2 = `F7F-.....7
|||F..|L..
..||FJL-..
...LJF-..J
L..7#L..-7
F..JF-.F7|
|F7#L..|||
|||F...JLJ
||||..---7
LJLJL----J`;
  const completed2 = completeTrace(example2);
  equal(
    completed2,
    expected2,
    new Error(`\n${completed2} \n\nis not \n\n${expected2}`)
  );
  const expected2Time = 1853455;
  equal(estimatePrintTime(completed2), expected2Time);
  // TODO:
//   const completedLoops2 = completeClosedLoops(completed2);
//   equal(
//     completedLoops2,
//     `F7F-7F7F-7
// |||FJ||L7|
// ||||FJL-J|
// |LJLJF---J
// L--7#L---7
// F--JF-7F7|
// |F7#L7||||
// |||F7|LJLJ
// |||||L---7
// LJLJL----J`
//   );
}

async function main() {
  runExamples();
  const input = await getProblemInput();
  const part1 = estimatePrintTime(completeTrace(input));
  console.log(`part 1 - ${part1.toString()}`);
}

void main();