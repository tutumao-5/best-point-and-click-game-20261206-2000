// The Last Lighthouse — hand-in program (Node 22, standard library only).
//
// What it does, in three steps:
//   1. copies this repository's game/ and screenshots/ into the output dir,
//   2. asks the vendored make.fun library to build dossier.json from them,
//   3. refuses loudly (exit 1) instead of writing a bad dossier.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// The program is run twice by the grader and both runs must write the same
// bytes, so it never writes timestamps, random values or absolute paths.

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const REPO = fileURLToPath(new URL('.', import.meta.url));
const OUT = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

// The scorer's own caps (from the kit's reference/gate.json): text_max_bytes
// shapes the dossier's bytes; the rest refuse an entry the scorer would
// refuse anyway — too many screenshots, one too big, game/ too large, or a
// path under game/ too long. game/ shares /output's own 1,000-entry cap
// with screenshots/ and dossier.json, so we keep well inside it.
const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function isDir(path: string): boolean {
  try {
    return lstatSync(path).isDirectory();
  } catch {
    return false;
  }
}

function isFile(path: string): boolean {
  try {
    return lstatSync(path).isFile();
  } catch {
    return false;
  }
}

/** Walk a tree and return every entry below it as a path relative to it. */
function walkTree(root: string): string[] {
  const found: string[] = [];
  const stack = [''];
  while (stack.length > 0) {
    const rel = stack.pop()!;
    const dir = rel === '' ? root : join(root, rel);
    let entries: ReturnType<typeof readdirSync>;
    try {
      entries = readdirSync(dir, { withFileTypes: true });
    } catch {
      throw new Error(`cannot read ${rel === '' ? root : dir}`);
    }
    for (const entry of entries) {
      const path = rel === '' ? entry.name : `${rel}/${entry.name}`;
      if (entry.isDirectory()) stack.push(path);
      else if (entry.isFile()) found.push(path);
      else throw new Error(`${path} is not a plain file (no symlinks or special files)`);
    }
  }
  return found.sort();
}

/**
 * Our own pre-flight check, so a local run names every problem at once
 * instead of stopping at buildDossier's first refusal. Returns one line per
 * problem, or [] when the tree looks hand-in ready.
 */
function preflight(outDir: string): string[] {
  const problems: string[] = [];
  const gameDir = join(outDir, 'game');
  const shotsDir = join(outDir, 'screenshots');

  if (!isDir(gameDir)) {
    problems.push('game/ is missing — the entry is the static files under game/');
    return problems;
  }
  const gameFiles = walkTree(gameDir);
  if (gameFiles.length > CAPS.game_max_files!) {
    problems.push(`game/ holds ${gameFiles.length} files (max ${CAPS.game_max_files})`);
  }
  let gameBytes = 0;
  for (const file of gameFiles) {
    if (Buffer.byteLength(file, 'utf8') > CAPS.game_path_max_bytes!) {
      problems.push(`game/${file}: path is over ${CAPS.game_path_max_bytes} bytes`);
    }
    gameBytes += lstatSync(join(gameDir, file)).size;
  }
  if (gameBytes > CAPS.game_max_bytes!) {
    problems.push(`game/ is ${gameBytes} bytes in all (max ${CAPS.game_max_bytes})`);
  }
  if (!isFile(join(gameDir, 'index.html'))) {
    problems.push('game/index.html is missing — the page a browser opens');
  }

  if (!isDir(shotsDir)) {
    problems.push('screenshots/ is missing — it holds the 3 or 4 screenshots');
  } else {
    const shots = readdirSync(shotsDir, { withFileTypes: true })
      .filter((e) => e.isFile() && !e.name.startsWith('.'))
      .map((e) => e.name)
      .sort();
    if (shots.length === 0) problems.push('screenshots/ holds no image');
    if (shots.length > 4) problems.push(`screenshots/ holds ${shots.length} images (max 4)`);
    for (const name of shots) {
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
        problems.push(`screenshots/${name}: bad name (letters, digits, . _ -, not starting with . or -)`);
      }
      if (lstatSync(join(shotsDir, name)).size > 262144) {
        problems.push(`screenshots/${name} is over 256 KiB`);
      }
    }
  }
  return problems;
}

// ---- the hand-in ----

rmSync(join(OUT, 'game'), { recursive: true, force: true });
rmSync(join(OUT, 'screenshots'), { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
cpSync(join(REPO, 'game'), join(OUT, 'game'), { recursive: true });
if (existsSync(join(REPO, 'screenshots'))) {
  cpSync(join(REPO, 'screenshots'), join(OUT, 'screenshots'), { recursive: true });
}

const problems = preflight(OUT);
if (problems.length > 0) {
  console.error(`main.ts: entry is not hand-in ready (${problems.length} problem${problems.length === 1 ? '' : 's'}):`);
  for (const line of problems) console.error(`  ${line}`);
  process.exitCode = 1;
} else {
  try {
    const dossier = buildDossier(OUT, CAPS);
    writeFileSync(join(OUT, 'dossier.json'), dossier);
    console.log(`main.ts: dossier.json written (${Buffer.byteLength(dossier, 'utf8')} bytes)`);
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error(`main.ts: buildDossier refused the entry: ${err.message}`);
    process.exitCode = 1;
  }
}
