import { equal } from 'node:assert';
import { getProblemInput } from '../get-problem-input.ts';

const input = await getProblemInput();
// const input = `7-8
// 6-9,8
// 1-4,6
// 5-7,6,2
// 9-2,4
// 3-1
// 8-3`;

// 4--9--2
// |  |  |
// 1--6--5
// |  |  |
// 3--8--7

function readInstruction(instruction: string) {
  const [id, connections] = instruction.split('-');
  return {
    id: parseInt(id),
    edges: connections.split(',').map(Number),
  };
}

class Light {
  public id;
  public edges;

  constructor(id: number, edges: number[]) {
    this.id = id;
    this.edges = edges;
  }

  addEdge(to: number) {
    if (this.edges.includes(to)) { return; }
    this.edges.push(to);
  }
}

type LightMap = Map<number, Light>;

function populateLights(instructions: string[]) {
  const lights = new Map<number, Light>();
  for (const instruction of instructions) {
    const { id, edges } = readInstruction(instruction);
    lights.set(id, new Light(id, edges));
    edges.forEach(e => {
      if (lights.has(e)) { return; }
      lights.set(e, new Light(e, [id]));
    });
  }

  lights.forEach(light => {
    light.edges.forEach(edge => {
      const match = lights.get(edge);
      if (match) {
        match.addEdge(light.id);
      }
    });
  });
  return lights;
}

function followBorderToAnotherCorner(lights: LightMap, startCorner: Light) {
  // Start corner counts as 1
  let distance = 1;
  let currentLight = startCorner;
  const lightsVisited = new Set([startCorner.id]);
  do {
    const cornerCandidateId = currentLight.edges.find(e => {
      if (lightsVisited.has(e)) {
        return false;
      }
      return lights.get(e)?.edges.length === 2;
    });
    if (cornerCandidateId) {
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- id guarantees map entry
      currentLight = lights.get(cornerCandidateId)!;
    }
    const borderCandidateId = currentLight.edges.find(e => {
      if (lightsVisited.has(e)) {
        return false;
      }
      return lights.get(e)?.edges.length === 3;
    });
    if (!cornerCandidateId && borderCandidateId) {
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- id guarantees map entry
      currentLight = lights.get(borderCandidateId)!;
    }
    if (!cornerCandidateId && !borderCandidateId) {
      throw new Error('attn: unable to find connected corner or border');
    }
    lightsVisited.add(currentLight.id);
    distance++;
  } while (currentLight.edges.length !== 2);
  return distance;
}

function findCenter(lights: LightMap, size: number, startCorner: Light) {
  const middle = Math.ceil(size / 2);
  let distance = 1;
  let currentLight = startCorner;
  let previousAdjacentEdgeIds: number[] = [];
  const lightsVisited = new Set([startCorner.id]);
  do {
    if (currentLight.id === startCorner.id) {
      // for corner: diagonal is:
      // connected to both corner borders
      // AKA shares edges with both borders
      const cornerBorderIds = currentLight.edges.filter(edge => {
        return lights.get(edge)?.edges.length === 3;
      });
      if (cornerBorderIds.length !== 2) {
        throw new Error('attn: unexpected number of border edges');
      }
      const [b1Id, b2Id] = cornerBorderIds;
      const b1Light = lights.get(b1Id);
      const b2Light = lights.get(b2Id);
      if (!b1Light || !b2Light) {
        throw new Error('attn: missing border lights');
      }
      for (const id of b1Light.edges) {
        if (lightsVisited.has(id)) {
          continue;
        }
        if (b2Light.edges.includes(id)) {
          // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- id guarantees map entry
          currentLight = lights.get(id)!;
          previousAdjacentEdgeIds = [...cornerBorderIds];
          break;
        }
      }
    } else {
      // for interior: diagonal is:
      // not visited yet and conneted to two interiors
      const nextAdjacentEdgeIds = currentLight.edges.filter(edge => {
        return !previousAdjacentEdgeIds.includes(edge);
      });
      if (nextAdjacentEdgeIds.length !== 2) {
        throw new Error('attn: unexpected number of adjacent edges');
      }
      const [e1Id, e2Id] = nextAdjacentEdgeIds;
      const e1Light = lights.get(e1Id);
      const e2Light = lights.get(e2Id);
      if (!e1Light || !e2Light) {
        throw new Error('attn: missing adjacent lights');
      }
      for (const id of e1Light.edges) {
        if (lightsVisited.has(id)) {
          continue;
        }
        if (e2Light.edges.includes(id)) {
          // eslint-disable-next-line @typescript-eslint/no-non-null-assertion -- id guarantees map entry
          currentLight = lights.get(id)!;
          previousAdjacentEdgeIds = [...nextAdjacentEdgeIds];
          break;
        }
      }
    }
    lightsVisited.add(currentLight.id);
    distance++;
  } while (distance < middle);
  return currentLight.id;
}

function part1() {
  const instructions = input.split('\n');
  const lights = populateLights(instructions);

  const arbitraryStartingCorner = Array
    .from(lights.values())
    // A corner can only ever have 2 orthogonal edges
    .find((l) => l.edges.length === 2);
  if (!arbitraryStartingCorner) {
    throw new Error('attn: unable to find a starting corner');
  }

  const squareSize = followBorderToAnotherCorner(lights, arbitraryStartingCorner);
  if (squareSize % 2 === 0) {
    throw new Error('attn: square must be odd size to have a center');
  }

  const center = findCenter(lights, squareSize, arbitraryStartingCorner);
  return center;
}

function main() {
  const center = part1();
  console.log('part 1 -', center);
  equal(center, 700);
}

main();
