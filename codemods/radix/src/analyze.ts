import {
    ArrowFunction, FunctionDeclaration, FunctionExpression, ImportDeclaration, JsxOpeningElement, JsxSelfClosingElement, Node, Project, SourceFile, SyntaxKind
} from 'ts-morph';
import { NO_EQUIVALENT, partName, PRIMITIVES, primitiveFromPackage } from './mapping.ts';
import type { Workspace } from './workspace.ts';

/** What a local name imported from Radix stands for. */
export type RadixBinding =
    /** `import * as X from '@radix-ui/react-dialog'` or `import { Dialog as X } from 'radix-ui'` */
    | { kind: 'namespace'; primitive: string }
    /** `import * as Radix from 'radix-ui'` */
    | { kind: 'umbrella' }
    /** `import { DialogContent as X } from '@radix-ui/react-dialog'` */
    | { kind: 'member'; primitive: string; member: string };

/** A project component that passes its props on to a Radix part, such as shadcn/ui's `DialogContent`. */
export type Wrapper = {
    primitive: string;
    part: string;
    /** Props the component takes out before spreading the rest. */
    destructured: Set<string>;
    /** Props the component declares itself. They are its own API, whatever they're called. */
    own: Set<string>;
};

/** What a JSX tag renders, seen through imports and wrappers. */
export type Resolved = { primitive: string; part: string; wrapper: Wrapper | null };

export type Usage = { node: Node; primitive: string; member: string; nameNode: Node };

export type Blocker = { primitive: string; file: string; line: number; reason: string };

type JsxOpening = JsxOpeningElement | JsxSelfClosingElement;

const IMPORT_TEXT = /(?:from|import|require\(|import\()\s*["']([^"']+)["']/g;
export const RADIX_TEXT = /["'](?:@radix-ui\/react-[a-z-]+|radix-ui(?:\/[a-z-]+)?)["']/;

export class FileAnalysis {
    readonly bindings = new Map<string, RadixBinding>();
    readonly radixImports: ImportDeclaration[] = [];
    readonly wrappers = new Map<string, Wrapper>();
    private readonly shadowed = new Set<string>();

    constructor(readonly source: SourceFile, readonly path: string) {
        for (const declaration of source.getImportDeclarations()) this.readImport(declaration);
        // Names declared inside functions can hide an import; collect them once so the check is cheap.
        for (const kind of [SyntaxKind.Parameter, SyntaxKind.VariableDeclaration, SyntaxKind.BindingElement, SyntaxKind.FunctionDeclaration] as const) {
            for (const node of source.getDescendantsOfKind(kind)) {
                const name = (node as { getNameNode(): Node | undefined }).getNameNode();
                if (name && Node.isIdentifier(name) && !isTopLevel(node)) this.shadowed.add(name.getText());
            }
        }
    }

    private readImport(declaration: ImportDeclaration) {
        const specifier = declaration.getModuleSpecifierValue();
        const single = primitiveFromPackage(specifier);
        if (!single && specifier !== 'radix-ui') return;
        this.radixImports.push(declaration);
        const namespace = declaration.getNamespaceImport() ?? declaration.getDefaultImport();
        if (namespace) {
            this.bindings.set(namespace.getText(), single ? { kind: 'namespace', primitive: single } : { kind: 'umbrella' });
        }
        for (const named of declaration.getNamedImports()) {
            const local = named.getAliasNode()?.getText() ?? named.getName();
            this.bindings.set(local, single
                ? { kind: 'member', primitive: single, member: named.getName() }
                : { kind: 'namespace', primitive: named.getName() });
        }
    }

    /** True when `identifier` refers to the module-level binding of that name. */
    isModuleReference(identifier: Node): boolean {
        const name = identifier.getText();
        if (!this.shadowed.has(name)) return true;
        for (const ancestor of identifier.getAncestors()) {
            if (Node.isFunctionLikeDeclaration(ancestor)) {
                if (ancestor.getParameters().some((parameter) => bindsName(parameter.getNameNode(), name))) return false;
            }
            if (Node.isBlock(ancestor)) {
                const declares = ancestor.getStatements().some((statement) => (Node.isVariableStatement(statement)
                    && statement.getDeclarations().some((entry) => bindsName(entry.getNameNode(), name)))
                    || (Node.isFunctionDeclaration(statement) && statement.getName() === name));
                if (declares) return false;
            }
        }
        return true;
    }

    /** Every reference to something from Radix, with the member it uses. */
    usages(): { usages: Usage[]; opaque: Array<{ node: Node; primitive: string | null }> } {
        const usages: Usage[] = [];
        const opaque: Array<{ node: Node; primitive: string | null }> = [];
        for (const identifier of this.source.getDescendantsOfKind(SyntaxKind.Identifier)) {
            const binding = this.bindings.get(identifier.getText());
            if (!binding || identifier.getFirstAncestorByKind(SyntaxKind.ImportDeclaration)) continue;
            if (isPropertyName(identifier) || !this.isModuleReference(identifier)) continue;
            if (binding.kind === 'member') {
                usages.push({ node: identifier, primitive: binding.primitive, member: binding.member, nameNode: identifier });
                continue;
            }
            let access = accessOf(identifier);
            let primitive = binding.kind === 'namespace' ? binding.primitive : null;
            if (binding.kind === 'umbrella' && access) {
                primitive = access.name.getText();
                access = accessOf(access.node);
            }
            if (!access || !primitive) opaque.push({ node: identifier, primitive });
            else usages.push({ node: access.node, primitive, member: access.name.getText(), nameNode: access.name });
        }
        return { usages, opaque };
    }

    jsxElements(): JsxOpening[] {
        return [
            ...this.source.getDescendantsOfKind(SyntaxKind.JsxOpeningElement),
            ...this.source.getDescendantsOfKind(SyntaxKind.JsxSelfClosingElement)
        ];
    }
}

/** The analysed project: which files matter, what their components wrap, and what can't be moved. */
export class Analysis {
    readonly files = new Map<string, FileAnalysis>();
    readonly blockers: Blocker[] = [];
    /** Primitives without an equivalent, with the files that import them. */
    readonly unsupported = new Map<string, Set<string>>();
    /** Primitives imported anywhere in the project. */
    readonly used = new Map<string, Set<string>>();
    private readonly project = new Project({ skipAddingFilesFromTsConfig: true, compilerOptions: { allowJs: true, jsx: 1 } });

    constructor(readonly workspace: Workspace) {
        this.discover();
        this.findBlockers();
    }

    isBlocked(primitive: string) {
        return !PRIMITIVES[primitive] || this.blockers.some((blocker) => blocker.primitive === primitive);
    }

    /** True when no file of the package defines the animation, so its keyframes come from a Tailwind plugin. */
    usesLibraryKeyframes(file: string, animation: string): boolean {
        const owner = this.workspace.packageOf(file);
        const definition = new RegExp(`@keyframes\\s+${animation}\\b|["']${animation}["']\\s*:\\s*\\{`);
        return ![...this.workspace.styles, ...this.workspace.scripts]
            .some((candidate) => this.workspace.packageOf(candidate) === owner && definition.test(this.workspace.read(candidate)));
    }

    private open(file: string): FileAnalysis {
        let analysis = this.files.get(file);
        if (!analysis) {
            analysis = new FileAnalysis(this.project.createSourceFile(file, this.workspace.read(file), { overwrite: true }), file);
            this.files.set(file, analysis);
        }
        return analysis;
    }

    /** Reads the files that import Radix, then the files that import their wrappers, until nothing new turns up. */
    private discover() {
        const importers = new Map<string, Set<string>>();
        const queue: string[] = [];
        for (const file of this.workspace.scripts) {
            const text = this.workspace.read(file);
            if (RADIX_TEXT.test(text)) queue.push(file);
            for (const [, specifier] of text.matchAll(IMPORT_TEXT)) {
                const target = this.workspace.resolve(file, specifier);
                if (!target) continue;
                if (!importers.has(target)) importers.set(target, new Set());
                importers.get(target)!.add(file);
            }
        }
        const visits = new Map<string, number>();
        while (queue.length > 0) {
            const file = queue.shift()!;
            // A wrapper of a wrapper needs another look once the inner one is known; cycles must still end.
            const count = (visits.get(file) ?? 0) + 1;
            visits.set(file, count);
            if (count > 8) continue;
            const analysis = this.open(file);
            const changed = this.findWrappers(analysis);
            const reExports = analysis.source.getExportDeclarations().some((entry) => entry.getModuleSpecifierValue());
            if (changed || (reExports && count === 1)) {
                for (const importer of importers.get(file) ?? []) if (!queue.includes(importer)) queue.push(importer);
            }
        }
    }

    /** Finds the components in a file that hand their props to a Radix part. True when it found new ones. */
    private findWrappers(analysis: FileAnalysis): boolean {
        const before = analysis.wrappers.size;
        // Twice, so a component can wrap one declared below it.
        for (let pass = 0; pass < 2; pass++) {
            for (const [name, initializer] of topLevelValues(analysis.source)) {
                if (analysis.wrappers.has(name)) continue;
                const wrapper = this.readWrapper(analysis, initializer);
                if (wrapper) analysis.wrappers.set(name, wrapper);
            }
        }
        return analysis.wrappers.size !== before;
    }

    private readWrapper(analysis: FileAnalysis, value: Node): Wrapper | null {
        if (Node.isIdentifier(value) || Node.isPropertyAccessExpression(value)) {
            const target = this.resolve(analysis, value);
            if (!target) return null;
            return target.wrapper ?? { ...target, destructured: new Set(), own: new Set() };
        }
        const component = componentFunction(value);
        const parameter = component?.getParameters()[0];
        if (!component || !parameter) return null;

        const destructured = new Set<string>();
        const nameNode = parameter.getNameNode();
        let rest: string | null = null;
        if (Node.isIdentifier(nameNode)) {
            rest = nameNode.getText();
        } else if (Node.isObjectBindingPattern(nameNode)) {
            for (const element of nameNode.getElements()) {
                if (element.getDotDotDotToken()) rest = element.getName();
                else destructured.add(element.getPropertyNameNode()?.getText() ?? element.getName());
            }
        }
        if (!rest) return null;

        const elements = [
            ...component.getDescendantsOfKind(SyntaxKind.JsxOpeningElement),
            ...component.getDescendantsOfKind(SyntaxKind.JsxSelfClosingElement)
        ];
        for (const element of elements) {
            const spreads = element.getAttributes().some((attribute) => Node.isJsxSpreadAttribute(attribute) && attribute.getExpression().getText() === rest);
            if (!spreads) continue;
            const target = this.resolve(analysis, element.getTagNameNode());
            if (!target) return null;
            const own = ownProps(analysis.source, value, parameter.getTypeNode());
            return {
                primitive: target.primitive,
                part: target.part,
                destructured: new Set([...destructured, ...(target.wrapper?.destructured ?? [])]),
                own: new Set([...own, ...(target.wrapper?.own ?? [])])
            };
        }
        return null;
    }

    /** What a tag name or expression refers to, when that is a Radix part or a component wrapping one. */
    resolve(analysis: FileAnalysis, node: Node): Resolved | null {
        const chain = nameChain(node);
        if (!chain) return null;
        const [head, ...members] = chain;
        if (!analysis.isModuleReference(head)) return null;
        const name = head.getText();

        const binding = analysis.bindings.get(name);
        if (binding) {
            const path = members.map((member) => member.getText());
            if (binding.kind === 'member') return path.length === 0 ? toPart(binding.primitive, binding.member) : null;
            if (binding.kind === 'umbrella') return path.length === 2 ? toPart(path[0], path[1]) : null;
            return path.length === 1 ? toPart(binding.primitive, path[0]) : null;
        }

        if (members.length === 0) {
            const local = analysis.wrappers.get(name);
            if (local) return { primitive: local.primitive, part: local.part, wrapper: local };
        }

        for (const declaration of analysis.source.getImportDeclarations()) {
            const file = () => this.workspace.resolve(analysis.path, declaration.getModuleSpecifierValue());
            let exported: string | null = null;
            const named = declaration.getNamedImports().find((entry) => (entry.getAliasNode()?.getText() ?? entry.getName()) === name);
            if (named && members.length === 0) exported = named.getName();
            else if (declaration.getDefaultImport()?.getText() === name && members.length === 0) exported = 'default';
            else if (declaration.getNamespaceImport()?.getText() === name && members.length === 1) exported = members[0].getText();
            if (!exported) continue;
            const target = file();
            const wrapper = target ? this.lookup(target, exported, new Set()) : null;
            return wrapper ? { primitive: wrapper.primitive, part: wrapper.part, wrapper } : null;
        }
        return null;
    }

    /** The wrapper a module exports under `name`, followed through re-exports. */
    private lookup(file: string, name: string, seen: Set<string>): Wrapper | null {
        const key = `${file}#${name}`;
        const analysis = this.files.get(file);
        if (!analysis || seen.has(key)) return null;
        seen.add(key);
        for (const declaration of analysis.source.getExportDeclarations()) {
            const specifier = declaration.getModuleSpecifierValue();
            const target = specifier ? this.workspace.resolve(file, specifier) : null;
            const entry = declaration.getNamedExports().find((item) => (item.getAliasNode()?.getText() ?? item.getName()) === name);
            if (entry) return specifier ? (target ? this.lookup(target, entry.getName(), seen) : null) : this.localExport(analysis, entry.getName());
            if (declaration.isNamespaceExport() && target) {
                const found = this.lookup(target, name, seen);
                if (found) return found;
            }
        }
        if (name === 'default') {
            const assignment = analysis.source.getExportAssignment((entry) => !entry.isExportEquals());
            const expression = assignment?.getExpression();
            if (expression && Node.isIdentifier(expression)) return analysis.wrappers.get(expression.getText()) ?? null;
            const declared = analysis.source.getFunctions().find((entry) => entry.isDefaultExport())?.getName();
            return declared ? analysis.wrappers.get(declared) ?? null : null;
        }
        return analysis.wrappers.get(name) ?? null;
    }

    private localExport(analysis: FileAnalysis, name: string): Wrapper | null {
        const own = analysis.wrappers.get(name);
        if (own) return own;
        // `import { X } from './x'; export { X }`
        for (const declaration of analysis.source.getImportDeclarations()) {
            const named = declaration.getNamedImports().find((entry) => (entry.getAliasNode()?.getText() ?? entry.getName()) === name);
            const target = named && this.workspace.resolve(analysis.path, declaration.getModuleSpecifierValue());
            if (named && target) return this.lookup(target, named.getName(), new Set());
        }
        return null;
    }

    private block(primitive: string, analysis: FileAnalysis, node: Node, reason: string) {
        this.blockers.push({ primitive, file: analysis.path, line: node.getStartLineNumber(), reason });
    }

    /**
     * A Radix part can't talk to a Rad UI Root, so one use that can't be moved keeps its whole
     * primitive on Radix, everywhere.
     */
    private findBlockers() {
        for (const analysis of this.files.values()) {
            const note = (primitive: string) => {
                const target = PRIMITIVES[primitive] ? this.used : this.unsupported;
                if (!target.has(primitive)) target.set(primitive, new Set());
                target.get(primitive)!.add(analysis.path);
            };
            for (const binding of analysis.bindings.values()) if (binding.kind !== 'umbrella') note(binding.primitive);

            const { usages, opaque } = analysis.usages();
            for (const { primitive } of usages) note(primitive);
            for (const { node, primitive } of opaque) {
                const reason = 'the namespace is passed around as a value, so its parts can\'t be followed';
                if (primitive) this.block(primitive, analysis, node, reason);
                else for (const name of Object.keys(PRIMITIVES)) this.block(name, analysis, node, reason);
            }
            for (const { primitive, member, node } of usages) {
                if (PRIMITIVES[primitive] && !isKnownMember(primitive, member)) this.block(primitive, analysis, node, `Rad UI has nothing for \`${member}\``);
            }
            for (const [name, binding] of analysis.bindings) {
                if (binding.kind !== 'member' || !PRIMITIVES[binding.primitive] || isKnownMember(binding.primitive, binding.member)) continue;
                const reason = `Rad UI has nothing for \`${binding.member}\``;
                if (!this.blockers.some((entry) => entry.primitive === binding.primitive && entry.file === analysis.path && entry.reason === reason)) {
                    this.block(binding.primitive, analysis, analysis.radixImports[0], `${reason} (imported as \`${name}\`)`);
                }
            }
            for (const declaration of analysis.source.getExportDeclarations()) {
                const specifier = declaration.getModuleSpecifierValue() ?? '';
                const primitive = primitiveFromPackage(specifier);
                if (primitive && PRIMITIVES[primitive]) {
                    note(primitive);
                    this.block(primitive, analysis, declaration, 'it is re-exported straight from Radix');
                } else if (specifier === 'radix-ui') {
                    for (const entry of declaration.getNamedExports()) {
                        if (PRIMITIVES[entry.getName()]) this.block(entry.getName(), analysis, declaration, 'it is re-exported straight from Radix');
                    }
                }
            }
            for (const call of analysis.source.getDescendantsOfKind(SyntaxKind.CallExpression)) {
                const argument = call.getArguments()[0];
                if (!argument || !Node.isStringLiteral(argument)) continue;
                const primitive = primitiveFromPackage(argument.getLiteralValue());
                if (primitive && PRIMITIVES[primitive]) {
                    note(primitive);
                    this.block(primitive, analysis, call, `\`${call.getExpression().getText()}()\` loads it at runtime`);
                }
            }
        }
    }
}

const toPart = (primitive: string, member: string): Resolved | null => {
    if (!PRIMITIVES[primitive]) return null;
    const part = partName(primitive, member);
    return PRIMITIVES[primitive].parts[part] ? { primitive, part, wrapper: null } : null;
};

export const typePart = (primitive: string, member: string): string | null => {
    if (!member.endsWith('Props')) return null;
    const part = partName(primitive, member.slice(0, -'Props'.length));
    return PRIMITIVES[primitive].parts[part] ? part : null;
};

const isKnownMember = (primitive: string, member: string) => Boolean(PRIMITIVES[primitive].parts[partName(primitive, member)]
    || PRIMITIVES[primitive].types[member] || PRIMITIVES[primitive].inlineTypes?.[member] || typePart(primitive, member));

export const reasonUnsupported = (primitive: string) => NO_EQUIVALENT[primitive] ?? 'not known to this tool';

const isTopLevel = (node: Node) => !node.getFirstAncestor((ancestor) => Node.isBlock(ancestor) || Node.isFunctionLikeDeclaration(ancestor));

const bindsName = (node: Node, name: string): boolean => {
    if (Node.isIdentifier(node)) return node.getText() === name;
    if (Node.isObjectBindingPattern(node) || Node.isArrayBindingPattern(node)) {
        return node.getElements().some((element) => Node.isBindingElement(element) && bindsName(element.getNameNode(), name));
    }
    return false;
};

/** `X` in `foo.X`, `{ X: 1 }` or `<div X="">`: a name, not a reference. */
const isPropertyName = (identifier: Node) => {
    const parent = identifier.getParent();
    if (Node.isPropertyAccessExpression(parent)) return parent.getNameNode() === identifier;
    if (Node.isQualifiedName(parent)) return parent.getRight() === identifier;
    if (Node.isPropertyAssignment(parent) || Node.isPropertySignature(parent) || Node.isJsxAttribute(parent)) return parent.getNameNode() === identifier;
    return false;
};

/** `X.Y` around the reference `X`, as a value, a JSX tag or a type. */
const accessOf = (node: Node): { node: Node; name: Node } | null => {
    const parent = node.getParent();
    if (Node.isPropertyAccessExpression(parent) && parent.getExpression() === node) return { node: parent, name: parent.getNameNode() };
    if (Node.isQualifiedName(parent) && parent.getLeft() === node) return { node: parent, name: parent.getRight() };
    return null;
};

/** `A.B.C` as its identifiers. */
const nameChain = (node: Node): Node[] | null => {
    if (Node.isIdentifier(node)) return [node];
    if (Node.isPropertyAccessExpression(node)) {
        const head = nameChain(node.getExpression());
        return head ? [...head, node.getNameNode()] : null;
    }
    return null;
};

type ComponentFunction = FunctionDeclaration | ArrowFunction | FunctionExpression;

/** The function behind a component: itself, or the one given to `forwardRef` or `memo`. */
export const componentFunction = (node: Node | undefined): ComponentFunction | null => {
    if (!node) return null;
    if (Node.isFunctionDeclaration(node) || Node.isArrowFunction(node) || Node.isFunctionExpression(node)) return node;
    if (Node.isParenthesizedExpression(node) || Node.isAsExpression(node) || Node.isSatisfiesExpression(node)) return componentFunction(node.getExpression());
    if (Node.isCallExpression(node) && /(?:^|\.)(?:forwardRef|memo)$/.test(node.getExpression().getText())) return componentFunction(node.getArguments()[0]);
    return null;
};

export const topLevelValues = (source: SourceFile): Array<[string, Node]> => {
    const values: Array<[string, Node]> = [];
    for (const declaration of source.getFunctions()) {
        const name = declaration.getName();
        if (name) values.push([name, declaration]);
    }
    for (const declaration of source.getVariableDeclarations()) {
        const initializer = declaration.getInitializer();
        if (initializer && Node.isIdentifier(declaration.getNameNode())) values.push([declaration.getName(), initializer]);
    }
    return values;
};

/** Props declared in the component's own types, following aliases and interfaces in the same file. */
export const ownProps = (source: SourceFile, component: Node, parameterType: Node | undefined): Set<string> => {
    const names = new Set<string>();
    const seen = new Set<string>();
    const visit = (node: Node | undefined) => {
        if (!node) return;
        if (Node.isTypeLiteral(node) || Node.isInterfaceDeclaration(node)) {
            for (const property of node.getProperties()) names.add(property.getName().replace(/^["']|["']$/g, ''));
        }
        if (Node.isIntersectionTypeNode(node) || Node.isUnionTypeNode(node)) node.getTypeNodes().forEach(visit);
        if (Node.isParenthesizedTypeNode(node)) visit(node.getTypeNode());
        if (Node.isTypeReference(node)) {
            const name = node.getTypeName().getText();
            // `PropsWithChildren<{ … }>`, `Partial<{ … }>`
            node.getTypeArguments().forEach((argument) => { if (!Node.isTypeQuery(argument)) visit(argument); });
            if (seen.has(name)) return;
            seen.add(name);
            const alias = source.getTypeAlias(name);
            if (alias) visit(alias.getTypeNode());
            visit(source.getInterface(name));
        }
    };
    visit(parameterType);
    const call = Node.isCallExpression(component) ? component : undefined;
    if (call) visit(call.getTypeArguments()[1]);
    return names;
};
