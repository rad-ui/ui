#!/usr/bin/env node
/**
 * Checks how dist/ uses its runtime dependencies (run after a build):
 *  - they are imported, not copied in: npm installs them anyway, so a copy ships twice;
 *  - a component only pulls in the parts it uses: Dialog must not bring list navigation along.
 */
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import esbuild from 'esbuild'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

const { metafile, outputFiles } = await esbuild.build({
  absWorkingDir: root,
  entryPoints: ['dist/components/Dialog.js'],
  bundle: true,
  format: 'esm',
  external: ['react', 'react-dom', 'react/*', 'react-dom/*'],
  outfile: 'out.js',
  write: false,
  metafile: true,
  logLevel: 'silent'
})

const errors = []
const inputs = Object.keys(metafile.inputs)
for (const name of ['@floating-ui/react', 'clsx']) {
  if (!inputs.some((file) => file.includes(`node_modules/${name}/`))) {
    errors.push(`Dialog does not import ${name}: it was copied into dist (see \`external\` in rollup.config.cjs).`)
  }
}
if (/function useListNavigation\(/.test(outputFiles[0].text)) {
  errors.push('Dialog brings in useListNavigation, which it does not use: something keeps all of Floating UI alive (see src/core/primitives/Floater).')
}

if (errors.length > 0) {
  errors.forEach((message) => console.error(`❌ ${message}`))
  process.exit(1)
}
console.log('✅ dist/ imports its dependencies, and Dialog only the parts it uses.')
