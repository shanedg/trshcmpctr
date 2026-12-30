// eslint-disable-next-line @eslint-community/eslint-comments/disable-enable-pair -- FIXME:
/* eslint-disable @typescript-eslint/no-unused-vars -- TODO: */
import { equal } from 'node:assert/strict';

import { getProblemInput } from '../get-problem-input.ts';

const example1 = `
###################
#@#...#@....#@....#
#.#.#.#.###.#.#####
#...#.#.#.#.#.#...#
#.#####.#.#.#.#.#.#
#....S#...#S#...#S#
###################

#########################
#@..#.#@....#@..#.#@....#
#.###.#.#####.#.#.#####.#
#.....#.#...#.#.#.#.#...#
#####.#.#.###.###.#.#.###
#....S#....S#....S#....S#
#########################

#########################
#@..#...#@....#.#@......#
#.#.#.#.#.#####.#.#.#####
#.#...#.#.#.....#.#.....#
#.#######.#.###.#.#####.#
#...#...#.#...#.#.#...#.#
#.#.#.###.###.#.#.###.#.#
#.#....S#.....#S#...#..S#
#########################
`.trim();
const expected1 = 48384;

async function main() {
  const input = await getProblemInput();
  console.log(input);
}

void main();
