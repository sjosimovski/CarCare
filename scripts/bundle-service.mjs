/**
 * scripts/bundle-service.mjs
 * ----------------------------------------------------------------------------
 * Used ONLY inside the Docker build (stage 1 of each backend Dockerfile).
 *
 *     node scripts/bundle-service.mjs <service-folder>
 *
 * It turns a service's TypeScript source (plus express, zod, @carcare/shared,
 * …) into ONE plain JavaScript file: <service>/dist/server.mjs.
 *
 * Why: the final Docker image then needs only `node` + that one file + the
 * generated Prisma client. No TypeScript, no tsx, no node_modules folder,
 * which keeps the image small.
 *
 * The Prisma client is NOT bundled: it loads a native query-engine file from
 * its own folder, so we keep it as a separate folder and copy it next to the
 * bundle (dist/generated/prisma).
 */

import { build } from 'esbuild';
import { cpSync } from 'node:fs';
import path from 'node:path';

const serviceDir = path.resolve(process.argv[2] ?? '.');
const outDir = path.join(serviceDir, 'dist');

// Every `import ... from '../../generated/prisma/index.js'` (whatever the
// depth) is rewritten to the copy that sits next to the bundle.
const prismaClientExternal = {
  name: 'prisma-client-external',
  setup(b) {
    b.onResolve({ filter: /generated\/prisma\/index\.js$/ }, () => ({
      path: './generated/prisma/index.js',
      external: true,
    }));
  },
};

await build({
  entryPoints: [path.join(serviceDir, 'src/server.ts')],
  outfile: path.join(outDir, 'server.mjs'),
  bundle: true,
  platform: 'node',
  target: 'node20',
  format: 'esm',
  // Some bundled CommonJS libraries (express, …) call require(); an ES module
  // has no require(), so we create one at the top of the bundle.
  banner: {
    js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);",
  },
  plugins: [prismaClientExternal],
  logLevel: 'info',
});

cpSync(path.join(serviceDir, 'src/generated/prisma'), path.join(outDir, 'generated/prisma'), {
  recursive: true,
});

console.log(`bundled ${path.basename(serviceDir)} → dist/server.mjs`);
