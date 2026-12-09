import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

async function readInputToString() {
  try {
    const filePath = join(import.meta.dirname, 'perilous-pier-input.txt');
    return await readFile(filePath, { encoding: 'utf-8' });
  } catch {
    return null;
  }
}

const input = await readInputToString();
if (!input) {
  throw new Error('attn: missing input');
}

const damagedBarCodes = input
// const damagedBarCodes = `rgbrgbrgbr
// ?rv
// o??v???y
// ??bg?v??
// ??b?????
// ???`
  .trim()
  .split('\n');

/**
 * @param {string} actual
 * @param {string} expected
 */
function testPrintedCode(actual, expected) {
  return Array.from(expected).every((expectedColor, index) => {
    if (Array.from(actual)[index] === expectedColor) {
      return true;
    }
    if (expectedColor === '?') {
      return true;
    }
    return false;
  });
}

assert(testPrintedCode('rg', '?g'));
assert(testPrintedCode('rr', '??'));
assert(testPrintedCode('rgbrgbrgbr', 'rgbrgbrgbr'));

/**
 * @param {string} instructions
 * @param {string} expected
 */
function printPattern(instructions, expected) {
  let result = '';
  for (let i = 0; i < expected.length; i++) {
    result += instructions.charAt(i % instructions.length);
  }
  return result;
}

assert(printPattern('rgb', 'rgbrgbrgbr') === 'rgbrgbrgbr');

/**
 * @param {Set} availableColors 
 * @param {string} expected
 * @param {string} pattern
 */
function bruteForce(availableColors, expected, pattern) {
  const expectedTemp = Array.from(expected);
  // Any valid pattern must be >=1 length and match from the beginning of expected colors
  if (pattern.length && !Array.from(pattern).every((color, index) => {
    if (expectedTemp[index] === '?') {
      return true;
    }
    return color === expectedTemp[index];
  })) {
    return null;
  }

  // Found solution:
  const actual = printPattern(pattern, expectedTemp.join(''));
  if (pattern && testPrintedCode(actual, expectedTemp.join(''))) {
    return pattern;
  }

  // Next character in pattern is known:
  const nextExpectedCharacter = expected.charAt(pattern.length);
  if (nextExpectedCharacter !== '?') {
    return bruteForce(availableColors, expected, pattern + nextExpectedCharacter);
  }

  // Next character in pattern is not known:
  const colorCandidates = Array.from(availableColors);
  let candidate = null;
  let shortestTest = null;
  while (colorCandidates.length > 0) {
    candidate = colorCandidates.pop();
    const test = bruteForce(availableColors, expected, pattern + candidate);
    if (test && (!shortestTest || test.length < shortestTest.length)) {
      shortestTest = test;
    }
  }
  return shortestTest;
}

/**
 * @param {Array<string>} barcode
 */
function getFewestInstructions(barcode) {
  let instructionCount = 0;

  const hasIllegibleColors = barcode.some(color => color === '?');
  if (!hasIllegibleColors) {
    // If no missing colors, it's some subset of the existing barcode:
    // rgbrgbrgbr - rgb
    let pattern = '';
    for (let i = 0; i < barcode.length; i++) {
      pattern += barcode[i];
      instructionCount++;
      const candidate = printPattern(pattern, barcode.join(''));
      if (testPrintedCode(candidate, barcode.join(''))) {
        break;
      }
    }
    return instructionCount;
  }

  // Patterns with any missing colors should only include already-present ones
  const availableColors = barcode.reduce((available, next) => {
    if (next !== '?' && !available.has(next)) {
      available.add(next);
    }
    return available;
  }, new Set());

  // Only-missing-colors or only-one-present-color patterns only ever need one instruction:
  // ??b????? - b (bbbbbbbb)
  // ??? - r (rrr)
  if (availableColors.size <= 1) {
    return 1;
  }

  // If any illegible colors, brute force permutations with repetition/replacement recursively:
  // ?rv - vr (vrv)
  // o??v???y - ovyvo (ovyvoovy)
  // ??bg?v?? - bvbg (bvbgbvbg)
  const illegibleInstructions = bruteForce(availableColors, barcode.join(''), '');
  return illegibleInstructions.length;
}

const result = damagedBarCodes.reduce((instructionCount, nextCode) => {
  return instructionCount + getFewestInstructions(Array.from(nextCode));
}, 0);
console.log(`part 1 - ${result}`);
assert(result === 8039);

const bigCode = input
  .trim()
  .split('\n')
  .join('');

console.log(`big code recursive time complexity ceiling: ${'roygbv'.length}^${bigCode.length}`);

function testSolutionOfLength(barcode, instructionCount) {
  // to check if there's a solution at a given length:
  // push length empty strings into a solution array
  const instructionPlaceholders = new Array(bigCode.length).fill('');

  // then, for each character in the big code:
  let barcodeIndex = -1;
  while(barcodeIndex < barcode.length - 1) {
    barcodeIndex++;
    const currentColor = barcode.charAt(barcodeIndex);
    // a valid solution must be illegible ("?"); OR
    if (currentColor === '?') {
      continue;
    }

    const instructionIndex = barcodeIndex % instructionCount;
    if (instructionPlaceholders[instructionIndex] === '') {
      // OR: a valid solution must include the color at the equivalent position in big code.
      instructionPlaceholders[instructionIndex] = currentColor;
      // console.log('continue after setting solution @', instructionIndex, 'to', instructionPlaceholders[instructionIndex], '(', currentColor, ')');
      continue;
    }

    // if the candidate solution ever doesn't match the equivalent position in big code,
    // stop evaluating it
    if (instructionPlaceholders[instructionIndex] !== currentColor) {
      return false;
    }
  }
  return true;
}

// for (at most) length of big code:
// check if there's a solution at that length
let part2Length = 1;
while(part2Length < bigCode.length) {
  const hasSolution = testSolutionOfLength(bigCode, part2Length);
  if (hasSolution) {
    break;
  }
  part2Length++;
}

/**
 * with thanks to:
 * https://github.com/JoanaBLate/advent-of-code-js/blob/f8aac92db75faf346810a91d8ad6de5b044e868e/2026/day04-solve2.js
 */
console.log('part 2 -', part2Length);
assert(part2Length === 1765);
