import { equal } from 'node:assert';

import { getProblemInput } from '../get-problem-input.ts';
import { pressButton } from './press-button.ts';

function findAllValuesViaThreePresses(buttons: string[], presses: string[], displayValues: Map<number, string[]>) {
  const result = presses.reduce((fancyMicrowaveDisplay, nextButton) => {
    const nextDisplay = pressButton(fancyMicrowaveDisplay, nextButton);
    return nextDisplay;
  }, 0);;
  if (!displayValues.has(result)) {
    displayValues.set(result, presses);
  }
  if (presses.length < 3) {
    buttons.forEach(button => {
      findAllValuesViaThreePresses(buttons, [...presses, button], displayValues);
    });
  }
}

function solvePart1(buttons: string[]) {
  const displayValues = new Map<number, string[]>();
  findAllValuesViaThreePresses(buttons, [], displayValues);
  return Array
    .from(displayValues.keys())
    .reduce((p, n) => p + n);
}

const allValues = new Set<number>();

function findAllValuesAtMostFourDigits(display: number, button: string, buttons: string[]) {
  const nextDisplay = pressButton(display, button);
  if (nextDisplay > 9999) {
    return;
  }
  if (allValues.has(nextDisplay)) {
    return;
  }
  allValues.add(nextDisplay);
  for (const b of buttons) {
    findAllValuesAtMostFourDigits(nextDisplay, b, buttons);
  }
}

// with thanks to: https://github.com/JoanaBLate/advent-of-code-js/blob/f8aac92db75faf346810a91d8ad6de5b044e868e/2026/day05-solve2.js
function solvePart2(buttons: string[]) {
  for (const b of buttons) {
    findAllValuesAtMostFourDigits(0, b, buttons);
  }

  return Array
    .from(allValues.values())
    .reduce((p, n) => p + n);
}

async function main() {
  const input = await getProblemInput();
  const buttons = input.split(' ');

  const part1 = solvePart1(buttons);
  console.log('part 1 -', part1);
  equal(part1, 17952);

  const part2 = solvePart2(buttons);
  console.log('part 2 -', part2);
  equal(part2, 41269647);
}

void main();
