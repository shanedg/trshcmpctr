import { equal } from 'node:assert';
import { getProblemInput } from '../get-problem-input.ts';

const exampleInput = `A is at 10606,13707
B is +17,-161 from A
C is -91,+60 from D
E is at 10379,13888
G is +0,-0 from H
SHOVEL is between F and C
F is at 9960,13817
D is between E and B`;
// example solution: 10185,13797

interface Operation {
  op: 'at' | 'from' | 'between';
}

interface OperationWithCoordinates {
  x: number;
  y: number;
}

interface OperationWithLocation {
  location: string;
}

interface OperationWithLocations {
  location1: string;
  location2: string;
}

type AtInstruction = Operation & OperationWithCoordinates;

type FromInstruction = Operation & OperationWithCoordinates & OperationWithLocation;

type BetweenInstruction = Operation & OperationWithLocations;

type Instruction = AtInstruction | FromInstruction | BetweenInstruction;

type InstructionCache = Record<string, Instruction>;

/**
 * Collect instruction data from the problem input
 * @param input Problem input
 * @returns Instruction dictionary
 */
function collectInstructions(input: string) {
  const instructionCache: InstructionCache = {};
  input.split('\n').forEach(instruction => {
    const [name, operation] = instruction.split(' is ');
    if (operation.startsWith('at')) {
      const [x, y] = operation.split('at ')[1].split(',');
      instructionCache[name] = {
        op: 'at',
        x: parseInt(x),
        y: parseInt(y),
      };
      return;
    }
    if (operation.startsWith('+') || operation.startsWith('-')) {
      const [delta, location] = operation.split(' from ');
      const [x, y] = delta.split(',');
      instructionCache[name] = {
        op: 'from',
        x: parseInt(x),
        y: parseInt(y),
        location,
      };
      return;
    }
    if (operation.startsWith('between')) {
      const [location1, location2] = operation.split('between ')[1].split(' and ');
      instructionCache[name] = {
        op: 'between',
        location1,
        location2,
      };
      return;
    }
  });
  return instructionCache;
}

interface Coordinate {
  x: number;
  y: number;
}

/**
 * Add two coordinates together
 * @param coordinate1 Start position
 * @param coordinate2 Translation
 * @returns New position
 */
function addCoordinates(coordinate1: Coordinate, coordinate2: Coordinate): Coordinate {
  return {
    x: coordinate1.x + coordinate2.x,
    y: coordinate1.y + coordinate2.y,
  };
}

/**
 * Find the exact halfway point between two coordinates
 * @param coordinate1
 * @param coordinate2
 * @returns New position
 */
function findHalfwayPoint(coordinate1: Coordinate, coordinate2: Coordinate): Coordinate {
  return {
    x: Math.abs(coordinate1.x - coordinate2.x) / 2 + Math.min(coordinate1.x, coordinate2.x),
    y: Math.abs(coordinate1.y - coordinate2.y) / 2 + Math.min(coordinate1.y, coordinate2.y),
  };
}

/**
 * Find the coordinates for a given location
 * @param name Unique location name
 * @param instructions Instruction dictionary
 * @returns Location coordinates
 */
function findCoordinate(name: string, instructions: InstructionCache): Coordinate {
  const target = instructions[name];
  if (target.op === 'at') {
    const { x, y } = target as AtInstruction;
    return { x, y};
  }
  if (target.op === 'from') {
    const { x, y, location } = target as FromInstruction;
    return addCoordinates({ x, y }, findCoordinate(location, instructions));
  }
  const { location1, location2 } = target as BetweenInstruction;
  return findHalfwayPoint(
    findCoordinate(location1, instructions),
    findCoordinate(location2, instructions)
  );
}

async function main(useRealInput: boolean) {
  const input = useRealInput ?
    await getProblemInput() :
    exampleInput;
  const instructions = collectInstructions(input);

  const { x, y } = findCoordinate('SHOVEL', instructions);
  const shovelCoordinates = `${x.toString()},${y.toString()}`;
  console.log('part 1 -', shovelCoordinates);
  equal(shovelCoordinates, useRealInput ? '17147,16737' : '10185,13797');
}

void main(true);
