// Reads what the docs pages already say about a component: prop tables,
// keyboard tables, features, anatomy and the example. The files are parsed,
// not run, so this needs no bundler.
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { docsRoot } from './package-types.mjs';

const componentsRoot = path.join(docsRoot, 'app', 'docs', 'components');

const parse = (file) => ts.createSourceFile(file, fs.readFileSync(file, 'utf8'), ts.ScriptTarget.ES2022, true, ts.ScriptKind.TSX);

/** Turns a literal in the source into a plain value; anything computed becomes undefined. */
const evaluate = (node) => {
    if (!node) return undefined;
    if (ts.isStringLiteralLike(node)) return node.text;
    if (ts.isNumericLiteral(node)) return Number(node.text);
    if (node.kind === ts.SyntaxKind.TrueKeyword) return true;
    if (node.kind === ts.SyntaxKind.FalseKeyword) return false;
    if (ts.isParenthesizedExpression(node) || ts.isAsExpression(node) || ts.isSatisfiesExpression(node)) return evaluate(node.expression);
    if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.PlusToken) {
        const [left, right] = [evaluate(node.left), evaluate(node.right)];
        return typeof left === 'string' && typeof right === 'string' ? left + right : undefined;
    }
    if (ts.isArrayLiteralExpression(node)) return node.elements.map(evaluate);
    if (ts.isObjectLiteralExpression(node)) {
        return Object.fromEntries(node.properties
            .filter(ts.isPropertyAssignment)
            .map((property) => [property.name.text, evaluate(property.initializer)]));
    }
    return undefined;
};

const findNodes = (root, test) => {
    const found = [];
    const visit = (node) => {
        if (test(node)) found.push(node);
        ts.forEachChild(node, visit);
    };
    visit(root);
    return found;
};

const normalize = (name) => name.toLowerCase().replace(/[^a-z0-9]/g, '');

const isEmptyDefault = (value) => value === undefined || ['', '-', '--', '---', 'undefined', 'none', '""', "''"].includes(String(value).trim());

/** Every table in a component's docs whose rows describe props: `[{ part, props }]`. */
const readPropTables = (directory) => {
    const files = walk(path.join(directory, 'docs')).filter((file) => /component_api\/|codeUsage\./.test(file));
    const tables = [];
    for (const file of files) {
        const objects = findNodes(parse(file), ts.isObjectLiteralExpression)
            .filter((node) => node.properties.some((property) => property.name?.text === 'data')
                && node.properties.some((property) => property.name?.text === 'columns'));
        for (const node of objects) {
            const table = evaluate(node);
            const rows = (table.data ?? []).filter((row) => row?.prop);
            if (!rows.length) continue;
            tables.push({
                file,
                part: table.name ?? path.basename(file).replace(/\.\w+$/, ''),
                description: table.description,
                props: rows.map((row) => {
                    const name = String(row.prop.name ?? row.prop);
                    return {
                        name: name.replace(/\*$/, '').trim(),
                        required: name.endsWith('*'),
                        description: row.prop.info_tooltips ?? row.description,
                        type: row.type,
                        default: isEmptyDefault(row.default) ? undefined : String(row.default)
                    };
                })
            });
        }
    }
    return tables;
};

const shortcutLabels = () => {
    const [labels] = findNodes(parse(path.join(componentsRoot, 'shared', 'keyboardShortcuts.js')), (node) => ts.isVariableDeclaration(node)
        && node.name.getText() === 'DOCS_KEYBOARD_SHORTCUTS');
    return evaluate(labels.initializer.arguments[0]);
};

/** `[{ key, description }]` from the page's keyboard table. */
const readKeyboard = (directory, labels) => walk(path.join(directory, 'docs'))
    .filter((file) => /codeUsage\./.test(file))
    .flatMap((file) => findNodes(parse(file), (node) => ts.isCallExpression(node) && node.expression.getText() === 'createKeyboardShortcutRow'))
    .map((call) => ({
        key: labels[call.arguments[0].name?.text]?.label,
        description: evaluate(call.arguments[1])
    }))
    .filter((row) => row.key && row.description);

const readFeatures = (directory) => {
    const sources = [path.join(directory, 'content.mdx'), ...walk(path.join(directory, 'docs')).filter((file) => /codeUsage\./.test(file))];
    for (const file of sources) {
        const text = fs.readFileSync(file, 'utf8');
        const start = text.search(/features\s*=\s*\{?\s*\[/);
        if (start < 0) continue;
        const source = ts.createSourceFile('features.ts', `(${balanced(text, text.indexOf('[', start))})`, ts.ScriptTarget.ES2022, true);
        const features = evaluate(source.statements[0].expression);
        if (features?.length) return features.filter((feature) => typeof feature === 'string');
    }
    return [];
};

/** The bracketed text that starts at `start`, quotes respected. */
const balanced = (text, start) => {
    let depth = 0;
    let quote = null;
    for (let index = start; index < text.length; index++) {
        const character = text[index];
        if (quote) {
            if (character === '\\') index++;
            else if (character === quote) quote = null;
        } else if ('"\'`'.includes(character)) quote = character;
        else if (character === '[') depth++;
        else if (character === ']' && --depth === 0) return text.slice(start, index + 1);
    }
    throw new Error('Unbalanced brackets');
};

const walk = (directory) => fs.existsSync(directory)
    ? fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
        const full = path.join(directory, entry.name);
        return entry.isDirectory() ? walk(full) : [full];
    }).sort()
    : [];

/** The runnable example shown at the top of the page, by the names the docs use for it. */
const findExample = (directory, name) => [
    'docs/example_1.tsx',
    `docs/examples/${name}Example.tsx`,
    `docs/${name}Example.tsx`,
    `examples/${name}Example.tsx`,
    `docs/examples/${name.toLowerCase()}_example1.tsx`
].map((file) => path.join(directory, file)).find((file) => fs.existsSync(file));

const findAnatomy = (directory) => walk(path.join(directory, 'docs')).find((file) => /anatomy\.tsx$/i.test(file));

const readSource = (file) => file && fs.readFileSync(file, 'utf8').trim();

export const readDocs = (slug, name) => {
    const directory = path.join(componentsRoot, slug);
    const example = findExample(directory, name);
    return {
        tables: readPropTables(directory),
        keyboard: readKeyboard(directory, shortcutLabels()),
        features: readFeatures(directory),
        anatomy: readSource(findAnatomy(directory)),
        examplePath: example && path.relative(docsRoot, example),
        example: readSource(example)
    };
};

/** The docs table for a part: `ScrollUpArrow` may be documented as "Scroll Up Arrow" or `Select.ScrollUpArrow`. */
export const findTable = (tables, componentName, partName) => {
    const wanted = new Set([partName, `${componentName}${partName}`, `${componentName}.${partName}`].map(normalize));
    return tables.find((table) => wanted.has(normalize(table.part)))
        ?? tables.find((table) => String(table.part).split(/[,/&]| and /).some((piece) => wanted.has(normalize(piece))));
};
