// Finds the data-* attributes each part can set, by following the published
// JavaScript of the installed @radui/ui from the part's render function through
// everything it uses. No component is run, so states that need interaction
// (open, highlighted, dragging) are found too.
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import { packageDir } from './package-types.mjs';

const componentsDir = path.join(packageDir, 'dist', 'components');

/** Library plumbing: ids and flags the code uses to find its own elements, not a styling contract. */
const INTERNAL = /^data-(rad-ui-|floating-ui-|testid$|child-disabled$|slider-root$|text-field-slot$|toast-id$|restack-skip$|update-key$|tree$|id$)/;

// The code is minified, so the same short name means different things in
// different scopes. The checker says which declaration a name refers to.
const program = ts.createProgram(
    fs.readdirSync(componentsDir).filter((name) => name.endsWith('.js')).map((name) => path.join(componentsDir, name)),
    { allowJs: true, checkJs: false, noResolve: true, noLib: true, types: [], target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext }
);
const checker = program.getTypeChecker();

/** Whether a name refers to a module-level declaration rather than a parameter or local of the same name. */
const isModuleLevel = (identifier) => {
    const symbol = checker.getSymbolAtLocation(identifier);
    const declaration = symbol?.declarations?.[0];
    if (!declaration) return false;
    let owner = declaration.parent;
    while (owner && !ts.isSourceFile(owner)) {
        if (ts.isFunctionLike(owner) || ts.isBlock(owner)) return false;
        owner = owner.parent;
    }
    return true;
};

const modules = new Map();

const loadModule = (file) => {
    if (modules.has(file)) return modules.get(file);
    const source = program.getSourceFile(file);
    const entry = { declarations: new Map(), imports: new Map(), exports: new Map(), members: new Map() };
    modules.set(file, entry);

    for (const statement of source.statements) {
        if (ts.isImportDeclaration(statement)) {
            const target = resolveImport(file, statement.moduleSpecifier.text);
            const clause = statement.importClause;
            if (!target || !clause) continue;
            if (clause.name) entry.imports.set(clause.name.text, { file: target, name: 'default' });
            if (clause.namedBindings && ts.isNamedImports(clause.namedBindings)) {
                for (const element of clause.namedBindings.elements) {
                    entry.imports.set(element.name.text, { file: target, name: (element.propertyName ?? element.name).text });
                }
            }
        } else if (ts.isVariableStatement(statement)) {
            for (const declaration of statement.declarationList.declarations) {
                if (ts.isIdentifier(declaration.name) && declaration.initializer) entry.declarations.set(declaration.name.text, declaration.initializer);
            }
        } else if (ts.isFunctionDeclaration(statement) && statement.name) {
            entry.declarations.set(statement.name.text, statement);
        } else if (ts.isExportDeclaration(statement) && statement.exportClause && ts.isNamedExports(statement.exportClause)) {
            for (const element of statement.exportClause.elements) {
                entry.exports.set(element.name.text, (element.propertyName ?? element.name).text);
            }
        } else if (ts.isExpressionStatement(statement)) {
            collectMembers(statement.expression, entry);
        }
    }
    return entry;
};

/** `Dialog.Root = x, Dialog.Trigger = y` */
const collectMembers = (expression, entry) => {
    if (ts.isBinaryExpression(expression) && expression.operatorToken.kind === ts.SyntaxKind.CommaToken) {
        collectMembers(expression.left, entry);
        collectMembers(expression.right, entry);
        return;
    }
    if (!ts.isBinaryExpression(expression) || expression.operatorToken.kind !== ts.SyntaxKind.EqualsToken) return;
    if (!ts.isPropertyAccessExpression(expression.left) || !ts.isIdentifier(expression.left.expression)) return;
    const owner = expression.left.expression.text;
    if (!entry.members.has(owner)) entry.members.set(owner, new Map());
    entry.members.get(owner).set(expression.left.name.text, expression.right);
};

const resolveImport = (from, specifier) => {
    if (!specifier.startsWith('.') || specifier.includes('floating-ui')) return null;
    const base = path.join(path.dirname(from), specifier);
    return [base, `${base}.js`].find((file) => fs.existsSync(file) && fs.statSync(file).isFile()) ?? null;
};

/** Follows names through aliases and imports to `{ module, node }`, or to an object's member. */
const resolveName = (file, name, member) => {
    const entry = loadModule(file);
    if (entry.imports.has(name)) {
        const target = entry.imports.get(name);
        const local = loadModule(target.file).exports.get(target.name);
        return local ? resolveName(target.file, local, member) : null;
    }
    if (member) {
        const assigned = entry.members.get(name)?.get(member);
        if (assigned) return { file, node: assigned };
        const value = entry.declarations.get(name);
        if (value && ts.isIdentifier(value)) return resolveName(file, value.text, member);
        const objectLiteral = value && findObjectLiteral(value);
        const property = objectLiteral?.properties.find((item) => item.name?.text === member);
        if (property) return { file, node: ts.isShorthandPropertyAssignment(property) ? property.name : property.initializer };
        return null;
    }
    const node = entry.declarations.get(name);
    return node ? { file, node } : null;
};

const findObjectLiteral = (node) => {
    if (ts.isObjectLiteralExpression(node)) return node;
    // Object.assign(Component, { Root, … })
    if (ts.isCallExpression(node)) return node.arguments.find(ts.isObjectLiteralExpression);
    return undefined;
};

/** The strings an expression can evaluate to, as far as they are written in the code. */
const literalsIn = (node, depth = 0) => {
    if (depth > 6) return [];
    if (ts.isStringLiteralLike(node)) return [node.text];
    if (ts.isIdentifier(node)) {
        const declaration = checker.getSymbolAtLocation(node)?.declarations?.[0];
        return declaration && ts.isVariableDeclaration(declaration) && ts.isIdentifier(declaration.name) && declaration.initializer
            ? literalsIn(declaration.initializer, depth + 1)
            : [];
    }
    if (node.kind === ts.SyntaxKind.TrueKeyword || node.kind === ts.SyntaxKind.FalseKeyword) return [];
    if (ts.isParenthesizedExpression(node)) return literalsIn(node.expression, depth + 1);
    if (ts.isConditionalExpression(node)) return [...literalsIn(node.whenTrue, depth + 1), ...literalsIn(node.whenFalse, depth + 1)];
    if (ts.isBinaryExpression(node) && [ts.SyntaxKind.BarBarToken, ts.SyntaxKind.QuestionQuestionToken, ts.SyntaxKind.AmpersandAmpersandToken].includes(node.operatorToken.kind)) {
        return [...literalsIn(node.left, depth + 1), ...literalsIn(node.right, depth + 1)];
    }
    return [];
};

/** Whether a function builds attribute names from an object's keys: `{ variant }` becomes `data-variant`. */
const buildsAttributeNames = (target, seen = new Set()) => {
    if (!target || seen.has(target.node) || seen.size > 20) return false;
    seen.add(target.node);
    let found = false;
    const visit = (node) => {
        if (found) return;
        if (ts.isTemplateExpression(node) && node.head.text === 'data-') found = true;
        else if (ts.isIdentifier(node) && isModuleLevel(node)) found = buildsAttributeNames(resolveName(target.file, node.text), seen);
        else ts.forEachChild(node, visit);
    };
    visit(target.node);
    return found;
};

/** Functions from the library's state table module: `stateData('open')` sets `data-state="open"`. */
const isStateHelper = (target) => /stateAttributes-[^/]*\.js$/.test(target?.file ?? '');

const toKebabCase = (name) => name
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .toLowerCase();

const collect = (start) => {
    const found = new Map();
    const visited = new Set();

    const add = (name, values) => {
        if (INTERNAL.test(name)) return;
        if (!found.has(name)) found.set(name, new Set());
        values.filter(Boolean).forEach((value) => found.get(name).add(value));
    };

    const follow = (target) => {
        if (!target) return;
        const id = `${target.file}:${target.node.pos}`;
        if (visited.has(id)) return;
        visited.add(id);
        visit(target.node, target.file);
    };

    const visit = (node, file) => {
        if (ts.isPropertyAssignment(node) && ts.isStringLiteralLike(node.name) && node.name.text.startsWith('data-')) {
            add(node.name.text, literalsIn(node.initializer));
        }
        // attributes['data-state'] = …
        if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.EqualsToken
            && ts.isElementAccessExpression(node.left) && ts.isStringLiteralLike(node.left.argumentExpression)
            && node.left.argumentExpression.text.startsWith('data-')) {
            add(node.left.argumentExpression.text, literalsIn(node.right));
        }
        // element.toggleAttribute('data-…', …), or `data-overflow-${edge}` for a family of them
        if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression)
            && ['setAttribute', 'toggleAttribute'].includes(node.expression.name.text) && node.arguments[0]) {
            const [name, value] = node.arguments;
            if (ts.isStringLiteralLike(name) && name.text.startsWith('data-')) add(name.text, value ? literalsIn(value) : []);
            if (ts.isTemplateExpression(name) && /^data-\w+-$/.test(name.head.text)) add(`${name.head.text}*`, []);
        }
        if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && isModuleLevel(node.expression)) {
            const callee = resolveName(file, node.expression.text);
            if (isStateHelper(callee) && node.arguments[0]) {
                const states = literalsIn(node.arguments[0]);
                if (states.length) add('data-state', states);
            }
            const options = node.arguments.find(ts.isObjectLiteralExpression);
            if (options && callee && buildsAttributeNames(callee)) {
                for (const property of options.properties) {
                    if (property.name && ts.isIdentifier(property.name)) add(`data-${toKebabCase(property.name.text)}`, []);
                }
            }
        }
        if (ts.isPropertyAccessExpression(node) && ts.isIdentifier(node.expression)) {
            if (!isModuleLevel(node.expression)) return;
            const target = resolveName(file, node.expression.text, node.name.text);
            if (target) follow(target);
            return;
        }
        if (ts.isPropertyAssignment(node)) {
            visit(node.initializer, file);
            return;
        }
        if (ts.isIdentifier(node)) {
            if (isModuleLevel(node)) follow(resolveName(file, node.text));
            return;
        }
        ts.forEachChild(node, (child) => visit(child, file));
    };

    follow(start);
    return found;
};

/** The attribute that goes with a `data-state` value, read from the library's own table. */
const readStateCompanions = () => {
    const file = fs.readdirSync(componentsDir).find((name) => /^stateAttributes-.*\.js$/.test(name));
    if (!file) return {};
    const companions = {};
    for (const node of loadModule(path.join(componentsDir, file)).declarations.values()) {
        if (!ts.isObjectLiteralExpression(node)) continue;
        for (const property of node.properties) {
            if (ts.isPropertyAssignment(property) && ts.isStringLiteralLike(property.initializer)) companions[property.name.text] = property.initializer.text;
        }
    }
    return companions;
};

export const readDataAttributes = (componentName, partNames) => {
    const file = path.join(componentsDir, `${componentName}.js`);
    const companions = readStateCompanions();
    const main = loadModule(file).exports.get('default');

    const describe = (target) => {
        const found = collect(target);
        for (const state of found.get('data-state') ?? []) {
            if (companions[state] && !found.has(companions[state])) found.set(companions[state], new Set());
        }
        // The code only names the fallback (`orientation || 'horizontal'`); the prop takes both.
        if (found.has('data-orientation')) found.set('data-orientation', new Set(['horizontal', 'vertical']));
        return [...found]
            .map(([name, values]) => ({ name, values: [...values].sort() }))
            .sort((a, b) => a.name.localeCompare(b.name));
    };

    return Object.fromEntries((partNames.length ? partNames : [null]).map((part) => [
        part ?? componentName,
        describe(resolveName(file, main, part ?? undefined))
    ]));
};

/**
 * What `<Name />` itself does: `'nothing'` for compound components that only
 * warn, `'root'` when it is the Root under a shorter name, and `'ready-made'`
 * when it renders several parts (`<Slider />` includes its track and thumb).
 */
export const describeDirectUse = (componentName, partNames) => {
    const file = path.join(componentsDir, `${componentName}.js`);
    const main = loadModule(file).exports.get('default');
    const parts = new Map(partNames.map((part) => [followAliases(resolveName(file, main, part))?.node, part]));
    const target = followAliases(resolveName(file, main));
    if (!target || ts.isObjectLiteralExpression(target.node)) return 'nothing';
    if (parts.get(target.node) === 'Root') return 'root';

    const text = target.node.getText();
    if (/Direct usage of|is not supported/.test(text)) return 'nothing';

    const rendered = new Set();
    const visit = (node) => {
        if (ts.isCallExpression(node) && node.arguments[0]) {
            const [element] = node.arguments;
            const found = ts.isIdentifier(element) && isModuleLevel(element)
                ? resolveName(target.file, element.text)
                : ts.isPropertyAccessExpression(element) && ts.isIdentifier(element.expression) && isModuleLevel(element.expression)
                    ? resolveName(target.file, element.expression.text, element.name.text)
                    : null;
            const part = parts.get(followAliases(found)?.node);
            if (part) rendered.add(part);
        }
        ts.forEachChild(node, visit);
    };
    visit(target.node);
    if (rendered.size === 0) return /^[\w$]+\(\(?\([\w,$]*\)=>\(?null/.test(text) ? 'nothing' : 'ready-made';
    return rendered.size === 1 && rendered.has('Root') ? 'root' : 'ready-made';
};

/** `const b = T` and `Object.assign(Root, {…})` both stand for the component they start from. */
const followAliases = (target) => {
    let current = target;
    for (let step = 0; current && step < 10; step++) {
        const { node, file } = current;
        const next = ts.isIdentifier(node)
            ? node
            : ts.isCallExpression(node) && node.expression.getText() === 'Object.assign' && ts.isIdentifier(node.arguments[0])
                ? node.arguments[0]
                : null;
        if (!next) return current;
        current = resolveName(file, next.text);
    }
    return current;
};
