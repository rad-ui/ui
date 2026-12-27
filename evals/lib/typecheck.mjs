import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';

/** Type-checks all files in one program with an app's strict settings. Returns `Map<file, string[]>`. */
export const typecheck = (files, workspace, { ignore = new Set(), paths } = {}) => {
    const ambient = path.join(workspace.directory, 'env.d.ts');
    fs.writeFileSync(ambient, 'declare module "*.css";\n');

    const program = ts.createProgram([...files, ambient], {
        target: ts.ScriptTarget.ES2022,
        lib: ['lib.es2022.d.ts', 'lib.dom.d.ts', 'lib.dom.iterable.d.ts'],
        module: ts.ModuleKind.ESNext,
        moduleResolution: ts.ModuleResolutionKind.Bundler,
        jsx: ts.JsxEmit.ReactJSX,
        strict: true,
        noEmit: true,
        skipLibCheck: true,
        esModuleInterop: true,
        paths,
        typeRoots: [path.join(workspace.directory, 'node_modules', '@types')],
        types: ['react', 'react-dom']
    });

    return new Map(files.map((file) => {
        const source = program.getSourceFile(file);
        const diagnostics = [...program.getSyntacticDiagnostics(source), ...program.getSemanticDiagnostics(source)]
            .filter((diagnostic) => !ignore.has(diagnostic.code));
        return [file, diagnostics.map((diagnostic) => {
            const { line } = source.getLineAndCharacterOfPosition(diagnostic.start ?? 0);
            return `line ${line + 1}: ${ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n')}`;
        })];
    }));
};
