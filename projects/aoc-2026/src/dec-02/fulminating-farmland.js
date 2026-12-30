import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

const ROYGBV = 'roygbv';

async function readInputToString() {
  try {
    const filePath = join(import.meta.dirname, 'fulminating-farmland-input.txt');
    return await readFile(filePath, { encoding: 'utf-8' });
  } catch {
    return null;
  }
}

const rawInput = await readInputToString();
if (!rawInput) {
  throw new Error('attn: missing input');
}

const normalizedInput = Array.from(rawInput.trim());

/**
 * @param {string} waypointColor
 */
function convertWaypointColorToIndex(waypointColor) {
  return ROYGBV.indexOf(waypointColor);
}

/**
 * @param {string} fromWaypoint
 * @param {string} toWaypoint
 */
function computeDistanceToNextWaypoint(fromWaypoint, toWaypoint) {
  const w1 = convertWaypointColorToIndex(fromWaypoint);
  const w2 = convertWaypointColorToIndex(toWaypoint);
  if (w1 === w2) {
    return ROYGBV.length;
  } else if (w1 < w2) {
    return w2 - w1;
  } else {
    return ROYGBV.length - w1 + w2;
  }
}

/**
 * @param {Array<string>} program
 */
function computeTotalDistance(program) {
  let current = 'r';
  return program.reduce((prev, next) => {
    const toNextWaypoint = computeDistanceToNextWaypoint(current, next);
    current = next;
    return prev + toNextWaypoint;
  }, 0);
}

const part1Distance = computeTotalDistance(normalizedInput);
console.log(`part 1: ${part1Distance}`);

const greatestDistanceProgram = [...normalizedInput].sort((a, b) => {
  // r is the starting waypoint so must be ordered first
  if (a === 'r') {
    return -1;
  }
  if (b === 'r') {
    return 1;
  }
  // reversing the order of remaining waypoints produces the longest individual segments
  return ROYGBV.indexOf(b) - ROYGBV.indexOf(a);
});

const part2Distance = computeTotalDistance(greatestDistanceProgram);
console.log(`part 2: ${part2Distance}`);
