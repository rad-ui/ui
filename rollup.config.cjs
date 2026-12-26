const resolve = require('@rollup/plugin-node-resolve');
const terser = require('@rollup/plugin-terser');
const typescript = require('@rollup/plugin-typescript');
const alias = require('@rollup/plugin-alias');
const path = require('path');
const fs = require('fs');
const banner2 = require('rollup-plugin-banner2');
const { dts } = require('rollup-plugin-dts');

// Function to dynamically get all component directories in the 'src/components' folder
function getComponentDirectories() {
    const componentsPath = 'src/components/ui';
    return fs.readdirSync(componentsPath)
        .filter((file) => {
            const componentPath = path.join(componentsPath, file);
            return fs.statSync(componentPath).isDirectory() &&
                fs.existsSync(path.join(componentPath, `${file}.tsx`));
        });
}

const components = getComponentDirectories();

/**
 * Note: Using an instance of a plugin avoids Javascript Heap Out of Memory error
 * More explanation here by sahithyandev at https://github.com/sahithyandev/rollup-issue-reproduction
 *
 * Using it this way not only avoids the Javascript Heap Out of Memory error but also speeds up the build process
 */

// Shared plugin instances
const typescriptPluginInstance = typescript({
    tsconfig: './tsconfig.json',
    sourceMap: false,
    outDir: 'dist/temp-cleanup', // Match Rollup's output directory
    // Storybook stories are only for interactive docs and testing; excluding them
    // keeps the published package lean and avoids unnecessary build work.
    exclude: ['**/*.stories.*']
});
const aliasPluginInstance = alias({
    entries: [
        { find: '~/core', replacement: path.resolve(__dirname, 'src/core') }
    ]
});
const dtsAliasPluginInstance = alias({
    entries: [
        { find: '~', replacement: path.resolve(__dirname, 'src') }
    ]
});
const terserPluginInstance = terser();
const resolvePluginInstance = resolve();
const bannerPluginInstance = banner2(() => '\'use client\';');

// Peer dependencies and `dependencies` are installed next to the package, so they're imported
// rather than copied into dist. A copy would ship twice (npm installs them anyway, and an app
// using Floating UI has its own), couldn't be patched by consumers, and would sit in one shared
// chunk that every popup component loads whole.
const { dependencies, peerDependencies } = require('./package.json');
const externalPackages = Object.keys({ ...dependencies, ...peerDependencies });
const isExternal = (id) => externalPackages.some((name) => id === name || id.startsWith(`${name}/`));

// Create input object for parallel processing
const componentInputs = {};
components.forEach((component) => {
    componentInputs[component] = `src/components/ui/${component}/${component}.tsx`;
});

// JS builds with bundled fragments
const jsBundles = {
    input: componentInputs,
    onwarn(warning, warn) {
        if (warning.code === 'MODULE_LEVEL_DIRECTIVE') return;
        warn(warning);
    },
    output: [
        {
            dir: 'dist/temp-cleanup',
            format: 'es',
            entryFileNames: '[name].js',
            chunkFileNames: '[name]-[hash].js',
            preserveModules: false
        },
        {
            dir: 'dist/temp-cleanup',
            format: 'cjs',
            entryFileNames: '[name].cjs',
            chunkFileNames: '[name]-[hash].cjs',
            exports: 'named',
            preserveModules: false
        }
    ],
    external: isExternal,
    plugins: [
        aliasPluginInstance,
        typescriptPluginInstance,
        resolvePluginInstance,
        terserPluginInstance,
        bannerPluginInstance
    ]
};

// Shared dts plugin instance. Building one `dts()` per component makes the
// TypeScript program accumulate across all 65 configs until the heap is
// exhausted, which is the same failure mode the note above describes.
const dtsPluginInstance = dts();

// Type declarations builds (keep separate for dts plugin)
const dtsBundles = components.map((component) => {
    const entry = `src/components/ui/${component}/${component}.tsx`;
    return {
        input: entry,
        output: {
            file: `dist/temp-cleanup/${component}.d.ts`,
            format: 'es'
        },
        plugins: [dtsAliasPluginInstance, dtsPluginInstance],
        external: isExternal
    };
});

module.exports = [jsBundles, ...dtsBundles];
