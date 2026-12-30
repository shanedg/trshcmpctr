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

/**
 * Fill in rows x columns square grid of connected lights
 * @param lights Connected grid lights
 * @returns Light grid
 */
function walkAllConnectedLights(lights: ConnectedLights) {
  // Pick a corner to start on
  const startingCorner = Array
    .from(lights.values())
    // A corner can only ever have 2 orthogonal edges
    .find((l) => l.edges.length === 2);
  if (!startingCorner) {
    throw new Error('attn: unable to find a starting corner');
  }
  const squareSize = countDistanceToNextCorner(lights, startingCorner);

  // Pre-fill grid with a non-null light
  const grid: Light[][] = [];
  for (let y = 0; y < squareSize; y++) {
    const loadRow = [];
    for (let x = 0; x < squareSize; x++) {
      loadRow.push(startingCorner);
    }
    grid.push(loadRow);
  }

  const visited = new Set<number>();
  let currentLight: Light = startingCorner;
  let rowStart: Light = startingCorner;
  let row = 0;
  let column = 0;

  // Start walking
  do {
    do {
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- ???
      grid[row][column] = currentLight!;
      visited.add(currentLight.id);
      const nextLightId = currentLight.edges.find(candidateEdgeId => {
        if (visited.has(candidateEdgeId)) {
          return false;
        }
        const candidateLight = lights.get(candidateEdgeId);
        const candidateEdgeCount = candidateLight?.edges.length;
        // Check that the candidate light has a visited neighbor that isn't the current light
        const candidateVisitedNeighbors = candidateLight?.edges.filter(e => {
          if (row !== 0 && e === currentLight.id) {
            return false;
          }
          return visited.has(e);
        });
        if (row !== 0 && candidateVisitedNeighbors?.length !== 1) {
          return false;
        }
        if (row !== 0) {
          return candidateEdgeCount && candidateEdgeCount >= 2;
        }
        return candidateEdgeCount && candidateEdgeCount > 1 && candidateEdgeCount < 4;
      });
      column++;
      if (nextLightId) {
        // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- !!!
        currentLight = lights.get(nextLightId)!;
      }
    } while (column < squareSize);

    // Reset to start of row
    const nextStartId = rowStart.edges.find(e => {
      if (visited.has(e)) {
        return false;
      }
      return true;
    });
    column = 0;
    row++;
    if (nextStartId) {
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- !!!
      currentLight = lights.get(nextStartId)!;
      rowStart = currentLight;
    }
  } while (row < squareSize);
  return grid;
}

interface GridCoordinate {
  row: number;
  column: number;
}

interface GridDistance {
  rows: number;
  columns: number;
}

/**
 * 
 * @param coord Coordinate to flip
 * @param coord.row
 * @param coord.column
 * @param size Square grid size
 * @param gridFlips Number of grid inversions (basically 3 possible combinations)
 * @returns New flipped coordinates
 */
function flipSquareCoordinate({ row, column, }: GridCoordinate, size: number, gridFlips: number): GridCoordinate {
  switch(gridFlips % 4) {
  case 1:
    return { row, column: size - column };
  case 2:
    return { row: size - row, column: size - column };
  case 3:
    return { row: size - row, column };
  default:
    return { row, column };
  }
}

/**
 * Find the grid coordinates for the given light id
 * @param id Id to search for
 * @param grid Light grid
 * @returns Coordinates for the light with id
 */
function findIdInGrid(id: number, grid: Light[][]) {
  let coords: GridCoordinate = { row: -1, column: -1 };
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[0].length; c++) {
      if (grid[r][c].id === id) {
        coords = { row: r, column: c };
      }
    }
  }
  return coords;
}

/**
 * Calculate relative grid distance between two coordinates
 * @param coord1 Starting coordinate
 * @param coord2 Ending coordinate
 * @returns Grid distance between the coordinates
 */
function getCoordinateDistance(coord1: GridCoordinate, coord2: GridCoordinate): GridDistance {
  return {
    rows: coord1.row - coord2.row,
    columns: coord1.column - coord2.column,
  };
}

/**
 * Solve Day 6 - Part 2
 * With thanks to: https://www.youtube.com/watch?v=s4xSHrHtA6s
 * @param instructions From input data
 * @returns Coordinates of light with id=2026
 */
function part2(instructions: string[]) {
  const connectedLights = populateConnectedLights(instructions);
  const squareSize = Math.sqrt(connectedLights.size);
  const grid = walkAllConnectedLights(connectedLights);

  const knownId1 = { row: 47, column: 30, };
  const knownId2 = { row: 29, column: 59, };
  const knownId3 = { row: 56, column: 35, };

  const id1RelativeToId2 = getCoordinateDistance(knownId1, knownId2);
  const id1RelativeToId3 = getCoordinateDistance(knownId1, knownId3);
  const id2RelativeToId3 = getCoordinateDistance(knownId2, knownId3);

  const [actualId1, actualId2, actualId3] = [1, 2, 3].map(id => findIdInGrid(id, grid));

  let rotations = 0;
  let rotated1 = flipSquareCoordinate(actualId1, squareSize, rotations);
  for (; rotations < 4; rotations++) {
    rotated1 = flipSquareCoordinate(actualId1, squareSize, rotations);
    const rotated2 = flipSquareCoordinate(actualId2, squareSize, rotations);
    const rotated3 = flipSquareCoordinate(actualId3, squareSize, rotations);

    const actualId1RelativeId2 = getCoordinateDistance(rotated1, rotated2);
    const actualID2RelativeId3 = getCoordinateDistance(rotated2, rotated3);
    const actualId1RelativeToId3 = getCoordinateDistance(rotated1, rotated3);
    
    if (
      actualId1RelativeId2.rows !== id1RelativeToId2.rows ||
      actualId1RelativeId2.columns !== id1RelativeToId2.columns ||
      actualId1RelativeToId3.rows !== id1RelativeToId3.rows ||
      actualId1RelativeToId3.columns !== id1RelativeToId3.columns ||
      actualID2RelativeId3.rows !== id2RelativeToId3.rows ||
      actualID2RelativeId3.columns !== id2RelativeToId3.columns
    ) {
      continue;
    } else {
      break;
    }
  }

  const knownTranslationForId1 = getCoordinateDistance(knownId1, rotated1);
  
  const actualId2026 = findIdInGrid(2026, grid);
  const rotatedId2026 = flipSquareCoordinate(actualId2026, squareSize, rotations);
  const translatedId2026 = {
    row: rotatedId2026.row + knownTranslationForId1.rows,
    column: rotatedId2026.column + knownTranslationForId1.columns,
  };
  return `${translatedId2026.row.toString()},${translatedId2026.column.toString()}`;
}

async function main() {
  const input = await getProblemInput();
  const instructions = input.split('\n');
  const center = part1(instructions);
  console.log('part 1 -', center);
  equal(center, 700);

  const lightId2026Coordinates = part2(instructions);
  console.log('part 2 -', lightId2026Coordinates);
  equal(lightId2026Coordinates, '34,50');
}

void main();
