// What installing each library adds to an app that already has react and react-dom:
// packages, bytes on disk and packages with known advisories. Dependencies are resolved
// fresh, as for a new user today, so this can change without a change in this repo.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { environment, MEASURED, pkg, requireLocal, ROOT, versionOf, writeResult } from './lib.mjs';

requireLocal();

const base = { react: pkg.dependencies.react, 'react-dom': pkg.dependencies['react-dom'] };

const sizeOnDisk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).reduce((total, entry) => {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) return total + sizeOnDisk(file);
    // Byte length, not blocks, so the filesystem doesn't change the number. npm's own metadata is left out.
    return entry.isFile() && entry.name !== '.package-lock.json' ? total + fs.statSync(file).size : total;
}, 0);

const audit = (cwd) => {
    let output;
    try {
        output = execFileSync('npm', ['audit', '--json'], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    } catch (error) {
        // npm audit exits with 1 when it finds something.
        output = error.stdout;
    }
    try {
        const report = JSON.parse(output);
        if (!report.vulnerabilities) return { ok: false };
        return { ok: true, vulnerable: Object.values(report.vulnerabilities).map(({ name, severity, range }) => ({ name, severity, range })) };
    } catch {
        return { ok: false };
    }
};

const install = (dependencies, own) => {
    const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'radui-install-'));
    try {
        fs.writeFileSync(path.join(cwd, 'package.json'), JSON.stringify({ name: 'consumer', version: '1.0.0', private: true, dependencies }));
        execFileSync('npm', ['install', '--ignore-scripts', '--no-audit', '--no-fund', '--loglevel=error'], { cwd, stdio: ['ignore', 'ignore', 'inherit'] });
        const lock = JSON.parse(fs.readFileSync(path.join(cwd, 'package-lock.json'), 'utf8'));
        const packages = Object.entries(lock.packages)
            .filter(([location, info]) => location && !info.optional && !info.devOptional && fs.existsSync(path.join(cwd, location)))
            .map(([location, info]) => ({ name: location.split('node_modules/').pop(), location, version: info.version, scripts: Boolean(info.hasInstallScript) }));
        return {
            packages,
            bytes: sizeOnDisk(path.join(cwd, 'node_modules')),
            ownBytes: own ? sizeOnDisk(path.join(cwd, 'node_modules', own)) : 0,
            audit: audit(cwd)
        };
    } finally {
        fs.rmSync(cwd, { recursive: true, force: true });
    }
};

const baseline = install(base);
const inBaseline = new Set(baseline.packages.map(({ location }) => location));

const results = {};
for (const library of MEASURED) {
    const spec = library.local ? `file:${path.join(ROOT, '.local', 'radui-ui.tgz')}` : pkg.dependencies[library.install];
    const { packages, bytes, ownBytes, audit: advisories } = install({ ...base, [library.install]: spec }, library.install);
    const added = packages.filter(({ location }) => !inBaseline.has(location));
    results[library.id] = {
        version: versionOf(library),
        packages: added.length,
        bytes: bytes - baseline.bytes,
        // Of which the library's own folder.
        ownBytes,
        installScripts: added.filter(({ scripts }) => scripts).map(({ name }) => name),
        audit: advisories,
        list: added.map(({ name, version }) => `${name}@${version}`).sort()
    };
    const { packages: count, bytes: size } = results[library.id];
    console.log(`${library.id.padEnd(11)} ${String(count).padStart(3)} packages, ${(size / 1024 / 1024).toFixed(2)} MiB, ${advisories.ok ? `${advisories.vulnerable.length} with advisories` : 'audit unavailable'}`);
}
writeResult('install', { environment: environment(), baseline: { packages: baseline.packages.length, bytes: baseline.bytes }, results });
