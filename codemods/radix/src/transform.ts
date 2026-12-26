import { JsxAttribute, JsxOpeningElement, JsxSelfClosingElement, Node, SyntaxKind } from 'ts-morph';
import { Analysis, componentFunction, FileAnalysis, topLevelValues, ownProps, Resolved } from './analyze.ts';
import { Edits } from './edits.ts';
import { ExtraImports, isSingle, rewriteImport, typeText } from './imports.ts';
import { DefaultProp, MANUAL_TEXT, Part, partName, PRIMITIVES, TEXT_RULES } from './mapping.ts';
import { VALUE_TRANSFORMS } from './values.ts';

type JsxOpening = JsxOpeningElement | JsxSelfClosingElement;

export type Todo = { file: string; line: number; message: string; primitive: string | null };
export type FileResult = { file: string; before: string; after: string; todos: Todo[]; dropped: string[] };

export const TODO = 'TODO(rad-ui):';

export const transformFile = (analysis: Analysis, file: FileAnalysis): FileResult => {
    const { source } = file;
    const before = source.getFullText();
    const edits = new Edits();
    const todos: Todo[] = [];
    const dropped: string[] = [];
    const extra: ExtraImports = new Map();
    /** Primitive to local name, for files that import everything as one namespace. */
    const umbrellaImports = new Map<string, string>();
    const typescript = /\.[cm]?tsx?$/.test(file.path);
    const isBlocked = (primitive: string) => analysis.isBlocked(primitive);
    const addTodo = (node: Node, message: string, primitive: string | null) => {
        todos.push({ file: file.path, line: node.getStartLineNumber(), message, primitive });
        return `${TODO} ${message.replaceAll('*/', '* /')}`;
    };

    const reactName = source.getImportDeclarations()
        .filter((entry) => entry.getModuleSpecifierValue() === 'react')
        .map((entry) => (entry.getNamespaceImport() ?? entry.getDefaultImport())?.getText())
        .find(Boolean) ?? 'import("react")';

    renameReferences();
    for (const element of file.jsxElements()) transformElement(element);
    renameWrapperProps();
    numberThumbs();
    replaceText();
    replaceImports();

    return { file: file.path, before, after: edits.size > 0 ? edits.apply(before) : before, todos, dropped };

    /** Part names, types and parts that are plain elements, wherever the file refers to them. */
    function renameReferences() {
        for (const { node, primitive, member, nameNode } of file.usages().usages) {
            if (isBlocked(primitive)) continue;
            const isMember = node === nameNode;
            const namespace = isMember ? null : node.getText().slice(0, node.getText().lastIndexOf('.')).trim();
            const umbrella = !isMember && namespace!.includes('.') ? umbrellaName(primitive) : null;
            const local = umbrella ?? namespace;
            const target = PRIMITIVES[primitive].parts[partName(primitive, member)]?.target;

            if (!target) {
                if (isMember && PRIMITIVES[primitive].types[member]) continue;
                const text = typeText(primitive, member, {
                    namespace: local,
                    part: (name) => partReference(primitive, name, local, member)
                }, reactName);
                if (text) edits.replace(node.getStart(), node.getEnd(), text);
                continue;
            }
            if (target.kind === 'element') {
                replaceWithElement(node, target.tag);
            } else if (isMember) {
                continue;
            } else if (target.kind === 'self') {
                edits.replace(node.getStart(), node.getEnd(), local!);
            } else if (target.kind === 'named') {
                if (!extra.has(primitive)) extra.set(primitive, new Set());
                extra.get(primitive)!.add(target.name);
                edits.replace(node.getStart(), node.getEnd(), target.name);
            } else if (umbrella) {
                edits.replace(node.getStart(), node.getEnd(), `${umbrella}.${target.name}`);
            } else if (target.name !== member) {
                edits.replace(nameNode.getStart(), nameNode.getEnd(), target.name);
            }
        }
    }

    function partReference(primitive: string, part: string, namespace: string | null, member: string): string {
        const { target } = PRIMITIVES[primitive].parts[part];
        if (namespace) return target.kind === 'part' ? `${namespace}.${target.name}` : namespace;
        return target.kind === 'part' ? target.name : member;
    }

    /** With `import * as Radix`, each primitive gets its own import. */
    function umbrellaName(primitive: string): string {
        const taken = (name: string) => source.getDescendantsOfKind(SyntaxKind.Identifier)
            .some((entry) => entry.getText() === name && !Node.isPropertyAccessExpression(entry.getParent()) && !Node.isQualifiedName(entry.getParent()));
        const name = taken(primitive) ? `${primitive}Primitive` : primitive;
        if (!umbrellaImports.has(primitive)) umbrellaImports.set(primitive, name);
        return name;
    }

    function replaceWithElement(node: Node, tag: string) {
        const parent = node.getParent()!;
        if (Node.isJsxOpeningElement(parent) || Node.isJsxClosingElement(parent) || Node.isJsxSelfClosingElement(parent)) {
            edits.replace(node.getStart(), node.getEnd(), tag);
        } else if (Node.isTypeQuery(parent)) {
            edits.replace(parent.getStart(), parent.getEnd(), `"${tag}"`);
        } else if (Node.isPropertyAccessExpression(parent) && parent.getName() === 'displayName') {
            edits.replace(parent.getStart(), parent.getEnd(), `"${node.getText().split('.').pop()}"`);
        } else {
            edits.replace(node.getStart(), node.getEnd(), `"${tag}"`);
        }
    }

    function transformElement(element: JsxOpening) {
        const resolved = analysis.resolve(file, element.getTagNameNode());
        if (!resolved || isBlocked(resolved.primitive)) return;
        const part = PRIMITIVES[resolved.primitive].parts[resolved.part];
        for (const attribute of element.getAttributes()) {
            if (Node.isJsxAttribute(attribute)) transformAttribute(element, attribute, resolved, part);
        }
        if (!resolved.wrapper) addDefaults(element, part);
    }

    function removeAttribute(attribute: Node) {
        // Take the whitespace before it along, so no gap or empty line is left.
        const start = attribute.getStart();
        const gap = before.slice(0, start).match(/\s*$/)![0].length;
        edits.replace(start - gap, attribute.getEnd(), '');
    }

    /** A TODO in place of (or above) an attribute. Comments are valid between attributes. */
    function commentAt(attribute: JsxAttribute, message: string, primitive: string, keep: boolean) {
        const original = attribute.getText();
        const text = addTodo(attribute, keep ? message : `${message}. Was: ${original}`, primitive);
        const comment = `/* ${text} */`;
        if (keep) edits.insert(attribute.getStart(), `${comment} `);
        else edits.replace(attribute.getStart(), attribute.getEnd(), comment);
    }

    function transformAttribute(element: JsxOpening, attribute: JsxAttribute, { primitive, wrapper }: Resolved, part: Part) {
        const name = attribute.getNameNode().getText();
        if (!wrapper && part.noDom && name.startsWith('data-')) {
            removeAttribute(attribute);
            return;
        }
        if (!wrapper && name === 'className' && part.dropClasses) dropClasses(attribute, part.dropClasses);
        const rule = part.props?.[name];
        if (!rule || wrapper?.own.has(name)) return;
        if (rule.kind === 'rename') {
            edits.replace(attribute.getNameNode().getStart(), attribute.getNameNode().getEnd(), rule.to);
            return;
        }
        // The wrapper takes this prop out and passes it on itself, where it was already handled.
        if (wrapper?.destructured.has(name)) return;
        if (rule.kind === 'drop') {
            dropped.push(`${primitive}: \`${name}\` (${rule.note})`);
            removeAttribute(attribute);
        } else if (rule.kind === 'todo') {
            commentAt(attribute, rule.message, primitive, false);
        } else {
            VALUE_TRANSFORMS[rule.transform]({
                element,
                attribute,
                edits,
                typescript,
                remove: () => removeAttribute(attribute),
                todo: (message) => commentAt(attribute, message, primitive, false),
                warn: (message) => commentAt(attribute, message, primitive, true)
            });
        }
    }

    function dropClasses(attribute: JsxAttribute, pattern: RegExp) {
        for (const literal of [
            ...attribute.getDescendantsOfKind(SyntaxKind.StringLiteral),
            ...attribute.getDescendantsOfKind(SyntaxKind.NoSubstitutionTemplateLiteral)
        ]) {
            const classes = literal.getLiteralText().split(/\s+/);
            const kept = classes.filter((entry) => !pattern.test(entry));
            if (kept.length === classes.length) continue;
            // The variables in what's kept still need their new names, and this edit covers that text.
            edits.replace(literal.getStart() + 1, literal.getEnd() - 1, renameText(kept.join(' ')));
        }
    }

    /** Writes out the Radix defaults that Rad UI doesn't share. Before the other props, so a spread still wins. */
    function addDefaults(element: JsxOpening, part: Part) {
        const present = new Set(element.getAttributes().flatMap((attribute) => {
            if (!Node.isJsxAttribute(attribute)) return [];
            const name = attribute.getNameNode().getText();
            const rule = part.props?.[name];
            return rule?.kind === 'rename' ? [name, rule.to] : [name];
        }));
        const missing = (entry: DefaultProp) => !present.has(entry.name) && !entry.unless?.some((name) => present.has(name));
        const text = (part.defaults ?? []).filter(missing)
            .map(({ name, value }) => value === undefined ? name : `${name}=${value.startsWith('"') ? value : `{${value}}`}`);
        const style = part.style && addStyle(element, part.style);
        if (style) text.push(style);
        if (text.length === 0) return;

        const position = (element.getTypeArguments().at(-1) ?? element.getTagNameNode()).getEnd();
        const end = element.getTypeArguments().length > 0 ? before.indexOf('>', position) + 1 : position;
        const first = element.getAttributes()[0];
        const gap = first ? before.slice(end, first.getStart()).match(/^\s*$/)?.[0] : undefined;
        // One per line when the element is already written that way.
        const separator = gap?.includes('\n') ? gap : ' ';
        edits.insert(end, text.map((entry) => `${separator}${entry}`).join(''));
    }

    function addStyle(element: JsxOpening, style: Record<string, string>): string | null {
        const properties = Object.entries(style).map(([name, value]) => `${name}: "${value}"`).join(', ');
        const attribute = element.getAttribute('style');
        if (!attribute || !Node.isJsxAttribute(attribute)) return `style={{ ${properties} }}`;
        const object = attribute.getFirstDescendantByKind(SyntaxKind.ObjectLiteralExpression);
        if (object) edits.insert(object.getStart() + 1, ` ${properties},`);
        else commentAt(attribute, `this part needs \`${properties}\` in its styles`, 'ScrollArea', true);
        return null;
    }

    /** `({ delayDuration, ...props })` typed from the part: the prop has a new name there too. */
    function renameWrapperProps() {
        for (const [name, value] of topLevelValues(source)) {
            const wrapper = file.wrappers.get(name);
            const parameter = componentFunction(value)?.getParameters()[0];
            const pattern = parameter?.getNameNode();
            if (!wrapper || !pattern || !Node.isObjectBindingPattern(pattern) || isBlocked(wrapper.primitive)) continue;
            const own = ownProps(source, value, parameter!.getTypeNode());
            for (const element of pattern.getElements()) {
                const key = element.getPropertyNameNode() ?? element.getNameNode();
                const rule = PRIMITIVES[wrapper.primitive].parts[wrapper.part].props?.[key.getText()];
                if (rule?.kind !== 'rename' || own.has(key.getText()) || element.getDotDotDotToken()) continue;
                if (element.getPropertyNameNode()) edits.replace(key.getStart(), key.getEnd(), rule.to);
                else edits.insert(key.getStart(), `${rule.to}: `);
            }
        }
    }

    /** Radix numbers slider thumbs by their order; Rad UI takes an `index`. */
    function numberThumbs() {
        if (isBlocked('Slider')) return;
        const thumbs = file.jsxElements().filter((element) => {
            const resolved = analysis.resolve(file, element.getTagNameNode());
            return resolved?.primitive === 'Slider' && resolved.part === 'Thumb' && !element.getAttribute('index');
        });
        const siblings = new Map<Node, JsxOpening[]>();
        for (const thumb of thumbs) {
            const node = Node.isJsxOpeningElement(thumb) ? thumb.getParent() : thumb;
            const callback = node.getFirstAncestor((ancestor) => Node.isArrowFunction(ancestor) || Node.isFunctionExpression(ancestor));
            const call = callback?.getParent();
            const isLoop = Node.isCallExpression(call) && /(?:\.map|Array\.from)$/.test(call.getExpression().getText());
            if (isLoop && (Node.isArrowFunction(callback) || Node.isFunctionExpression(callback))) {
                const index = callback.getParameters()[1]?.getNameNode();
                if (index && Node.isIdentifier(index)) edits.insert(thumb.getTagNameNode().getEnd(), ` index={${index.getText()}}`);
                else edits.insert(thumb.getTagNameNode().getEnd(), ` /* ${addTodo(thumb, 'give each thumb its `index`', 'Slider')} */`);
                continue;
            }
            const parent = node.getParent()!;
            siblings.set(parent, [...(siblings.get(parent) ?? []), thumb]);
        }
        for (const group of siblings.values()) {
            if (group.length > 1) group.forEach((thumb, index) => edits.insert(thumb.getTagNameNode().getEnd(), ` index={${index}}`));
        }
    }

    function renameText(text: string): string {
        return replaceTextIn(text, isBlocked).text;
    }

    /** CSS variables and state values inside class names and styles. */
    function replaceText() {
        for (const { start, end, text } of replaceTextIn(before, isBlocked).matches) edits.replace(start, end, text);
        const seen = new Set<Node>();
        for (const match of before.matchAll(MANUAL_TEXT)) {
            const node = source.getDescendantAtPos(match.index);
            const statement = node?.getAncestors().find((ancestor) => ancestor.getParent() === source);
            if (!statement || seen.has(statement)) continue;
            seen.add(statement);
            edits.insert(statement.getStart(), `// ${addTodo(node!, `\`${match[0]}\` is only on Radix elements; target the Rad UI part instead`, null)}\n`);
        }
    }

    function replaceImports() {
        for (const declaration of file.radixImports) {
            const lines = [rewriteImport(declaration, isBlocked, extra)];
            const isUmbrella = declaration.getModuleSpecifierValue() === 'radix-ui' && Boolean(declaration.getNamespaceImport());
            if (isUmbrella && umbrellaImports.size > 0) {
                const quote = declaration.getModuleSpecifier().getText()[0];
                const semicolon = declaration.getText().endsWith(';') ? ';' : '';
                const name = declaration.getNamespaceImport()!.getText();
                const staysOnRadix = file.usages().usages.some(({ node, primitive }) => node.getText().startsWith(`${name}.`) && isBlocked(primitive));
                lines[0] = [
                    ...(staysOnRadix ? [declaration.getText()] : []),
                    ...[...umbrellaImports].map(([primitive, local]) => {
                        const names = [...(extra.get(primitive) ?? [])];
                        const clause = isSingle(primitive) ? [local, ...(names.length > 0 ? [`{ ${names.join(', ')} }`] : [])].join(', ') : `* as ${local}`;
                        return `import ${clause} from ${quote}@radui/ui/${PRIMITIVES[primitive].component}${quote}${semicolon}`;
                    })
                ].join('\n');
            }
            if (lines[0] === null) continue;
            if (lines[0] === '') {
                const end = declaration.getEnd();
                edits.replace(declaration.getStart(), before[end] === '\n' ? end + 1 : end, '');
            } else if (lines[0] !== declaration.getText()) {
                edits.replace(declaration.getStart(), declaration.getEnd(), lines[0]);
            }
        }
    }
};

type TextMatch = { start: number; end: number; text: string };

/** Applies the text rules for the primitives that are being moved. */
export const replaceTextIn = (source: string, isBlocked: (primitive: string) => boolean): { text: string; matches: TextMatch[] } => {
    const edits = new Edits();
    const matches: TextMatch[] = [];
    for (const { pattern, replace, primitive } of TEXT_RULES) {
        for (const match of source.matchAll(pattern)) {
            const owner = primitive(match);
            if (owner !== 'Popper' && isBlocked(owner)) continue;
            const edit = { start: match.index, end: match.index + match[0].length, text: replace(match) };
            matches.push(edit);
            edits.replace(edit.start, edit.end, edit.text);
        }
    }
    return { text: edits.apply(source), matches };
};
