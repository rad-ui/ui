// Reads the public parts and props of every component from the declarations of
// the installed @radui/ui, so the result is always the version the docs run on.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

export const docsRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const packageDir = fs.realpathSync(path.join(docsRoot, 'node_modules', '@radui', 'ui'));

/** Every component with its own entry point, in the package's order. */
export const listComponents = () => {
    const { exports } = JSON.parse(fs.readFileSync(path.join(packageDir, 'package.json'), 'utf8'));
    return Object.keys(exports)
        .filter((entry) => /^\.\/[A-Z]/.test(entry))
        .map((entry) => entry.slice(2));
};

const declarationFile = (name) => path.join(packageDir, 'dist', 'components', `${name}.d.ts`);

const oneLine = (text) => text.replace(/\s+/g, ' ').trim();

const readDoc = (symbol, checker) => oneLine(ts.displayPartsToString(symbol.getDocumentationComment(checker)));

const tidyType = (text) => oneLine(text
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/import\("[^"]+"\)\./g, '')
    .replace(/\b[Rr]eact(__default|\$\d+)?\./g, '')
    .replace(/"([^"]*)"/g, "'$1'")
    .replace(/;\s*}/g, ' }'));

const isPackageNode = (node) => node.getSourceFile().fileName.startsWith(packageDir);

/** React's and the browser's own typings: attributes every element has. Anything else is Rad UI's (or Floating UI's) API. */
const isPlatformNode = (node) => /\/@types\/|\/csstype\/|\/typescript\/lib\//.test(node.getSourceFile().fileName);

const isLiteralUnion = (type) => type.isUnion()
    && type.types.every((member) => member.flags & (ts.TypeFlags.Literal | ts.TypeFlags.Null | ts.TypeFlags.Undefined));

/**
 * Prints a prop type as its author wrote it (`ReactNode`, `Ref<PopupActions>`),
 * and spells out aliases of literal unions (`Side` becomes `'top' | 'right'…`).
 * Types that only exist after inference fall back to the checker's text.
 */
const printType = (symbol, checker, location) => {
    const type = checker.getTypeOfSymbolAtLocation(symbol, location);
    const optional = Boolean(symbol.flags & ts.SymbolFlags.Optional);
    const flags = ts.TypeFormatFlags.NoTruncation
        | ts.TypeFormatFlags.UseSingleQuotesForStringLiteralType
        | ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope;

    const literals = optional ? checker.getNonNullableType(type) : type;
    const allowsNull = optional && type.isUnion() && type.types.some((member) => member.flags & ts.TypeFlags.Null);
    if (isLiteralUnion(literals) && !(literals.flags & ts.TypeFlags.Boolean)) {
        const members = literals.types.map((member) => checker.typeToString(member, undefined, flags));
        if (members.includes('true') && members.includes('false')) {
            members.splice(0, members.length, 'boolean', ...members.filter((member) => member !== 'true' && member !== 'false'));
        }
        return [...members, ...(allowsNull ? ['null'] : [])].join(' | ');
    }

    // A prop that also exists on the DOM element (`defaultValue`) is declared twice; the library's wording is the useful one.
    const declarations = (symbol.declarations ?? []).filter((node) => node.type && !isPlatformNode(node))
        // The `type` of a function is what it returns, and `typeof x` names something readers can't see.
        .filter((node) => !ts.isFunctionLike(node) && !ts.isTypeQueryNode(node.type));
    // Wrapped roots declare `children` again as a plain node; the render-function form is the one worth showing.
    if (symbol.name === 'children' && declarations.length > 1) {
        declarations.splice(0, declarations.length, declarations.find((node) => /=>/.test(node.type.getText())) ?? declarations[0]);
    }
    if (declarations.length === 1 && isPackageNode(declarations[0]) && !mentionsTypeParameter(declarations[0].type, checker)) {
        return tidyType(declarations[0].type.getText());
    }
    return tidyType(checker.typeToString(literals, undefined, flags) + (allowsNull ? ' | null' : ''));
};

/** True when a type refers to a generic of the component (`Value`, `T`), which means nothing out of context. */
const mentionsTypeParameter = (node, checker) => {
    let found = false;
    const visit = (child) => {
        if (found) return;
        if (ts.isTypeReferenceNode(child)) {
            const symbol = checker.getSymbolAtLocation(child.typeName);
            const declaredHere = (symbol?.declarations ?? []).some((declaration) => declaration.pos >= node.pos && declaration.end <= node.end);
            if (symbol && symbol.flags & ts.SymbolFlags.TypeParameter && !declaredHere) found = true;
        }
        if (ts.isIndexedAccessTypeNode(child)) found = true;
        ts.forEachChild(child, visit);
    };
    visit(node);
    return found;
};

/** The props a component declares itself, leaving out what it inherits from the DOM element. */
const readProps = (componentType, checker, sourceFile) => {
    const signature = componentType.getCallSignatures()[0];
    const parameter = signature.getParameters()[0];
    if (!parameter) return { props: [], acceptedProps: new Set(), element: undefined };

    const propsType = checker.getTypeOfSymbolAtLocation(parameter, sourceFile);
    const seen = new Map();
    // Unions (Accordion's single and multiple modes) expose only shared
    // properties through getProperties, so walk each member.
    const members = propsType.isUnion() ? propsType.types : [propsType];
    for (const member of members) {
        for (const symbol of checker.getPropertiesOfType(member)) {
            const own = (symbol.declarations ?? []).some((node) => !isPlatformNode(node));
            if (!own || symbol.name === 'ref' || symbol.name === 'key') continue;
            const type = printType(symbol, checker, sourceFile);
            const optional = Boolean(symbol.flags & ts.SymbolFlags.Optional);
            const previous = seen.get(symbol.name);
            if (previous) {
                if (!previous.types.includes(type)) previous.types.push(type);
                previous.required = previous.required && !optional;
                continue;
            }
            seen.set(symbol.name, {
                name: symbol.name,
                types: [type],
                required: !optional,
                description: readDoc(symbol, checker)
            });
        }
    }

    const inherited = members.some((member) => {
        const onClick = member.getProperty('onClick');
        return (onClick?.declarations ?? []).some(isPlatformNode);
    });
    // `[key: string]: any` in the package's own props turns off all checking of a part's props.
    const untyped = members.some((member) => checker.getIndexInfoOfType(member, ts.IndexKind.String));
    const ref = checker.getPropertyOfType(members[0], 'ref');
    const element = ref
        ? checker.typeToString(checker.getTypeOfSymbolAtLocation(ref, sourceFile)).match(/HTML\w*Element|SVG\w*Element/)?.[0]
        : undefined;

    return {
        props: [...seen.values()].map(({ types, ...prop }) => ({ ...prop, type: types.join(' | ') })),
        // Everything the part accepts, DOM attributes included, to check the docs against.
        acceptedProps: new Set(members.flatMap((member) => checker.getPropertiesOfType(member).map((symbol) => symbol.name))),
        element,
        inheritsDomProps: inherited,
        untyped
    };
};

const describe = (name, type, checker, sourceFile, description = '') => ({
    name,
    description,
    ...readProps(type, checker, sourceFile)
});

export const readPackageTypes = () => {
    const names = listComponents();
    const program = ts.createProgram(names.map(declarationFile), {
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.ESNext,
        moduleResolution: ts.ModuleResolutionKind.Bundler,
        jsx: ts.JsxEmit.ReactJSX,
        strict: true,
        skipLibCheck: true,
        types: []
    });
    const checker = program.getTypeChecker();

    return names.map((name) => {
        const sourceFile = program.getSourceFile(declarationFile(name));
        const moduleSymbol = checker.getSymbolAtLocation(sourceFile);
        const moduleExports = checker.getExportsOfModule(moduleSymbol);
        const resolve = (symbol) => symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
        const defaultExport = moduleExports.find((symbol) => symbol.name === 'default');
        const type = checker.getTypeOfSymbolAtLocation(resolve(defaultExport), sourceFile);

        const parts = [];
        const helpers = [];
        for (const property of checker.getPropertiesOfType(type)) {
            const own = (property.declarations ?? []).some(isPackageNode);
            if (!own || !/^[A-Za-z]/.test(property.name) || property.name === 'displayName') continue;
            const propertyType = checker.getTypeOfSymbolAtLocation(property, sourceFile);
            if (/^[A-Z]/.test(property.name)) {
                parts.push(describe(property.name, propertyType, checker, sourceFile, readDoc(property, checker)));
            } else {
                helpers.push({
                    name: property.name,
                    type: printType(property, checker, sourceFile),
                    description: readDoc(property, checker)
                });
            }
        }

        // Named exports that are values but not one of the parts (createHandle, createToastManager).
        const known = new Set([...parts, ...helpers].map((entry) => entry.name));
        const otherExports = moduleExports
            .filter((symbol) => symbol.name !== 'default' && !known.has(symbol.name))
            .map((symbol) => ({ symbol, target: resolve(symbol) }))
            .filter(({ target }) => target.flags & ts.SymbolFlags.Value)
            .map(({ symbol, target }) => ({
                name: symbol.name,
                type: printType(target, checker, sourceFile),
                description: readDoc(target, checker)
            }));

        return {
            name,
            typeDeclarations: readTypeDeclarations(sourceFile),
            // Toast is a plain object of parts; every other default export is a component.
            self: type.getCallSignatures().length ? describe(name, type, checker, sourceFile) : null,
            parts,
            helpers,
            otherExports
        };
    });
};

/** Type aliases and interfaces of a declaration file, so the docs can explain the names props refer to. */
const readTypeDeclarations = (sourceFile) => Object.fromEntries(sourceFile.statements
    .filter((node) => ts.isTypeAliasDeclaration(node) || ts.isInterfaceDeclaration(node))
    .map((node) => [node.name.text, stripIndent(node.getText().replace(/\b[Rr]eact(__default|\$\d+)?\./g, ''))]));

const stripIndent = (text) => text.replace(/^export /, '').replace(/^declare /, '');
