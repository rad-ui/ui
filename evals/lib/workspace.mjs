// A scratch folder where a .tsx file resolves @radui/ui and React the way an
// app would. `published` is the version the docs are pinned to (what agents
// are told about); `local` is this checkout's build in dist/.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const LIBRARIES = ['react', 'react-dom', '@types/react', '@types/react-dom', '@radui/ui', 'lucide-react', 'next', '@types/node'];

const findPackage = (name, against) => {
    const places = against === 'local'
        ? [name === '@radui/ui' ? repoRoot : path.join(repoRoot, 'node_modules', name)]
        : [path.join(repoRoot, 'docs', 'node_modules', name)];
    return places.find((place) => fs.existsSync(place));
};

export const createWorkspace = (against = 'published') => {
    const required = findPackage('@radui/ui', against);
    if (!required) throw new Error('@radui/ui is not installed in docs/. Run `pnpm install` in docs/ first.');
    if (against === 'local' && !fs.existsSync(path.join(repoRoot, 'dist', 'index.js'))) {
        throw new Error('There is no local build. Run `npm run build:rollup:process` first.');
    }

    const directory = fs.mkdtempSync(path.join(repoRoot, 'evals', '.work-'));
    for (const name of LIBRARIES) {
        const source = findPackage(name, against);
        if (!source) continue;
        const target = path.join(directory, 'node_modules', name);
        fs.mkdirSync(path.dirname(target), { recursive: true });
        fs.symlinkSync(source, target, 'dir');
    }

    // Without its own package.json the folder belongs to the repo root, which is also called @radui/ui.
    fs.writeFileSync(path.join(directory, 'package.json'), '{ "name": "evals-workspace", "private": true }\n');

    const { version } = JSON.parse(fs.readFileSync(path.join(required, 'package.json'), 'utf8'));
    return {
        directory,
        version,
        remove: () => fs.rmSync(directory, { recursive: true, force: true })
    };
};
