import { equal } from 'node:assert';

/**
 * Append the provided value.
 * Replaces 0 instead of appending.
 */
function append(current: number, value: number) {
  if (current === 0) {
    return value;
  }
  return current * 10 + value;
}

equal(append(0, 1), 1);
equal(append(1, 2), 12);
equal(append(12, 3), 123);

/**
 * Multiply by the provided value
 */
function multiply(current: number, value: number) {
  return current * value;
}

equal(multiply(0, 1), 0);
equal(multiply(1, 1), 1);
equal(multiply(4, 4), 16);

/**
 * Divide by the provided value
 */
function divide(current: number, value: number) {
  return Math.floor(current / value);
}

equal(divide(118, 7), 16);
equal(divide(16, 7), 2);

/**
 * Replace any instances of target digits with value
 * @param current
 * @param target What to replace
 * @param value What to replace it with
 */
function replace(current: number, target: number, value: number) {
  return Number(current.toString().replaceAll(target.toString(), value.toString()));
}

equal(replace(10, 1, 2), 20);
equal(replace(11, 1, 2), 22);
equal(replace(123, 2, 4), 143);

/**
 * Replace digits with their octal representation
 */
function octal(current: number) {
  return Number(current.toString(8));
}

equal(octal(10), 12);
equal(octal(12), 14);
equal(octal(8), 10);

/**
 * Remove the rightmost digit.
 * Reduce single digits to 0.
 */
function backspace(current: number) {
  if (current < 10) {
    return 0;
  }
  return Math.floor(current / 10);
}

equal(backspace(0), 0);
equal(backspace(1), 0);
equal(backspace(10), 1);
equal(backspace(123), 12);

/**
 * Derive the next display value after pressing a button
 * @param current Current display value
 * @param button Button to press
 * @returns Next display value
 */
export function pressButton(current: number, button: string) {
  if (button === '[oct]') {
    return octal(current);
  }
  if (button === '[bksp]') {
    return backspace(current);
  }
  const normalizedButton = button
    .replace('[', '')
    .replace(']', '');
  if (normalizedButton.startsWith('*')) {
    return multiply(current, Number(normalizedButton.slice(1)));
  }
  if (normalizedButton.startsWith('/')) {
    return divide(current, Number(normalizedButton.slice(1)));
  }
  if (normalizedButton.includes('->')) {
    const [a, b] = normalizedButton.split('->');
    return replace(current, Number(a), Number(b));
  }
  return append(current, Number(normalizedButton));
}

equal(pressButton(123, '[oct]'), 173);
equal(pressButton(10, '[oct]'), 12);
equal(pressButton(1, '[bksp]'), 0);
equal(pressButton(12, '[bksp]'), 1);
equal(pressButton(12, '[*2]'), 24);
equal(pressButton(12, '[/2]'), 6);
equal(pressButton(12, '[1->2]'), 22);
equal(pressButton(0, '[1]'), 1);
equal(pressButton(1, '[1]'), 11);
