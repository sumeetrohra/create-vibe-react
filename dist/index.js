import { Command } from 'commander';
import { initCommand } from './commands/init.js';
const program = new Command();
program
    .name('create-vibe-react')
    .description('React project scaffolding CLI with production-grade conventions')
    .version('1.0.0');
program
    .command('init')
    .description('Create a new React + Vite + TypeScript project')
    .action(async () => {
    try {
        await initCommand();
    }
    catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
});
program.parse();
//# sourceMappingURL=index.js.map