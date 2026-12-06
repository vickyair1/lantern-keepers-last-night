// Hand-in program for The Lantern Keeper's Last Night (Node 22, standard
// library only). The game itself is the static site under game/; this
// program copies game/ and screenshots/ from beside itself into the output
// directory and writes dossier.json there with the vendored make.fun
// library, exactly as the grader's gate rebuilds it. Running it twice
// writes the same bytes: copies of the same files and a dossier built
// from them alone, with no clock, no randomness and no network.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTreeIntoOutput(name: string): void {
  const source = join(repoRoot, name);
  if (!existsSync(source)) return;
  cpSync(source, join(outputDir, name), { recursive: true });
}

function countTreeEntries(dir: string): { entries: number; bytes: number } {
  let entries = 0;
  let bytes = 0;
  const walk = (current: string): void => {
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      entries += 1;
      const path = join(current, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (entry.isFile()) bytes += statSync(path).size;
    }
  };
  walk(dir);
  return { entries, bytes };
}

function refusalLines(err: Error): string[] {
  const lines: string[] = [`main.ts: no dossier.json written: ${err.message}`];
  const gameOut = join(outputDir, 'game');
  if (existsSync(gameOut)) {
    const { entries, bytes } = countTreeEntries(gameOut);
    lines.push(`  game/ in the output holds ${entries} files and directories, ${bytes} bytes (caps: 993 entries, 50331648 bytes)`);
  }
  const shotsOut = join(outputDir, 'screenshots');
  if (existsSync(shotsOut)) {
    for (const name of readdirSync(shotsOut).sort()) {
      lines.push(`  screenshots/${name}: ${statSync(join(shotsOut, name)).size} bytes (cap: 262144)`);
    }
  }
  return lines;
}

mkdirSync(outputDir, { recursive: true });
copyTreeIntoOutput('game');
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
copyTreeIntoOutput('screenshots');

try {
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(refusalLines(err).join('\n'));
  process.exitCode = 1;
}
