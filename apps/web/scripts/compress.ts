import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { brotliCompressSync, constants, gzipSync } from 'node:zlib';

const dist = 'dist';
const compressible = /\.(?:css|html|js|json|svg|txt)$/;

for (const file of await readdir(dist, { recursive: true })) {
  if (!compressible.test(file)) continue;
  const path = join(dist, file);
  const content = await readFile(path);
  await writeFile(`${path}.br`, brotliCompressSync(content));
  await writeFile(`${path}.gz`, gzipSync(content, { level: constants.Z_BEST_COMPRESSION }));
}
