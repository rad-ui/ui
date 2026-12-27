// Bundle size per component and for an app that uses all eight, with React left out.
import path from 'node:path';
import zlib from 'node:zlib';
import { bundle, COMPONENTS, environment, MEASURED, requireLocal, versionOf, writeResult } from './lib.mjs';

requireLocal();

const packageOf = (input) => {
    const match = input.split('node_modules/').pop().match(/^(@[^/]+\/[^/]+|[^/]+)/);
    return input.includes('node_modules/') ? match[1] : 'fixture';
};

const measure = async(library, entry) => {
    const result = await bundle(library, {
        entryPoints: [`src/${library.src}/${entry}.tsx`],
        external: ['react', 'react-dom', 'react/*', 'react-dom/*'],
        outfile: 'out.js'
    });
    const code = result.outputFiles[0].contents;
    const packages = {};
    // Rad UI's files hold their own copy of Floating UI, in a chunk named after it.
    let floatingUiCopy = 0;
    for (const [input, { bytesInOutput }] of Object.entries(Object.values(result.metafile.outputs)[0].inputs)) {
        if (!bytesInOutput) continue;
        if (/@radui\/ui\/dist\/.*floating-ui/.test(input)) floatingUiCopy += bytesInOutput;
        const name = packageOf(path.posix.normalize(input));
        packages[name] = (packages[name] ?? 0) + bytesInOutput;
    }
    return {
        min: code.length,
        gzip: zlib.gzipSync(code, { level: 9 }).length,
        brotli: zlib.brotliCompressSync(code, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11 } }).length,
        ...(floatingUiCopy && { floatingUiCopy }),
        packages: Object.fromEntries(Object.entries(packages).sort((a, b) => b[1] - a[1]))
    };
};

const results = {};
for (const library of MEASURED) {
    results[library.id] = { version: versionOf(library), entries: {} };
    for (const entry of [...COMPONENTS, 'app']) {
        const size = await measure(library, entry);
        results[library.id].entries[entry] = size;
        console.log(`${library.id.padEnd(11)} ${entry.padEnd(10)} gzip ${(size.gzip / 1024).toFixed(1)} KiB, brotli ${(size.brotli / 1024).toFixed(1)} KiB`);
    }
}
writeResult('size', { environment: environment(), results });
