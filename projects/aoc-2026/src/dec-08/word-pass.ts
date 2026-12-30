import { equal } from 'node:assert';

import { getProblemInput } from '../get-problem-input.ts';

function extendPasswordByStep(previous: string, step: number) {
  const nextExtension = Array
    .from(previous.slice(step - 1, step + step - 1))
    .toReversed()
    .join('');
  return previous.concat(nextExtension);
}

equal(extendPasswordByStep('abcde', 1), 'abcdea');
equal(extendPasswordByStep('abcdea', 2), 'abcdeacb');
equal(extendPasswordByStep('abcdeacb', 3), 'abcdeacbedc');
equal(extendPasswordByStep('abcdeacbedc', 4), 'abcdeacbedccaed');
equal(extendPasswordByStep('abcdeacbedccaed', 5), 'abcdeacbedccaedebcae');
equal(
  extendPasswordByStep('abcdeacbedccaedebcaecdebcaaccdebcdeaccdebbedeaccdeacbedeaccd', 11),
  'abcdeacbedccaedebcaecdebcaaccdebcdeaccdebbedeaccdeacbedeaccdceacbedeacc'
);

function generateExtendedPasswordOfAtLeastLength(seed: string, length: number) {
  let steps = 0;
  let extendedSeed = seed;
  while (extendedSeed.length <= length) {
    extendedSeed = extendPasswordByStep(extendedSeed, steps + 1);
    steps++;
  }
  return extendedSeed;
}

equal(
  generateExtendedPasswordOfAtLeastLength('abcde', 60 + 8),
  'abcdeacbedccaedebcaecdebcaaccdebcdeaccdebbedeaccdeacbedeaccdceacbedeacc'
);
equal(
  generateExtendedPasswordOfAtLeastLength('abcde', 60 + 8),
  'abcdeacbedccaedebcaecdebcaaccdebcdeaccdebbedeaccdeacbedeaccdceacbedeacc'
);
equal(
  'abcdeacbedccaedebcaecdebcaaccdebcdeaccdebbedeaccdeacbedeaccdceacbedeacc'.slice(59, 59 + 8),
  'dceacbed'
);

async function main() {
  const input = await getProblemInput();
  const [seedField, startField, lengthField] = input.split('\n');
  const seed = seedField.split(': ')[1];
  const passwordStart = parseInt(startField.split(': ')[1]);
  const passwordLength = parseInt(lengthField.split(': ')[1]);

  const extendedSeed = generateExtendedPasswordOfAtLeastLength(seed, passwordStart + passwordLength);
  const password = extendedSeed.slice(passwordStart - 1, passwordStart + passwordLength - 1);
  console.log(`part 1 - password: ${password}`);
  equal(password, 'shjgrcqwhjqcshqc');

  const part2PasswordStart = passwordStart + 100000000000000;
  // Naive attempt at part 2 does not complete, eventually throws:
  // RangeError: Invalid string length
  const part2ExtendedSeed = generateExtendedPasswordOfAtLeastLength(seed, part2PasswordStart + passwordLength);
  const password2 = part2ExtendedSeed.slice(part2PasswordStart - 1, part2PasswordStart + passwordLength - 1);
  console.log(`part 2 - password: ${password2}`);
}

void main();
