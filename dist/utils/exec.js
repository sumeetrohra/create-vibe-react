import { execa } from 'execa';
import { logger } from './logger.js';
export async function exec(command, args, options) {
    try {
        const result = await execa(command, args, {
            stdio: 'pipe',
            ...options,
        });
        return result.stdout;
    }
    catch (error) {
        const err = error;
        logger.error(`Command failed: ${command} ${args.join(' ')}`);
        if (err.stderr) {
            logger.error(err.stderr);
        }
        throw error;
    }
}
export async function execWithOutput(command, args, options) {
    try {
        await execa(command, args, {
            stdio: 'inherit',
            ...options,
        });
    }
    catch (error) {
        const err = error;
        logger.error(`Command failed: ${command} ${args.join(' ')}`);
        throw err;
    }
}
//# sourceMappingURL=exec.js.map