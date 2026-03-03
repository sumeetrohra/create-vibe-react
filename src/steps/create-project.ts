import { exec } from '../utils/exec.js';
import path from 'path';
import fs from 'fs-extra';

export async function createProject(projectName: string): Promise<string> {
  const targetDir = path.resolve(process.cwd(), projectName);

  if (await fs.pathExists(targetDir)) {
    throw new Error(`Directory "${projectName}" already exists.`);
  }

  await exec('yarn', ['create', 'vite', projectName, '--template', 'react-ts']);

  return targetDir;
}
