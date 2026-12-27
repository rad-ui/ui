import fs from 'node:fs';
import path from 'node:path';
import { build } from 'esbuild';

/**
 * Bundles a component into one page. By default it is mounted the way the
 * installation guide says: theme stylesheet, `Theme classNamespace="rad-ui"`,
 * StrictMode, and React's development build so its warnings show up.
 */
export const bundle = async (file, workspace, { theme = true, alias } = {}) => {
    const entry = path.join(workspace.directory, `${path.basename(file, '.tsx')}.entry.tsx`);
    const mounted = theme
        ? '<Theme classNamespace="rad-ui" appearance="light"><main><Solution /></main></Theme>'
        : '<Solution />';
    fs.writeFileSync(entry, `
        import { StrictMode } from 'react'
        import { createRoot } from 'react-dom/client'
        ${theme ? 'import \'@radui/ui/themes/default.css\'\nimport Theme from \'@radui/ui/Theme\'' : ''}
        import Solution from ${JSON.stringify(file)}
        createRoot(document.getElementById('root')!).render(<StrictMode>${mounted}</StrictMode>)
    `);

    const result = await build({
        entryPoints: [entry],
        bundle: true,
        alias,
        write: false,
        outdir: workspace.directory,
        format: 'iife',
        jsx: 'automatic',
        jsxDev: false,
        logLevel: 'silent',
        define: { 'process.env.NODE_ENV': '"development"' },
        loader: { '.svg': 'dataurl', '.png': 'dataurl', '.woff2': 'dataurl' }
    });
    const text = (extension) => result.outputFiles.find((output) => output.path.endsWith(extension))?.text ?? '';

    return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Eval</title>
<meta name="viewport" content="width=device-width, initial-scale=1"><style>body{margin:24px}${text('.css').replaceAll('</style', '<\\/style')}</style></head>
<body><div id="root"></div><script>${text('.js').replaceAll('</script', '<\\/script')}</script></body></html>`;
};
