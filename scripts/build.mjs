import { lstat, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { publicFiles, readPublicFile, root } from './site.mjs';

const destination = fileURLToPath(new URL('dist', root));
const headers = await readFile(new URL('deploy/_headers', root));
const files = await Promise.all(publicFiles.map(async (file) => [file, await readPublicFile(file)]));
files.push(['_headers', headers]);

await mkdir(destination, { recursive: true });
if (!(await lstat(destination)).isDirectory()) throw new Error('dist must be a real directory');
const permitted = new Set(files.map(([name]) => name));
for (const entry of await readdir(destination, { recursive: true, withFileTypes: true })) {
  const name = relative(destination, join(entry.parentPath, entry.name));
  if (name === 'assets' && entry.isDirectory()) continue;
  if (!entry.isFile() || !permitted.has(name)) {
    throw new Error(`Unexpected file in dist: ${name}. Move it out before rebuilding.`);
  }
}

for (const [name, contents] of files) {
  const target = join(destination, name);
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, contents);
}
console.log(`Built ${files.length} files in dist/.`);
