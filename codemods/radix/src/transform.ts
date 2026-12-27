import { JsxAttribute, JsxOpeningElement, JsxSelfClosingElement, Node, SyntaxKind } from 'ts-morph';
import { Analysis, componentFunction, FileAnalysis, topLevelValues, ownProps, Resolved } from './analyze.ts';
import { Edits } from './edits.ts';
import { ExtraImports, isSingle, rewriteImport, typeText } from './imports.ts';
import { DefaultProp, MANUAL_TEXT, Orientation, Part, partName, PRIMITIVES, Style, TEXT_RULES } from './mapping.ts';
import { staticAttribute, VALUE_TRANSFORMS } from './values.ts';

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
    const { usages } = file.usages();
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
    narrowChildren();
    alignSelects();
    numberThumbs();
    replaceText();
    replaceImports();

    return { file: file.path, before, after: edits.size > 0 ? edits.apply(before) : before, todos, dropped };

    /** Part names, types and parts that are plain elements, wherever the file refers to them. */
    function renameReferences() {
        for (const { node, primitive, member, nameNode } of usages) {
            if (isBlocked(primitive)) continue;
            const isMember = node === nameNode;
            const namespace = isMember ? null : node.getText().slice(0, node.getText().lastIndexOf('.')).trim();
            const umbrella = !isMember && namespace!.includes('.') ? umbrellaName(primitive) : null;
            const local = umbrella ?? namespace;
            const target = PRIMITIVES[primitive].parts[partName(primitive, member)]?.target;
            const parent = node.getParent();

            if (!target) {
                if (isMember && PRIMITIVES[primitive].types[member]) continue;
                const text = typeText(primitive, member, {
                    namespace: local,
                    part: (name) => partReference(primitive, name, local)
                }, reactName);
                // `useState<(A | B)>` needs no parentheses, `(A | B)[]` does.
                const isArgument = Node.isTypeReference(parent) && [SyntaxKind.TypeReference, SyntaxKind.CallExpression, SyntaxKind.PropertySignature, SyntaxKind.Parameter, SyntaxKind.VariableDeclaration, SyntaxKind.TypeAliasDeclaration].includes(parent.getParent()!.getKind());
                if (text) edits.replace(node.getStart(), node.getEnd(), isArgument ? text.replace(/^\((.*)\)$/, '$1') : text);
                continue;
            }
            if (primitive === 'Select' && partName(primitive, member) === 'Trigger' && Node.isTypeQuery(parent) && isPicked(parent)) {
                // Rad UI's Trigger accepts any prop, which `Pick` would turn into required ones.
                edits.replace(parent.getStart(), parent.getEnd(), '"button"');
            } else if (target.kind === 'element') {
                replaceWithElement(node, target.tag);
            } else if (isMember) {
                continue;
            } else if (target.kind === 'self') {
                edits.replace(node.getStart(), node.getEnd(), local!);
            } else if (target.kind === 'named') {
                edits.replace(node.getStart(), node.getEnd(), namedImport(primitive, target.name));
            } else if (umbrella) {
                edits.replace(node.getStart(), node.getEnd(), `${umbrella}.${target.name}`);
            } else if (target.name !== member) {
                edits.replace(nameNode.getStart(), nameNode.getEnd(), target.name);
            }
        }
    }

    /** Imports `name` next to the component. Under another name when the file already has one like it. */
    function namedImport(primitive: string, name: string, preferred = name): string {
        const isTaken = topLevelValues(source).some(([declared]) => declared === preferred)
            || source.getImportDeclarations().some((entry) => !file.radixImports.includes(entry)
                && entry.getNamedImports().some((item) => (item.getAliasNode()?.getText() ?? item.getName()) === preferred));
        const local = isTaken ? preferred.replace(/^(use)?/, '$1Rad') : preferred;
        if (!extra.has(primitive)) extra.set(primitive, new Set());
        extra.get(primitive)!.add(local === name ? name : `${name} as ${local}`);
        return local;
    }

    function partReference(primitive: string, part: string, namespace: string | null): string {
        const { target } = PRIMITIVES[primitive].parts[part];
        if (namespace) return target.kind === 'part' ? `${namespace}.${target.name}` : namespace;
        // `import { DialogContent as Content }`: the part goes by its local name, or needs an import.
        const local = [...file.bindings].find(([, binding]) => binding.kind === 'member' && binding.primitive === primitive && partName(primitive, binding.member) === part)?.[0];
        return local ?? namedImport(primitive, target.kind === 'part' ? target.name : 'default', `${primitive}${part}`);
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
        const written = new Set<string>();
        for (const attribute of element.getAttributes()) {
            if (Node.isJsxAttribute(attribute)) transformAttribute(element, attribute, resolved, part, written);
        }
        if (resolved.wrapper) return;
        if (part.addClass) addClass(element, part.addClass, resolved.primitive);
        addDefaults(element, part, resolved.primitive, written);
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

    function transformAttribute(element: JsxOpening, attribute: JsxAttribute, { primitive, wrapper }: Resolved, part: Part, written: Set<string>) {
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
        } else if (rule.kind === 'warn') {
            commentAt(attribute, rule.message, primitive, true);
        } else {
            VALUE_TRANSFORMS[rule.transform]({
                element,
                attribute,
                edits,
                typescript,
                written,
                remove: () => removeAttribute(attribute),
                todo: (message) => commentAt(attribute, message, primitive, false),
                warn: (message) => commentAt(attribute, message, primitive, true)
            });
        }
    }

    function dropClasses(attribute: JsxAttribute, pattern: RegExp) {
        for (const literal of stringsIn(attribute)) {
            const classes = literal.getLiteralText().split(/\s+/);
            const kept = classes.filter((entry) => !pattern.test(entry));
            if (kept.length === classes.length) continue;
            // The variables in what's kept still need their new names, and this edit covers that text.
            edits.replace(literal.getStart() + 1, literal.getEnd() - 1, renameText(kept.join(' ')));
        }
    }

    function addClass(element: JsxOpening, { name, message }: NonNullable<Part['addClass']>, primitive: string) {
        const className = element.getAttribute('className');
        const literal = className && stringsIn(className)[0];
        if (!analysis.workspace.usesTailwind(file.path)) {
            edits.insert(element.getTagNameNode().getEnd(), ` /* ${addTodo(element, message, primitive)} */`);
        } else if (literal) {
            edits.insert(literal.getStart() + 1, `${name}${literal.getLiteralText() ? ' ' : ''}`);
        } else if (!className) {
            edits.insert(element.getTagNameNode().getEnd(), ` className="${name}"`);
        } else {
            edits.insert(element.getTagNameNode().getEnd(), ` /* ${addTodo(element, `add the class \`${name}\`: Radix takes this out of the page while it's hidden`, primitive)} */`);
        }
    }

    /** Writes out the Radix defaults that Rad UI doesn't share. Before the other props, so a spread still wins. */
    function addDefaults(element: JsxOpening, part: Part, primitive: string, written: Set<string>) {
        const present = new Set([...written, ...element.getAttributes().flatMap((attribute) => {
            if (!Node.isJsxAttribute(attribute)) return [];
            const name = attribute.getNameNode().getText();
            const rule = part.props?.[name];
            return rule?.kind === 'rename' ? [name, rule.to] : [name];
        })]);
        const missing = (entry: DefaultProp) => !present.has(entry.name) && !entry.unless?.some((name) => present.has(name));
        const text = (part.defaults ?? []).filter(missing)
            .map(({ name, value }) => value === undefined ? name : `${name}=${value.startsWith('"') ? value : `{${value}}`}`);
        const ownStyle = typeof part.style === 'function' ? part.style(orientationOf(element)) : part.style;
        const style = ownStyle && addStyle(element, ownStyle, primitive);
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

    function orientationOf(element: JsxOpening): Orientation {
        const attribute = element.getAttribute('orientation');
        if (!attribute || !Node.isJsxAttribute(attribute)) {
            const spread = element.getAttributes().find(Node.isJsxSpreadAttribute);
            const text = spread && addTodo(element, 'this positions a vertical scrollbar; if `orientation` can be horizontal here, use `left: 0` instead of `top: 0` for it', 'ScrollArea');
            if (text) edits.insert(element.getTagNameNode().getEnd(), ` /* ${text} */`);
            return null;
        }
        const value = staticAttribute(element, 'orientation');
        const initializer = attribute.getInitializer();
        const expression = Node.isJsxExpression(initializer) ? initializer.getExpression() : undefined;
        return value ? { value } : expression ? { expression: Node.isIdentifier(expression) || Node.isPropertyAccessExpression(expression) ? expression.getText() : `(${expression.getText()})` } : null;
    }

    function addStyle(element: JsxOpening, style: Style, primitive: string): string | null {
        const properties = Object.entries(style).map(([name, value]) => `${name}: ${typeof value === 'number' ? value : `"${value}"`}`).join(', ');
        const attribute = element.getAttribute('style');
        if (!attribute || !Node.isJsxAttribute(attribute)) return `style={{ ${properties} }}`;
        const object = attribute.getFirstDescendantByKind(SyntaxKind.ObjectLiteralExpression);
        if (object) edits.insert(object.getStart() + 1, ` ${properties},`);
        else commentAt(attribute, `this part needs \`${properties}\` in its styles`, primitive, true);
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

    /**
     * `({ children, ...props }: ComponentProps<typeof Dialog>)` that renders `children` itself: Rad UI's
     * type also allows a function there, so leave that out for this component.
     */
    function narrowChildren() {
        for (const [, value] of topLevelValues(source)) {
            const parameter = componentFunction(value)?.getParameters()[0];
            const pattern = parameter?.getNameNode();
            const type = parameter?.getTypeNode();
            if (!type || !pattern || !Node.isObjectBindingPattern(pattern)) continue;
            if (!pattern.getElements().some((element) => (element.getPropertyNameNode() ?? element.getNameNode()).getText() === 'children')) continue;
            if (ownProps(source, value, type).has('children')) continue;
            if (!mentionsRootType(type, new Set())) continue;
            const text = '{ children?: React.ReactNode }'.replace('React', reactName);
            edits.insert(type.getEnd(), ` & ${text}`);
        }
    }

    /** Follows the file's own aliases and interfaces: `interface CommandDialogProps extends DialogProps {}`. */
    function mentionsRootType(type: Node, seen: Set<Node>): boolean {
        if (seen.has(type)) return false;
        seen.add(type);
        return [type, ...type.getDescendants()].some((node) => {
            if (isRootType(node)) return true;
            const name = Node.isTypeReference(node) ? node.getTypeName().getText() : Node.isExpressionWithTypeArguments(node) ? node.getExpression().getText() : null;
            const declared = name && (source.getTypeAlias(name) ?? source.getInterface(name));
            return declared ? mentionsRootType(declared, seen) : false;
        });
    }

    function isRootType(node: Node): boolean {
        const takesFunction = (primitive: string) => PRIMITIVES[primitive]?.functionChildren && !isBlocked(primitive);
        if (Node.isTypeQuery(node)) {
            const resolved = analysis.resolve(file, node.getExprName());
            return Boolean(resolved && resolved.part === 'Root' && takesFunction(resolved.primitive) && !resolved.wrapper?.own.has('children'));
        }
        const name = Node.isTypeReference(node) ? node.getTypeName() : Node.isExpressionWithTypeArguments(node) ? node.getExpression() : null;
        if (!name) return false;
        const usage = usages.find((entry) => entry.node === name);
        return Boolean(usage && takesFunction(usage.primitive) && usage.member === `${usage.primitive}Props`);
    }

    /**
     * Radix opens a Select over its trigger unless Content says `position="popper"`. In Rad UI the
     * Root decides, so carry the choice over from the Content in the same file.
     */
    function alignSelects() {
        if (isBlocked('Select')) return;
        const parts = file.jsxElements().map((element) => ({ element, resolved: analysis.resolve(file, element.getTagNameNode()) }))
            .filter(({ resolved }) => resolved?.primitive === 'Select');
        const contents = parts.filter(({ resolved }) => resolved!.part === 'Content');
        const roots = parts.filter(({ resolved }) => resolved!.part === 'Root');
        const direct = contents.filter(({ resolved }) => !resolved!.wrapper);
        const isOver = direct.map(({ element }) => selectPosition(element) !== 'popper');
        if (direct.length > 0 && isOver.every(Boolean)) {
            for (const { element, resolved } of roots) {
                if (!resolved!.wrapper && !element.getAttribute('alignItemWithTrigger')) edits.insert(element.getTagNameNode().getEnd(), ' alignItemWithTrigger');
            }
        }
        // Radix makes a list that opens over the trigger at least as wide as the trigger.
        direct.forEach(({ element }, index) => {
            if (!isOver[index]) return;
            const style = addStyle(element, { minWidth: 'var(--rad-ui-floating-reference-width)' }, 'Select');
            if (style) edits.insert(element.getTagNameNode().getEnd(), ` ${style}`);
        });
        // A use of the project's own SelectContent that picks a position by itself.
        for (const { element, resolved } of contents) {
            const position = resolved!.wrapper && staticAttribute(element, 'position');
            if (!position) continue;
            const root = roots.find((entry) => Node.isJsxOpeningElement(entry.element) && element.getAncestors().includes(entry.element.getParent()));
            if (root && !root.element.getAttribute('alignItemWithTrigger')) {
                edits.insert(root.element.getTagNameNode().getEnd(), position === 'popper' ? ' alignItemWithTrigger={false}' : ' alignItemWithTrigger');
            }
        }
    }

    /** `position` on a Content: written out, or the default of the component around it. Null when it can't be told. */
    function selectPosition(element: JsxOpening): string | null {
        const attribute = element.getAttribute('position');
        if (attribute && Node.isJsxAttribute(attribute)) {
            const fixed = staticAttribute(element, 'position');
            if (fixed) return fixed;
        }
        for (const ancestor of element.getAncestors()) {
            const pattern = componentFunction(ancestor)?.getParameters()[0]?.getNameNode();
            if (!pattern || !Node.isObjectBindingPattern(pattern)) continue;
            const initializer = pattern.getElements().find((entry) => entry.getName() === 'position')?.getInitializer();
            if (Node.isStringLiteral(initializer)) return initializer.getLiteralValue();
        }
        return attribute ? 'popper' : 'item-aligned';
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
        const sized = new Set<Node>();
        for (const thumb of thumbs) sizeThumb(thumb, sized);
        for (const group of siblings.values()) {
            if (group.length > 1) group.forEach((thumb, index) => edits.insert(thumb.getTagNameNode().getEnd(), ` index={${index}}`));
        }
    }

    /** Radix measures the thumb; Rad UI is told its size. Read it off a `size-4` or `w-4` class. */
    function sizeThumb(thumb: JsxOpening, sized: Set<Node>) {
        const className = thumb.getAttribute('className');
        const root = thumb.getAncestors().filter(Node.isJsxElement).map((ancestor) => ancestor.getOpeningElement())
            .find((element) => {
                const resolved = analysis.resolve(file, element.getTagNameNode());
                return resolved?.primitive === 'Slider' && resolved.part === 'Root' && !resolved.wrapper;
            });
        const target = root?.getAttribute('className');
        if (!className || !root || !target || sized.has(root) || target.getText().includes('--rad-slider-thumb-size')) return;
        const size = stringsIn(className).map((literal) => literal.getLiteralText().match(/(?:^|\s)(?:size|w)-(\d+(?:\.5)?)(?=\s|$)/)?.[1]).find(Boolean);
        const literal = stringsIn(target)[0];
        if (!size || !literal) return;
        sized.add(root);
        edits.insert(literal.getStart() + 1, `[--rad-slider-thumb-size:${Number(size) / 4}rem] `);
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
                const staysOnRadix = usages.some(({ node, primitive }) => node.getText().startsWith(`${name}.`) && isBlocked(primitive));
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

const isPicked = (type: Node) => type.getAncestors().some((ancestor) => Node.isTypeReference(ancestor) && ancestor.getTypeName().getText() === 'Pick');

const stringsIn = (node: Node) => [
    ...node.getDescendantsOfKind(SyntaxKind.StringLiteral),
    ...node.getDescendantsOfKind(SyntaxKind.NoSubstitutionTemplateLiteral)
];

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
