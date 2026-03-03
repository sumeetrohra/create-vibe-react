import path from 'path';
import fs from 'fs-extra';
export async function setupTailwind(projectDir) {
    const indexCss = path.join(projectDir, 'src/index.css');
    await fs.writeFile(indexCss, '@import "tailwindcss";\n');
}
//# sourceMappingURL=setup-tailwind.js.map