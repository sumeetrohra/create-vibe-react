import { exec } from '../utils/exec.js';
const BASE_COMPONENTS = [
    'accordion',
    'alert',
    'alert-dialog',
    'avatar',
    'badge',
    'breadcrumb',
    'button',
    'calendar',
    'card',
    'checkbox',
    'collapsible',
    'command',
    'dialog',
    'drawer',
    'dropdown-menu',
    'form',
    'input',
    'label',
    'menubar',
    'navigation-menu',
    'pagination',
    'popover',
    'progress',
    'radio-group',
    'scroll-area',
    'select',
    'separator',
    'sheet',
    'sidebar',
    'skeleton',
    'slider',
    'sonner',
    'switch',
    'table',
    'tabs',
    'textarea',
    'tooltip',
];
export async function setupShadcn(projectDir) {
    await exec('npx', ['shadcn@latest', 'init', '--defaults', '--force'], {
        cwd: projectDir,
    });
    await exec('npx', ['shadcn@latest', 'add', ...BASE_COMPONENTS], { cwd: projectDir });
}
//# sourceMappingURL=setup-shadcn.js.map