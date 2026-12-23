/* eslint-disable @eslint-community/eslint-comments/disable-enable-pair -- CONFLICT */
/* eslint-disable @typescript-eslint/non-nullable-type-assertion-style -- CONFLICT */
/* eslint-disable @typescript-eslint/prefer-nullish-coalescing -- CONFLICT */
import { deepEqual, equal } from 'node:assert';
import { getProblemInput } from '../get-problem-input.ts';

interface RuleCommon {
  operation: 'at' | 'from' | 'between';
  subjectId: string;
}

interface RuleWithCoordinates {
  x: number;
  y: number;
}

type AtRule = RuleCommon & RuleWithCoordinates & {
  operation: 'at';
};

type FromRule = RuleCommon & RuleWithCoordinates & {
  operation: 'from';
  fromId: string;
};

type BetweenRule = RuleCommon & {
  operation: 'between';
  betweenId1: string;
  betweenId2: string;
};

type FromOrBetweenRule = FromRule | BetweenRule;

type Instruction = AtRule | FromRule | BetweenRule;

interface Coordinate {
  x: number;
  y: number;
}

interface Replacement {
  search: string;
  replaceWith: string;
}

type KnownCoordinates = Map<string, Coordinate>;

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
 * TODO: Rework prompted by Part 2
 * @param instructions Problem input
 * @returns List of structured rules
 */
function collectRulesExhaustively(instructions: string[]): Instruction[] {
  return instructions.map(instruction => {
    const [subjectId, rule] = instruction.split(' is ');
    if (rule.startsWith('+') || rule.startsWith('-')) {
      const [coordinates, fromId] = rule.split(' from ');
      const [x, y] = coordinates.split(',');
      return {
        subjectId,
        operation: 'from',
        fromId,
        x: parseInt(x),
        y: parseInt(y),
      };
    }
    if (rule.startsWith('between')) {
      const [betweenId1, betweenId2] = rule.split('between ')[1].split(' and ');
      return {
        subjectId,
        operation: 'between',
        betweenId1,
        betweenId2,
      };
    }
    const [x, y] = rule.split('at ')[1].split(',');
    return {
      subjectId,
      operation: 'at',
      x: parseInt(x),
      y: parseInt(y),
    };
  });
}

/**
 * Check if one coordinate is equal to another
 * @returns Whether provided coordinates are equivalent
 */
function testCoordinateEquality({ x: x1, y: y1 }: Coordinate, {x: x2, y: y2 }: Coordinate) {
  return x1 === x2 && y1 === y2;
}

/**
 * TODO:
 * @param rules Problem input
 * @returns Map of location ids to coordinates
 */
function populateInitialCoordinates(rules: AtRule[]) {
  const knownLocationCoordinates: KnownCoordinates = new Map();
  rules.forEach(rule => {
    if (knownLocationCoordinates.has(rule.subjectId)) {
      // Assumption: no duplicate subject ids
      throw new Error('attn: duplicate known subject id in at-rules');
    }
    if (Array.from(knownLocationCoordinates.entries()).some(([, knownCoordinates]) => testCoordinateEquality(knownCoordinates, { x: rule.x, y: rule.y }))) {
      // Assumption: no duplicate coordinates
      throw new Error('attn: duplicate known location coordinates in at-rules');
    }
    knownLocationCoordinates.set(rule.subjectId, { x: rule.x, y: rule.y });
  });
  return knownLocationCoordinates;
}

/**
 * TODO:
 * @param rule
 * @param replacements
 * @param knownCoordinates
 * @returns
 */
function processFromRule(rule: FromRule, replacements: Replacement[], knownCoordinates: KnownCoordinates) {
  // FROM
  const knownSubject = knownCoordinates.get(rule.subjectId);
  const knownFrom = knownCoordinates.get(rule.fromId);
  // Nothing to do for a solved rule
  if (knownSubject && knownFrom) return;
  // Nothing to do for an un-solveable rule
  if (!knownSubject && !knownFrom) return;
  // Derive unknown SUBJECT via known FROM
  if (!knownSubject && knownFrom) {
    const newCoordinates = addCoordinates(knownFrom, { x: rule.x, y: rule.y });
    const duplicateCoordinatesTuple = Array.from(knownCoordinates.entries()).find(([, existingCoordinates]) => {
      return testCoordinateEquality(newCoordinates, existingCoordinates);
    });
    if (duplicateCoordinatesTuple) {
      const [existingId] = duplicateCoordinatesTuple;
      replacements.push({
        search: rule.subjectId,
        replaceWith: existingId,
      });
      return;
    }
    knownCoordinates.set(rule.subjectId, newCoordinates);
  }
  // Derive unknown FROM via known SUBJECT
  if (knownSubject && !knownFrom) {
    const newCoordinates = addCoordinates(knownSubject, { x: -rule.x, y: -rule.y });
    const duplicateCoordinatesTuple = Array.from(knownCoordinates.entries()).find(([, existingCoordinates]) => {
      return testCoordinateEquality(newCoordinates, existingCoordinates);
    });
    if (duplicateCoordinatesTuple) {
      const [existingId] = duplicateCoordinatesTuple;
      replacements.push({
        search: rule.fromId,
        replaceWith: existingId,
      });
      return;
    }
    knownCoordinates.set(rule.fromId, newCoordinates);
  }
}

/**
 * TODO:
 * @param rule
 * @param replacements
 * @param knownCoordinates
 * @returns
 */
function processBetweenRule(rule: BetweenRule, replacements: Replacement[], knownCoordinates: KnownCoordinates) {
  // BETWEEN
  const knownSubject = knownCoordinates.get(rule.subjectId);
  const knownBetween1 = knownCoordinates.get(rule.betweenId1);
  const knownBetween2 = knownCoordinates.get(rule.betweenId2);
  // Nothing to do for a solved rule
  if (knownSubject && knownBetween1 && knownBetween2) return;
  // Not possible to solve yet if 0 or even only 1 known
  if (!knownSubject && !knownBetween1 && !knownBetween2) return;
  if (knownSubject && !knownBetween1 && !knownBetween2) return;
  if (!knownSubject && knownBetween1 && !knownBetween2) return;
  if (!knownSubject && !knownBetween1 && knownBetween2) return;
  // Derive unknown SUBJECT from known BETWEEN1 and BETWEEN2
  if (!knownSubject && knownBetween1 && knownBetween2) {
    const newCoordinates = findHalfwayPoint(knownBetween1, knownBetween2);
    const duplicateCoordinatesTuple = Array.from(knownCoordinates.entries()).find(([, existingCoordinates]) => {
      return testCoordinateEquality(newCoordinates, existingCoordinates);
    });
    if (duplicateCoordinatesTuple) {
      const [existingId] = duplicateCoordinatesTuple;
      replacements.push({
        search: rule.subjectId,
        replaceWith: existingId,
      });
      return;
    }
    knownCoordinates.set(rule.subjectId, newCoordinates);
  }
  // Derive unknown BETWEEN1 from known SUBJECT and BETWEEN2
  if (knownSubject && !knownBetween1 && knownBetween2) {
    const delta = addCoordinates(knownSubject, { x: -knownBetween2.x, y: -knownBetween2.y });
    const newBetween1Coordinates = addCoordinates(knownSubject, delta);
    const duplicateCoordinatesTuple = Array.from(knownCoordinates.entries()).find(([, existingCoordinates]) => {
      return testCoordinateEquality(newBetween1Coordinates, existingCoordinates);
    });
    if (duplicateCoordinatesTuple) {
      const [existingId] = duplicateCoordinatesTuple;
      replacements.push({
        search: rule.betweenId1,
        replaceWith: existingId,
      });
      return;
    }
    knownCoordinates.set(rule.betweenId1, newBetween1Coordinates);
  }
  // Derive unknown BETWEEN2 from known SUBJECT and BETWEEN1
  if (knownSubject && knownBetween1 && !knownBetween2) {
    const delta = addCoordinates(knownSubject, { x: -knownBetween1.x, y: -knownBetween1.y });
    const newBetween2Coordinates = addCoordinates(knownSubject, delta);
    const duplicateCoordinatesTuple = Array.from(knownCoordinates.entries()).find(([, existingCoordinates]) => {
      return testCoordinateEquality(newBetween2Coordinates, existingCoordinates);
    });
    if (duplicateCoordinatesTuple) {
      const [existingId] = duplicateCoordinatesTuple;
      replacements.push({
        search: rule.betweenId2,
        replaceWith: existingId,
      });
      return;
    }
    knownCoordinates.set(rule.betweenId1, newBetween2Coordinates);
  }
}

/**
 * TODO:
 * @param replacements
 * @param rules
 */
function dedupeIds(replacements: Replacement[], rules: FromOrBetweenRule[]) {
  replacements.forEach(({ search, replaceWith }) => {
    if (search === 'X' || search === 'SHOVEL') {
      console.log('potential override!');
    }
    rules.forEach(rule => {
      if (rule.operation === 'from') {
        if (rule.subjectId === search) {
          rule.subjectId = replaceWith;
        }
        if (rule.fromId === search) {
          rule.fromId = replaceWith;
        }
      } else {
        if (rule.subjectId === search) {
          rule.subjectId = replaceWith;
        }
        if (rule.betweenId1 === search) {
          rule.betweenId1 = replaceWith;
        }
        if (rule.betweenId2 === search) {
          rule.betweenId2 = replaceWith;
        }
      }
    });
  });

  const temporary: FromOrBetweenRule[] = [];
  rules.forEach(rule => {
    if (!temporary.find(shadowedRule => {
      if (rule.operation === 'from') {
        if (shadowedRule.operation !== rule.operation) return false;
        if (shadowedRule.fromId !== rule.fromId) return false;
        if (shadowedRule.subjectId !== rule.subjectId) return false;
        if (shadowedRule.x !== rule.x) return false;
        if (shadowedRule.y !== rule.y) return false;
        return true;
      }
      if (shadowedRule.operation !== rule.operation) return false;
      if (shadowedRule.subjectId !== rule.subjectId) return false;
      // Mirrored between dupes
      if (shadowedRule.betweenId1 === rule.betweenId2 && shadowedRule.betweenId2 === rule.betweenId1) return true;
      if (shadowedRule.betweenId1 === rule.betweenId1 && shadowedRule.betweenId2 === rule.betweenId2) return true;
      if (shadowedRule.betweenId1 !== rule.betweenId1) return false;
      if (shadowedRule.betweenId2 !== rule.betweenId2) return false;
      return true;
    })) {
      temporary.push(rule);
    }
  });
  return temporary;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- KEEP
function countUnsolvedRules(rules: FromOrBetweenRule[], knownCoordinates: KnownCoordinates) {
  const stillUnsvolved = rules.filter(rule => {
    const knownSubject = knownCoordinates.get(rule.subjectId);
    if (rule.operation === 'from') {
      const knownFrom = knownCoordinates.get(rule.fromId);
      return !(knownSubject && knownFrom);
    }
    const knownBetween1 = knownCoordinates.get(rule.betweenId1);
    const knownBetween2 = knownCoordinates.get(rule.betweenId2);
    return !(knownSubject && knownBetween1 && knownBetween2);
  });
  console.log('still not solved:', stillUnsvolved.length);
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- KEEP
function countUnsolveableRules(rules: FromOrBetweenRule[], knownCoordinates: KnownCoordinates) {
  const notYetSolveable = rules.filter(rule => {
    const knownSubject = knownCoordinates.get(rule.subjectId);
    if (rule.operation === 'from') {
      const knownFrom = knownCoordinates.get(rule.fromId);
      return !knownSubject && !knownFrom;
    }
    const knownBetween1 = knownCoordinates.get(rule.betweenId1);
    const knownBetween2 = knownCoordinates.get(rule.betweenId2);
    // return !(knownSubject && knownBetween1 && knownBetween2);
    return ((!knownSubject && !knownBetween1 && !knownBetween2) ||
    (knownSubject && !knownBetween1 && !knownBetween2) ||
    (!knownSubject && knownBetween1 && !knownBetween2) ||
    (!knownSubject && !knownBetween1 && knownBetween2));
  });
  console.log('not solvable (yet?)', notYetSolveable.length);
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- KEEP
function countSolveableIn1(rules: FromOrBetweenRule[], knownCoordinates: KnownCoordinates) {
  const solveableIn1Step = rules.filter(rule => {
    const subject = knownCoordinates.get(rule.subjectId);
    if (rule.operation === 'from') {
      const from = knownCoordinates.get(rule.fromId);
      return subject ?? from;
    }
    const between1 = knownCoordinates.get(rule.betweenId1);
    const between2 = knownCoordinates.get(rule.betweenId2);
    return (
      (subject && between1) ||
      (subject && between2) ||
      (between1 && between2)
    );
  });
  console.log('theoretically solveable:', solveableIn1Step.length);
}

function consolidateSwappedBetweens(
  { subjectId: AS, betweenId1: A1, betweenId2: A2 }: BetweenRule,
  { subjectId: BS, betweenId1: B1, betweenId2: B2 }: BetweenRule
): Replacement | null {
  if (AS !== BS) return null;
  // if (AS === BS && A1 === B1) {
  if (A1 === B1) {
    return {
      search: B2,
      replaceWith: A2,
    };
  }
  // if (AS === BS && A1 === B2) {
  if (A1 === B2) {
    return {
      search: B1,
      replaceWith: A2,
    };
  }
  // if (AS === BS && A2 === B2) {
  if (A2 === B2) {
    return {
      search: B1,
      replaceWith: A1,
    };
  }
  // if (AS === BS && A2 === B1) {
  if (A2 === B1) {
    return {
      search: B2,
      replaceWith: A1,
    };
  }
  return null;
}

deepEqual(consolidateSwappedBetweens(
  { operation: 'between', subjectId: 'D', betweenId1: 'B', betweenId2: 'C' },
  { operation: 'between', subjectId: 'A', betweenId1: 'B', betweenId2: 'D' }
), null);
deepEqual(consolidateSwappedBetweens(
  { operation: 'between', subjectId: 'A', betweenId1: 'B', betweenId2: 'C' },
  { operation: 'between', subjectId: 'A', betweenId1: 'B', betweenId2: 'D' }
), {
  search: 'D',
  replaceWith: 'C'
});
deepEqual(consolidateSwappedBetweens(
  { operation: 'between', subjectId: 'A', betweenId1: 'B', betweenId2: 'C' },
  { operation: 'between', subjectId: 'A', betweenId1: 'D', betweenId2: 'B' }
), {
  search: 'D',
  replaceWith: 'C'
});
deepEqual(consolidateSwappedBetweens(
  { operation: 'between', subjectId: 'A', betweenId1: 'B', betweenId2: 'D' },
  { operation: 'between', subjectId: 'A', betweenId1: 'B', betweenId2: 'C' }
), {
  search: 'C',
  replaceWith: 'D'
});
deepEqual(consolidateSwappedBetweens(
  { operation: 'between', subjectId: 'A', betweenId1: 'B', betweenId2: 'C' },
  { operation: 'between', subjectId: 'A', betweenId1: 'C', betweenId2: 'D' }
), {
  search: 'D',
  replaceWith: 'B'
});

/**
 * TODO:
 * @param instructions Problem input
 * @returns X coordinates
 */
function processAllInstructions(instructions: string[]) {
  const allRules = collectRulesExhaustively(instructions);
  const atRules = allRules.filter(({ operation }) => operation === 'at') as AtRule[];
  const knownCoordinates = populateInitialCoordinates(atRules);
  let unsolvedRules = allRules.filter(({ operation }) => operation !== 'at') as FromOrBetweenRule[];

  let replacements: Replacement[] = [];
  let andXMore = 10;
  do {
    if (replacements.length > 0) {
      unsolvedRules = dedupeIds(replacements, unsolvedRules);
      replacements = [];
    }

    unsolvedRules.forEach(rule => {
      if (rule.operation === 'from') {
        processFromRule(rule, replacements, knownCoordinates);
      } else {
        processBetweenRule(rule, replacements, knownCoordinates);
      }
    });

    unsolvedRules
      .filter(rule => rule.operation === 'from')
      .forEach((rule, _, filtered) => {
        filtered.forEach(shadowedRule => {
          if (rule === shadowedRule) return;
          if (rule.x === shadowedRule.x && rule.y === shadowedRule.y) {
            if (rule.subjectId === shadowedRule.subjectId && rule.fromId === shadowedRule.fromId) return;
            if (rule.subjectId === shadowedRule.subjectId) {
              replacements.push({
                search: shadowedRule.fromId,
                replaceWith: rule.fromId,
              });
            }
            if (rule.fromId === shadowedRule.fromId) {
              replacements.push({
                search: shadowedRule.subjectId,
                replaceWith: rule.subjectId,
              });
            }
          }
        });
      });
    
    unsolvedRules
      .filter(rule => rule.operation === 'between')
      .forEach((rule, _, betweens) => {
        betweens.forEach(shadowedRule => {
          if (rule === shadowedRule) return;
          if (rule.subjectId !== shadowedRule.subjectId) return;
          if (
            rule.subjectId === shadowedRule.subjectId &&
            rule.betweenId1 === shadowedRule.betweenId1 &&
            rule.betweenId2 === shadowedRule.betweenId2
          ) return;
          const betweenCheck = consolidateSwappedBetweens(rule, shadowedRule);
          if (betweenCheck) {
            replacements.push(betweenCheck);
          }
        });
      });

    // countUnsolvedRules(unsolvedRules, knownCoordinates);
    // countUnsolveableRules(unsolvedRules, knownCoordinates);
    // countSolveableIn1(unsolvedRules, knownCoordinates);
    if (replacements.length === 0) {
      andXMore--;
      // console.log('decrement:', andXMore);
    }
  } while(replacements.length > 0 || andXMore > 0);

  return {
    knownCoordinates,
    unsolvedRules,
  };
}

/**
 * TODO:
 * @param coordinate
 * @returns
 */
function stringifyCoordinate(coordinate: Coordinate) {
  return `${coordinate.x.toString()},${coordinate.y.toString()}`;
}

/**
 * TODO:
 * @param id
 * @param rules 
 * @param knownLocations 
 * @param visitedRules 
 * @returns 
 */
function findFinally(
  id: string,
  rules: FromOrBetweenRule[],
  knownLocations: KnownCoordinates,
  visitedRules: FromOrBetweenRule[],
  ruleStack: FromOrBetweenRule[],
) {
  const known = knownLocations.get(id);
  if (known) {
    return known;
  }
  const possibleNewEdges = rules.filter(rule => {
    if (ruleStack.includes(rule)) return false;
    if (visitedRules.includes(rule)) return false;
    if (rule.subjectId === id) return true;
    if (rule.operation === 'from') {
      return rule.fromId === id;
    }
    return rule.betweenId1 === id || rule.betweenId2 === id;
  });
  ruleStack.push(...possibleNewEdges);

  // BEGIN MAGIC
  const results: (Coordinate | null)[] = [];
  while (ruleStack.length > 0) {
    const rule = ruleStack.pop() as FromOrBetweenRule;
    if (!visitedRules.includes(rule)) {
      visitedRules.push(rule);
    }
    const missingSubject = rule.subjectId === id;
    const derivedSubject = findFinally(rule.subjectId, rules, knownLocations, visitedRules, ruleStack);
    if (rule.operation === 'from') {
      const missingFrom = rule.fromId === id;
      const derivedFrom = findFinally(rule.fromId, rules, knownLocations, visitedRules, ruleStack);
      if (missingSubject && derivedFrom) {
        results.push(addCoordinates({ x: rule.x, y: rule.y }, derivedFrom));
      }
      if (missingFrom && derivedSubject) {
        results.push(addCoordinates(derivedSubject, { x: -rule.x, y: -rule.y }));
      }
    }
    if (rule.operation === 'between') {
      const foundBetween1 = findFinally(rule.betweenId1, rules, knownLocations, visitedRules, ruleStack);
      const foundBetween2 = findFinally(rule.betweenId2, rules, knownLocations, visitedRules, ruleStack);
      if (!derivedSubject && !foundBetween1 && !foundBetween2) return;
      if (!derivedSubject && !foundBetween1) return;
      if (!derivedSubject && !foundBetween2) return;
      if (!foundBetween1 && !foundBetween2) return;
      if (missingSubject && foundBetween1 && foundBetween2) {
        results.push(findHalfwayPoint(foundBetween1, foundBetween2));
      }
      const missingBetween1 = rule.betweenId1 === id;
      const missingBetween2 = rule.betweenId2 === id;
      if (missingBetween1 && derivedSubject && foundBetween2) {
        const delta = addCoordinates(derivedSubject, { x: -foundBetween2.x, y: -foundBetween2.y });
        const derivedBetween1 = addCoordinates(derivedSubject, delta);
        results.push(derivedBetween1);
      }
      if (missingBetween2 && derivedSubject && foundBetween1) {
        const delta = addCoordinates(derivedSubject, { x: -foundBetween1.x, y: -foundBetween1.y });
        const derivedBetween2 = addCoordinates(derivedSubject, delta);
        results.push(derivedBetween2);
      }
    }
  }

  const candidate = results.find(Boolean);
  if (candidate) {
    console.log(id, '@', candidate);
    knownLocations.set(id, candidate);
  }
  return candidate ?? null;
}

async function main() {
  const input = await getProblemInput();
  const { unsolvedRules, knownCoordinates } = processAllInstructions(input.split('\n'));

  const shovel = findFinally('SHOVEL', unsolvedRules, knownCoordinates, [], []);
  console.log('part 1 -', shovel ? stringifyCoordinate(shovel) : '<NOTFOUND>');
  if (shovel) equal(stringifyCoordinate(shovel), '17147,16737');
  const bigX = findFinally('X', unsolvedRules, knownCoordinates, [], []);
  console.log('part 2 -', bigX ? stringifyCoordinate(bigX) : '<NOTFOUND>');
}

void main();
