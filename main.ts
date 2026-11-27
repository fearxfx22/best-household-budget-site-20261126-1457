// Household budget site entry (Node 22, standard library only).
//
// The site lives in app/ next to this file: plain static files, no build
// step, no network requests. This program hands it in: it copies app/ and
// screenshots/ into the output directory and writes dossier.json there with
// buildDossier from the vendored make.fun library. vendor/makefun-frontend.ts
// must stay exactly as the kit shipped it, so the dossier the scorer rebuilds
// matches this one byte for byte.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.argv[2] ?? process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outDir, { recursive: true });
if (!existsSync(join(repoRoot, 'app'))) {
  throw new Error('app/ directory is missing next to main.ts');
}
cpSync(join(repoRoot, 'app'), join(outDir, 'app'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  mkdirSync(join(outDir, 'screenshots'), { recursive: true });
  cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

// Caps mirror the gate's limits: at most 4 screenshots of 256 KiB each,
// at most 993 files / 16 MiB under app/, dossier text capped at 160 KiB.
writeFileSync(
  join(outDir, 'dossier.json'),
  buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
