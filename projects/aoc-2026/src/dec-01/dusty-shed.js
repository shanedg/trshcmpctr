import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

async function readInputToIdList() {
  try {
    const filePath = join(import.meta.dirname, 'dusty-shed-input.txt');
    const contents = await readFile(filePath, { encoding: 'utf-8' });
    return contents
      .split('\n')
      // Only numbers are valid ids, avoid converting null to 0
      .filter(Number)
      .map(Number);
  } catch {
    return null;
  }
}

/**
 * @param {number[]} ids
 */
function createIdFrequencyMap(ids) {
  const idFrequencyMap = new Map();
  ids.forEach(id => {
    if (idFrequencyMap.has(id)) {
      const previousFrequency = idFrequencyMap.get(id);
      idFrequencyMap.set(id, previousFrequency + 1);
    } else {
      idFrequencyMap.set(id, 1);
    }
  });
  return idFrequencyMap;
}

const ids = await readInputToIdList();
if (!ids) {
  throw new Error('attn: missing input');
}

const idFrequencyTuples = Array.from(createIdFrequencyMap(ids).entries());
const idsRankedByFrequencyAscending = idFrequencyTuples
  .map(([id, count]) => ({ id, count }))
  .sort((a, b) => a.count - b.count)
  .reverse();

const top3MostFrequentIds = idsRankedByFrequencyAscending
  .slice(0, 3)
  .map(({ id }) => id);

console.log(`part 1: ${top3MostFrequentIds.reduce((a, b) => a * b)}`);

const top3LeastFrequentIds = idsRankedByFrequencyAscending
  .slice(-3)
  .map(({ id }) => id);

console.log(`part 2: ${top3LeastFrequentIds.reduce((a, b) => a * b)}`);
