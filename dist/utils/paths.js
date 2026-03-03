import path from 'path';
import { fileURLToPath } from 'url';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
/** Root of the react-cli package (works in both dev and dist) */
export const PACKAGE_ROOT = path.resolve(__dirname, '../..');
/** Path to templates directory */
export const TEMPLATES_DIR = path.join(PACKAGE_ROOT, 'templates');
/** Path to AI rules templates */
export const AI_RULES_DIR = path.join(TEMPLATES_DIR, 'ai-rules');
/** Path to config templates */
export const CONFIG_TEMPLATES_DIR = path.join(TEMPLATES_DIR, 'configs');
/** Path to source file templates */
export const SRC_TEMPLATES_DIR = path.join(TEMPLATES_DIR, 'src');
//# sourceMappingURL=paths.js.map