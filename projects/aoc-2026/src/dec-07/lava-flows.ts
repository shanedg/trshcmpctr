import { equal } from 'node:assert';
import { getProblemInput } from '../get-problem-input.ts';

interface Rule {
  operation: 'at' | 'from' | 'between';
  subject: string;
}

interface RuleWithCoordinates {
  x: number;
  y: number;
}

type AtRule = Rule & RuleWithCoordinates & {
  operation: 'at';
};

type FromRule = Rule & RuleWithCoordinates & {
  operation: 'from';
  location: string;
};

type BetweenRule = Rule & {
  operation: 'between';
  location1: string;
  location2: string;
};

type Instruction = AtRule | FromRule | BetweenRule;

type InstructionCache = Record<string, Instruction>;

/**
 * Collect instruction data from the problem input
 * @param instructions Problem input
 * @returns Instruction dictionary
 */
function collectInstructions(instructions: string[]) {
  const instructionCache: InstructionCache = {};
  instructions.forEach(instruction => {
    const [name, operation] = instruction.split(' is ');
    if (operation.startsWith('at')) {
      const [x, y] = operation.split('at ')[1].split(',');
      instructionCache[name] = {
        subject: name,
        operation: 'at',
        x: parseInt(x),
        y: parseInt(y),
      };
      return;
    }
    if (operation.startsWith('+') || operation.startsWith('-')) {
      const [delta, location] = operation.split(' from ');
      const [x, y] = delta.split(',');
      instructionCache[name] = {
        subject: name,
        operation: 'from',
        x: parseInt(x),
        y: parseInt(y),
        location,
      };
      return;
    }
    if (operation.startsWith('between')) {
      const [location1, location2] = operation.split('between ')[1].split(' and ');
      instructionCache[name] = {
        subject: name,
        operation: 'between',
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
  if (target.operation === 'at') {
    const { x, y } = target;
    return { x, y};
  }
  if (target.operation === 'from') {
    const { x, y, location } = target;
    return addCoordinates({ x, y }, findCoordinate(location, instructions));
  }
  const { location1, location2 } = target;
  return findHalfwayPoint(
    findCoordinate(location1, instructions),
    findCoordinate(location2, instructions)
  );
}

/**
 * TODO: Rework prompted by Part 2
 * @param instructions Problem input
 * @returns List of structured rules
 */
function collectInstructionsExhaustively(instructions: string[]): Instruction[] {
  return instructions.map(instruction => {
    const [subject, rule] = instruction.split(' is ');
    if (rule.startsWith('+') || rule.startsWith('-')) {
      const [coords, location] = rule.split(' from ');
      const [x, y] = coords.split(',');
      return {
        subject,
        operation: 'from',
        location,
        x: parseInt(x),
        y: parseInt(y),
      };
    }
    if (rule.startsWith('between')) {
      const [location1, location2] = rule.split('between ')[1].split(' and ');
      return {
        subject,
        operation: 'between',
        location1,
        location2,
      };
    }
    const [x, y] = rule.split('at ')[1].split(',');
    return {
      subject,
      operation: 'at',
      x: parseInt(x),
      y: parseInt(y),
    };
  });
}

// function reverseFind(name: string, rules: Instruction[], knownLocations: Map<string, Coordinate>): Coordinate {
//   const nonSubjectLocations = rules.filter(rule => {
//     switch (rule.operation) {
//     // case 'from':
//     //   return rule.location === name;
//     case 'between':
//       return rule.location1 === name || rule.location2 === name;
//     default:
//       return false;
//     }
//   });
//   if (nonSubjectLocations.length < 1 || nonSubjectLocations.length > 1) {
//     console.log('non-subject locations:', nonSubjectLocations);
//     throw new Error('attn: omg how to HANDLE???');
//   }
//   // const [onlyHope] = nonSubjectLocations;
//   // const onlyHope = nonSubjectLocations[0] as BetweenRule;
//   const onlyHope = nonSubjectLocations[nonSubjectLocations.length - 1] as BetweenRule;
//   // const knownSubject = knownLocations.get(onlyHope.subject);
//   // const knownEnd = knownLocations.get(onlyHope.location1 === name ? onlyHope.location2 : onlyHope.location1);
//   const knownSubject = findCoordinateExhaustive(onlyHope.subject, rules, knownLocations);
//   const knownEnd = findCoordinateExhaustive(onlyHope.location1 === name ? onlyHope.location2 : onlyHope.location1, rules, knownLocations);
//   const delta = addCoordinates(knownSubject, { x: -knownEnd.x, y: -knownEnd.y });
//   const inferredEnd = addCoordinates(knownSubject, delta);
//   // return addCoordinates(knownSubject, delta);
//   knownLocations.set(onlyHope.location1 === name ? onlyHope.location1 : onlyHope.location2, inferredEnd);
//   return inferredEnd;
// }

/**
 * TODO:
 * @param name
 * @param exhaustiveRules
 * @param knownLocations
 * @returns
 */
function findCoordinateExhaustive(name: string, exhaustiveRules: Instruction[], knownLocations: Map<string, Coordinate>): Coordinate {
  const known = knownLocations.get(name);
  if (known) {
    return known;
  }
  const subjectRules = exhaustiveRules.filter(rule => rule.subject === name);
  if (subjectRules.length === 0) {
    throw new Error('attn: not implemented!');
    // return reverseFind(name, exhaustiveRules, knownLocations);
  }
  if (subjectRules.length > 1) {
    console.log('subject rules:', subjectRules);
    throw new Error('attn: how to handle????');
  }
  const [rule] = subjectRules;
  if (rule.operation === 'at') {
    return { x: rule.x, y: rule.y };
  }
  if (rule.operation === 'from') {
    const from = addCoordinates({ x: rule.x, y: rule.y }, findCoordinateExhaustive(rule.location, exhaustiveRules, knownLocations));
    knownLocations.set(rule.subject, from);
    return from;
  }
  const middle = findHalfwayPoint(
    findCoordinateExhaustive(rule.location1, exhaustiveRules, knownLocations),
    findCoordinateExhaustive(rule.location2, exhaustiveRules, knownLocations)
  );
  knownLocations.set(rule.subject, middle);
  return middle;
}

interface Replacement {
  find: string;
  replaceWith: string;
}

/**
 * TODO:
 * @param instructions Problem input
 * @returns X coordinates
 */
function solvePart2(instructions: string[]) {
  // const rules = collectInstructionsExhaustively(instructions);
  // const knownLocations = new Map<string, Coordinate>();
  // const replacementsPass1: Replacement[] = [];

  // const unusedRules: Instruction[] = [];

  // // Collect all known locations
  // const atRules = rules.filter(({ operation }) => operation === 'at') as AtRule[];
  // atRules.forEach(rule => {
  //   const knownCoordinates = knownLocations.entries().find(([, location]) => {
  //     return location.x === rule.x && location.y === rule.y;
  //   });
  //   if (!knownCoordinates) {
  //     knownLocations.set(rule.subject, { x: rule.x, y: rule.y });
  //     return;
  //   }
  //   replacementsPass1.push({
  //     find: rule.subject,
  //     replaceWith: knownCoordinates[0],
  //   });
  // });

  // const rules2 = rules.filter(({ operation }) => operation !== 'at');

  // // Infer all locations with specific distance from known locations
  // rules2.forEach(rule => {
  //   if (rule.operation === 'from') {
  //     const knownSubjectLocation = knownLocations.get(rule.subject);
  //     const knownRelativeLocation = knownLocations.get(rule.location);
  //     if (knownSubjectLocation && knownRelativeLocation) {
  //       return;
  //     }
  //     // If subject is known, we can get next location
  //     if (knownSubjectLocation && !knownRelativeLocation) {
  //       const potentialNextLocation = addCoordinates(knownSubjectLocation, { x: -rule.x, y: -rule.y });
  //       const potentialDuplicateLocation = knownLocations.entries().find(([, { x, y }]) => {
  //         return x === potentialNextLocation.x && y === potentialNextLocation.y;
  //       });
  //       // But we shouldn't ever add duplicate coordinates
  //       if (!potentialDuplicateLocation) {
  //         knownLocations.set(rule.location, potentialNextLocation);
  //         return;
  //       }
  //       // File duplicate locations to be resolved later
  //       replacementsPass1.push({
  //         find: rule.location,
  //         replaceWith: potentialDuplicateLocation[0],
  //       });
  //       return;
  //     }
  //     // If subject is not known, we can get it from the other location
  //     if (!knownSubjectLocation && knownRelativeLocation) {
  //       const potentialNextLocation = addCoordinates(knownRelativeLocation, { x: rule.x, y: rule.y });
  //       const potentialDuplicateLocation = knownLocations.entries().find(([, { x, y }]) => {
  //         return x === potentialNextLocation.x && y === potentialNextLocation.y;
  //       });
  //       // But we shouldn't ever add duplicate coordinates
  //       if (!potentialDuplicateLocation) {
  //         knownLocations.set(rule.subject, potentialNextLocation);
  //         return;
  //       }
  //       // File duplicate locations to be resolved later
  //       replacementsPass1.push({
  //         find: rule.subject,
  //         replaceWith: potentialDuplicateLocation[0],
  //       });
  //       return;
  //     }
  //     unusedRules.push(rule);
  //   }
  // });

  // replacementsPass1.forEach(({ find, replaceWith }) => {
  //   rules2.forEach(rule => {
  //     switch (rule.operation) {
  //     case 'at':
  //       if (rule.subject === find) {
  //         rule.subject = replaceWith;
  //       }
  //       break;
  //     case 'from':
  //       if (rule.subject === find) {
  //         rule.subject = replaceWith;
  //       }
  //       if (rule.location === find) {
  //         rule.location = replaceWith;
  //       }
  //       break;
  //     case 'between':
  //       if (rule.subject === find) {
  //         rule.subject = replaceWith;
  //       }
  //       if (rule.location1 === find) {
  //         rule.location1 = replaceWith;
  //       }
  //       if (rule.location2 === find) {
  //         rule.location2 = replaceWith;
  //       }
  //       break;
  //     }
  //   });
  // });

  // // Infer all remaining locations from "between" rules
  // const replacementsPass2: Replacement[] = [];
  // rules2.forEach(rule => {
  //   if (rule.operation === 'between') {
  //     const knownSubject = knownLocations.get(rule.subject);
  //     const knownL1 = knownLocations.get(rule.location1);
  //     const knownL2 = knownLocations.get(rule.location2);
  //     if (knownSubject && knownL1 && knownL2) {
  //       // Nothing to infer when we alreayd know all three locations
  //       return;
  //     }
  //     if (knownSubject && ((knownL1 && !knownL2) || (!knownL1 && knownL2))) {
  //       // If subject and only one of l1 and l2 are known, we can infer the other:
  //       // subject - l1 = delta
  //       // subject + delta = l2
  //       // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-assertion, @typescript-eslint/non-nullable-type-assertion-style -- we know one of l1 and l2 is present
  //       const knownEnd = knownL1 ?? knownL2 as Coordinate;
  //       const delta = addCoordinates(knownSubject, { x: -knownEnd.x, y: -knownEnd.y });
  //       const derivedEnd = addCoordinates(knownSubject, delta);
  //       const potentialDuplicateLocation = knownLocations.entries().find(([, { x, y }]) => {
  //         return x === derivedEnd.x && y === derivedEnd.y;
  //       });
  //       // But we shouldn't ever add duplicate coordinates
  //       if (!potentialDuplicateLocation) {
  //         knownLocations.set(knownL1 ? rule.location2 : rule.location1, derivedEnd);
  //         return;
  //       }
  //       // File duplicate locations to be resolved later
  //       replacementsPass2.push({
  //         find: knownL1 ? rule.location2 : rule.location1,
  //         replaceWith: potentialDuplicateLocation[0],
  //       });
  //       return;
  //     }
  //     if (!knownSubject && knownL1 && knownL2) {
  //       // If l1 and l2 are known, we can derive subject
  //       const derivedSubject = findHalfwayPoint(knownL1, knownL2);
  //       const potentialDuplicateLocation = knownLocations.entries().find(([, { x, y }]) => {
  //         return x === derivedSubject.x && y === derivedSubject.y;
  //       });
  //       // But we shouldn't ever add duplicate coordinates
  //       if (!potentialDuplicateLocation) {
  //         knownLocations.set(rule.subject, derivedSubject);
  //         return;
  //       }
  //       // File duplicate locations to be resolved later
  //       replacementsPass2.push({
  //         find: rule.subject,
  //         replaceWith: potentialDuplicateLocation[0],
  //       });
  //       return;
  //     }
  //     unusedRules.push(rule);
  //   }
  // });

  // // TODO: consolidate remaining known duplicate locations from "between" rules
  // if (replacementsPass2.length > 0) {
  //   throw new Error('attn: between pass DID find duplication!');
  // }

  // // AGAIN: Infer all locations with specific distance from known locations
  // const replacementsPass3: Replacement[] = [];
  // rules2.forEach(rule => {
  //   if (rule.operation === 'from') {
  //     const knownSubjectLocation = knownLocations.get(rule.subject);
  //     const knownRelativeLocation = knownLocations.get(rule.location);
  //     // If subject is known, we can get next location
  //     if (knownSubjectLocation && !knownRelativeLocation) {
  //       const potentialNextLocation = addCoordinates(knownSubjectLocation, { x: -rule.x, y: -rule.y });
  //       const potentialDuplicateLocation = knownLocations.entries().find(([, { x, y }]) => {
  //         return x === potentialNextLocation.x && y === potentialNextLocation.y;
  //       });
  //       // But we shouldn't ever add duplicate coordinates
  //       if (!potentialDuplicateLocation) {
  //         knownLocations.set(rule.location, potentialNextLocation);
  //         return;
  //       }
  //       // File duplicate locations to be resolved later
  //       replacementsPass3.push({
  //         find: rule.location,
  //         replaceWith: potentialDuplicateLocation[0],
  //       });
  //       return;
  //     }
  //     // If subject is not known, we can get it from the other location
  //     if (!knownSubjectLocation && knownRelativeLocation) {
  //       const potentialNextLocation = addCoordinates(knownRelativeLocation, { x: rule.x, y: rule.y });
  //       const potentialDuplicateLocation = knownLocations.entries().find(([, { x, y }]) => {
  //         return x === potentialNextLocation.x && y === potentialNextLocation.y;
  //       });
  //       // But we shouldn't ever add duplicate coordinates
  //       if (!potentialDuplicateLocation) {
  //         knownLocations.set(rule.subject, potentialNextLocation);
  //         return;
  //       }
  //       // File duplicate locations to be resolved later
  //       replacementsPass3.push({
  //         find: rule.subject,
  //         replaceWith: potentialDuplicateLocation[0],
  //       });
  //     }
  //   }
  // });
  // replacementsPass3.forEach(({ find, replaceWith }) => {
  //   rules.forEach(rule => {
  //     switch (rule.operation) {
  //     case 'at':
  //       if (rule.subject === find) {
  //         rule.subject = replaceWith;
  //       }
  //       break;
  //     case 'from':
  //       if (rule.subject === find) {
  //         rule.subject = replaceWith;
  //       }
  //       if (rule.location === find) {
  //         rule.location = replaceWith;
  //       }
  //       break;
  //     case 'between':
  //       if (rule.subject === find) {
  //         rule.subject = replaceWith;
  //       }
  //       if (rule.location1 === find) {
  //         rule.location1 = replaceWith;
  //       }
  //       if (rule.location2 === find) {
  //         rule.location2 = replaceWith;
  //       }
  //       break;
  //     }
  //   });
  // });

  // const shovel = findCoordinateExhaustive('SHOVEL', rules, knownLocations);
  // equal(`${shovel.x.toString()},${shovel.y.toString()}`, '17147,16737');

  // const bigX = findCoordinateExhaustive('X', rules, knownLocations);
  // return `x: ${bigX.x.toString()},${bigX.y.toString()}`;
}

async function main() {
  const input = await getProblemInput();
  const instructions = collectInstructions(input.split('\n'));

  const { x, y } = findCoordinate('SHOVEL', instructions);
  const shovelCoordinates = `${x.toString()},${y.toString()}`;
  console.log('part 1 -', shovelCoordinates);
  equal(shovelCoordinates, '17147,16737');

  const part2 = solvePart2(input.split('\n'));
  console.log('part 2 -', part2);
}

void main();
