import { readFile } from 'node:fs/promises';
import { basename, dirname, join } from 'node:path';

/**
 * Get problem input data.
 * Should be in the same directory as the problem itself.
 * @param inputFileName Sets the name of the input file (less extension)
 * If omitted, assumes a text file with naming convention:
 * <problem-filename-slug>-input.txt
 * @returns Input data
 */
export async function getProblemInput(inputFileName = `${basename(process.argv[1], '.ts')}-input.txt`) {
  const problemDirectory = dirname(process.argv[1]);
  const inputFilepath = join(problemDirectory, inputFileName);
  try {
    const rawInput = await readFile(inputFilepath, { encoding: 'utf-8' });
    return rawInput ? rawInput.trim() : rawInput;
  } catch(cause) {
    throw new Error(`attn: missing problem input '${inputFileName}'`, { cause });
  }
}
