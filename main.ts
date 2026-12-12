// The Drowned Lantern — make.fun entrypoint (Node standard library only).
// Copies game/ and screenshots/ beside this file into the output directory
// (/output in the grader, MAKEFUN_OUTPUT_DIR elsewhere) and writes
// dossier.json with the vendored make.fun library, exactly as the kit asks.
// The game itself is plain static files: game/index.html plus ES modules
// under game/src/ (cards, enemies, map, combat, encounters, art, audio,
// render, main) and one stylesheet — no build step, no network requests,
// every sprite an inline SVG and every sound synthesized with WebAudio.
import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));

// A short, deterministic hand-in summary: what was copied, by the numbers.
// (Sorted listings only — two runs over the same repo print the same bytes.)
function countTree(dir: string): { files: number; bytes: number } {
  let files = 0;
  let bytes = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      const sub = countTree(path);
      files += sub.files;
      bytes += sub.bytes;
    } else if (entry.isFile()) {
      files += 1;
      bytes += statSync(path).size;
    }
  }
  return { files, bytes };
}

const gameStats = countTree(join(out, 'game'));
const shotNames = readdirSync(join(out, 'screenshots')).sort();
console.log('The Drowned Lantern — entry handed in');
console.log(`game/: ${gameStats.files} files, ${gameStats.bytes} bytes`);
console.log(`screenshots/: ${shotNames.join(', ')}`);
console.log(`dossier.json: ${statSync(join(out, 'dossier.json')).size} bytes`);
