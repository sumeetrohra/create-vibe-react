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
/** Path to schemas templates (Zod source-of-truth files for Firebase codegen) */
export const SCHEMAS_TEMPLATES_DIR = path.join(TEMPLATES_DIR, 'schemas');
/** Path to scripts templates (e.g., the Firebase generator) */
export const SCRIPTS_TEMPLATES_DIR = path.join(TEMPLATES_DIR, 'scripts');
/** Path to functions/ subproject templates (Firebase Cloud Functions) */
export const FUNCTIONS_TEMPLATES_DIR = path.join(TEMPLATES_DIR, 'functions');
//# sourceMappingURL=paths.js.map