// Packs this checkout the way npm would publish it, for LOCAL=1 (see README.md)
// and the consumer checks. Build the library first (`npm run build:rollup:process` in the repo root).
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { LOCAL_CONSUMER, REPO, ROOT } from './lib.mjs';

if (!fs.existsSync(path.join(REPO, 'dist', 'index.js'))) {
    throw new Error('dist/ is missing. Run `npm run build:rollup:process` in the repo root first.');
}

const local = path.join(ROOT, '.local');
fs.rmSync(local, { recursive: true, force: true });
const target = path.join(LOCAL_CONSUMER, 'node_modules', '@radui', 'ui');
fs.mkdirSync(target, { recursive: true });
fs.writeFileSync(path.join(LOCAL_CONSUMER, 'package.json'), '{ "private": true }\n');

// npm runs `prepare` (husky) even with --ignore-scripts, so its output isn't clean JSON; HUSKY=0 makes that a no-op.
execFileSync('npm', ['pack', '--silent', '--ignore-scripts', '--pack-destination', local], { cwd: REPO, env: { ...process.env, HUSKY: '0' }, stdio: ['ignore', 'ignore', 'inherit'] });
const filename = fs.readdirSync(local).find((file) => file.endsWith('.tgz'));
const tarball = path.join(local, 'radui-ui.tgz');
fs.renameSync(path.join(local, filename), tarball);
execFileSync('tar', ['-xzf', tarball, '-C', target, '--strip-components=1']);
console.log(`Packed ${filename} into benchmarks/.local`);
