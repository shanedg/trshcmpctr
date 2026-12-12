import { equal } from 'node:assert';
import { getProblemInput } from '../get-problem-input.ts';

/**
 * Simple connected light node
 */
interface Light {
  /**
   * Light id
   */
  id: number;
  /**
   * Ids of connected lights
   */
  edges: number[];
}

/**
 * Create a connected light node
 * @param id
 * @param edges
 * @returns Connected light node
 */
function makeLight(id: number, edges: number[]): Light {
  return { id, edges };
}

/**
 * Parse instruction data
 * @param instruction "<id>-<comma-separated-connected-ids>"
 * @returns Connected light node 
 */
function parseInstruction(instruction: string) {
  const [id, connections] = instruction.split('-');
  return makeLight(parseInt(id), connections.split(',').map(Number));
}

/**
 * Build a map of connected lights
 * @param instructions
 * @returns Connected light map
 */
function populateConnectedLights(instructions: string[]) {
  const lights = new Map<number, Light>();
  for (const instruction of instructions) {
    const { id, edges } = parseInstruction(instruction);
    lights.set(id, makeLight(id, edges));
    // Add an entry for any lights referenced as connections
    edges.forEach(e => {
      if (lights.has(e)) { return; }
      lights.set(e, makeLight(e, [id]));
    });
  }
  // Follow-up pass to comple all connections
  // TODO: Can this happen above in a single pass?
  lights.forEach(({ edges, id }) => {
    edges.forEach(edge => {
      const match = lights.get(edge);
      if (match && !match.edges.includes(id)) {
        match.edges.push(id);
      }
    });
  });
  return lights;
}

type ConnectedLights = Map<number, Light>;

/**
 * Walk connected lights from one corner to another to measure the grid size
 * @param lights Connected light map
 * @param startCorner Any arbitrary corner light
 * @returns Square grid size
 */
function countDistanceToNextCorner(lights: ConnectedLights, startCorner: Light) {
  const visited = new Set([startCorner.id]);
  // Start corner counts as 1
  let currentLight = startCorner;
  let distance = 1;
  do {
    const cornerCandidate = currentLight.edges.find(e => {
      if (visited.has(e)) {
        return false;
      }
      return lights.get(e)?.edges.length === 2;
    });
    if (cornerCandidate) {
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- id guarantees map entry
      currentLight = lights.get(cornerCandidate)!;
    }
    const borderCandidate = currentLight.edges.find(e => {
      if (visited.has(e)) {
        return false;
      }
      return lights.get(e)?.edges.length === 3;
    });
    if (!cornerCandidate && borderCandidate) {
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- id guarantees map entry
      currentLight = lights.get(borderCandidate)!;
    }
    if (!cornerCandidate && !borderCandidate) {
      throw new Error('attn: unable to find connected corner or border');
    }
    visited.add(currentLight.id);
    distance++;
  } while (currentLight.edges.length !== 2);
  return distance;
}

/**
 * Walk connected lights diagonally from one corner to find the grid center
 * @param lights Map of connected lights
 * @param size Square grid size
 * @param startCorner Any arbitrary corner
 * @returns Center light id
 */
function findCenter(lights: ConnectedLights, size: number, startCorner: Light) {
  const lightsVisited = new Set([startCorner.id]);
  const middle = Math.ceil(size / 2);

  let distance = 1;
  let currentLight = startCorner;
  let lastVisitedEdges: number[] = [];

  do {
    // Corner lights are only connected to two border lights.
    // So the diagonal light has two edges in common with both corner neighbors.
    // Then, diagonal from interior lights:
    // - must not be visited yet; and
    // - must be connected to two un-visited neighbors.
    // There should only be two un-visited candidates in either case.
    const unVisitedNeighbors = currentLight.edges
      .filter(edge => {
        return !lastVisitedEdges.includes(edge);
      })
      // Safe to cast because presence of id guarantees map entry
      .map(id => lights.get(id)) as Light[];
    if (unVisitedNeighbors.length !== 2 || !unVisitedNeighbors.every(Boolean)) {
      throw new Error('attn: unexpected number of un-visited neighbors');
    }
    const [neighbor1, neighbor2] = unVisitedNeighbors;
    for (const id of neighbor1.edges) {
      if (lightsVisited.has(id)) {
        continue;
      }
      if (neighbor2.edges.includes(id)) {
        // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- id guarantees map entry
        currentLight = lights.get(id)!;
        lastVisitedEdges = unVisitedNeighbors.map(({ id }) => id);
        break;
      }
    }

    lightsVisited.add(currentLight.id);
    distance++;
  } while (distance < middle);
  return currentLight.id;
}

/**
 * Solve Day 6 - Part 1
 * @param instructions From input data
 * @returns Center light id
 */
function part1(instructions: string[]) {
  const connectedLights = populateConnectedLights(instructions);

  const arbitraryStartingCorner = Array
    .from(connectedLights.values())
    // A corner can only ever have 2 orthogonal edges
    .find((l) => l.edges.length === 2);
  if (!arbitraryStartingCorner) {
    throw new Error('attn: unable to find a starting corner');
  }

  const squareSize = countDistanceToNextCorner(connectedLights, arbitraryStartingCorner);
  if (squareSize % 2 === 0) {
    throw new Error('attn: square must be odd size to have a center');
  }

  const center = findCenter(connectedLights, squareSize, arbitraryStartingCorner);
  return center;
}

async function main() {
  const input = await getProblemInput();
  const instructions = input.split('\n');
  const center = part1(instructions);
  console.log('part 1 -', center);
  equal(center, 700);
}

void main();
