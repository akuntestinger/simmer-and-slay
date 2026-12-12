// main.ts — SIMMER & SLAY packaging entry point.
// Copies the static game and its screenshots into the output directory,
// then writes dossier.json describing the bundle via the vendored kit.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  for (const dir of ['game', 'screenshots']) {
    const src = join(here, dir);
    if (!existsSync(src)) {
      throw new Error(`missing required directory: ${dir}/`);
    }
    mkdirSync(join(out, dir), { recursive: true });
    cpSync(src, join(out, dir), { recursive: true });
  }
  const dossier = buildDossier(out, caps);
  if (dossier instanceof Uint8Array) {
    writeFileSync(join(out, 'dossier.json'), dossier);
  } else {
    const text = typeof dossier === 'string' ? dossier : JSON.stringify(dossier, null, 2);
    writeFileSync(join(out, 'dossier.json'), text.endsWith('\n') ? text : text + '\n');
  }
  console.log(`SIMMER & SLAY bundled into ${out}`);
} catch (err) {
  console.error(`Failed to bundle SIMMER & SLAY: ${err instanceof Error ? err.message : String(err)}`);
  process.exitCode = 1;
}
