import { copyFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * GitHub Pages cannot rewrite the routes of a single-page app: for a URL it has no file for, it
 * serves `404.html`. Making that file a copy of `index.html` boots the app on the requested URL,
 * and the router takes it from there.
 */
export function add404(directory = 'dist'): void {
  const index = join(directory, 'index.html');
  if (!existsSync(index)) {
    throw new Error(
      `${index} does not exist: run the build (npm run build) before adding 404.html`,
    );
  }
  copyFileSync(index, join(directory, '404.html'));
}

// Run as a script: `node scripts/add404.ts [directory]`.
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  add404(process.argv[2]);
}
