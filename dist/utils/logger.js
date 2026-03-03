import chalk from 'chalk';
export const logger = {
    info: (msg) => console.log(chalk.blue('ℹ'), msg),
    success: (msg) => console.log(chalk.green('✔'), msg),
    warn: (msg) => console.log(chalk.yellow('⚠'), msg),
    error: (msg) => console.log(chalk.red('✖'), msg),
    step: (step, total, msg) => console.log(chalk.cyan(`[${step}/${total}]`), msg),
    title: (msg) => console.log('\n' + chalk.bold.underline(msg) + '\n'),
};
//# sourceMappingURL=logger.js.map