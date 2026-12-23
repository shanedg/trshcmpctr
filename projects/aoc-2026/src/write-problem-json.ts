import { writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

/**
 * TODO:
 * @param data
 * @param outputFileName
 */
export async function writeProblemJson(data: unknown, outputFileName: string) {
  const problemDirectory = dirname(process.argv[1]);
  const outputFilepath = join(problemDirectory, outputFileName);
  try {
    await writeFile(outputFilepath, JSON.stringify(data), { encoding: 'utf-8' });
  } catch(cause) {
    throw new Error(`attn: couldn't write '${outputFilepath}'`, { cause });
  }
}