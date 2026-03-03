import { execa, type Options } from 'execa';
import { logger } from './logger.js';

export async function exec(
  command: string,
  args: string[],
  options?: Options,
): Promise<string> {
  try {
    const result = await execa(command, args, {
      stdio: 'pipe',
      ...options,
    });
    return result.stdout as string;
  } catch (error) {
    const err = error as Error & { stderr?: string };
    logger.error(`Command failed: ${command} ${args.join(' ')}`);
    if (err.stderr) {
      logger.error(err.stderr);
    }
    throw error;
  }
}

export async function execWithOutput(
  command: string,
  args: string[],
  options?: Options,
): Promise<void> {
  try {
    await execa(command, args, {
      stdio: 'inherit',
      ...options,
    });
  } catch (error) {
    const err = error as Error;
    logger.error(`Command failed: ${command} ${args.join(' ')}`);
    throw err;
  }
}
