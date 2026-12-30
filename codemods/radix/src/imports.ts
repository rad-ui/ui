import { ImportDeclaration } from 'ts-morph';
import { partName, PRIMITIVES, primitiveFromPackage } from './mapping.ts';
import { typePart } from './analyze.ts';

/** `true` when the primitive's only part is the component itself, as with Label or Separator. */
export const isSingle = (primitive: string) => PRIMITIVES[primitive].parts.Root?.target.kind === 'self' || primitive === 'Direction';

/** Names a file needs from Rad UI besides what its Radix imports turn into. */
export type ExtraImports = Map<string, Set<string>>;

type Clause = { defaults: string[]; named: string[]; namespaces: string[] };

/** The Rad UI imports that replace one Radix import, and what has to stay on Radix. */
export const rewriteImport = (
    declaration: ImportDeclaration,
    isBlocked: (primitive: string) => boolean,
    extra: ExtraImports
): string | null => {
    const specifier = declaration.getModuleSpecifierValue();
    const quote = declaration.getModuleSpecifier().getText()[0];
    const semicolon = declaration.getText().endsWith(';') ? ';' : '';
    const keyword = declaration.isTypeOnly() ? 'import type' : 'import';
    const single = primitiveFromPackage(specifier);
    if (single && isBlocked(single)) return null;

    const clauses = new Map<string, Clause>();
    const clauseFor = (primitive: string) => {
        if (!clauses.has(primitive)) clauses.set(primitive, { defaults: [], named: [], namespaces: [] });
        return clauses.get(primitive)!;
    };
    const kept: string[] = [];
    const addNamespace = (primitive: string, local: string) => {
        const clause = clauseFor(primitive);
        (isSingle(primitive) ? clause.defaults : clause.namespaces).push(local);
    };

    const namespace = declaration.getNamespaceImport() ?? declaration.getDefaultImport();
    if (namespace) {
        // `import * as Radix from 'radix-ui'` is handled where its members are used.
        if (!single) return null;
        addNamespace(single, namespace.getText());
    }
    for (const entry of declaration.getNamedImports()) {
        const name = entry.getName();
        const local = entry.getAliasNode()?.getText() ?? name;
        const primitive = single ?? name;
        if (isBlocked(primitive)) {
            kept.push(entry.getText());
            continue;
        }
        if (!single) {
            addNamespace(primitive, local);
            continue;
        }
        const target = PRIMITIVES[primitive].parts[partName(primitive, name)]?.target;
        const clause = clauseFor(primitive);
        const modifier = entry.isTypeOnly() ? 'type ' : '';
        const as = (imported: string) => clause.named.push(modifier + (imported === local ? local : `${imported} as ${local}`));
        if (target?.kind === 'part' || target?.kind === 'named') as(target.name);
        else if (target?.kind === 'self') clause.defaults.push(local);
        else if (!target && PRIMITIVES[primitive].types[name]) as(PRIMITIVES[primitive].types[name]);
        // Elements and written-out types need no import: their uses are replaced.
    }

    const lines: string[] = [];
    if (kept.length > 0) lines.push(`${keyword} { ${kept.join(', ')} } from ${quote}${specifier}${quote}${semicolon}`);
    for (const [primitive, { defaults, named, namespaces }] of clauses) {
        const from = `from ${quote}@radui/ui/${PRIMITIVES[primitive].component}${quote}${semicolon}`;
        for (const local of namespaces) lines.push(`${keyword} * as ${local} ${from}`);
        const [first, ...others] = defaults;
        const names = [...others.map((local) => `default as ${local}`), ...named, ...(extra.get(primitive) ?? [])];
        extra.delete(primitive);
        const braces = names.length > 0 ? `{ ${names.join(', ')} }` : '';
        if (!first && !braces) continue;
        // `import type A, { B }` isn't allowed.
        if (declaration.isTypeOnly() && first && braces) {
            lines.push(`${keyword} ${first} ${from}`, `${keyword} ${braces} ${from}`);
        } else {
            lines.push(`${keyword} ${[first, braces].filter(Boolean).join(', ')} ${from}`);
        }
    }
    return lines.join('\n');
};

/** The Rad UI type for a Radix one, given how the file refers to the component. */
export const typeText = (primitive: string, member: string, reference: { namespace: string | null; part: (part: string) => string }, react: string): string | null => {
    const { inlineTypes, types } = PRIMITIVES[primitive];
    const propsOf = (part: string) => {
        const { target } = PRIMITIVES[primitive].parts[part];
        return `${react}.ComponentPropsWithoutRef<${target.kind === 'element' ? `"${target.tag}"` : `typeof ${reference.part(part)}`}>`;
    };
    if (inlineTypes?.[member]) {
        const text = inlineTypes[member](propsOf);
        return text.includes('|') ? `(${text})` : text;
    }
    if (types[member] && reference.namespace && !isSingle(primitive)) return `${reference.namespace}.${types[member]}`;
    const part = typePart(primitive, member) ?? (types[member] ? 'Root' : null);
    return part && propsOf(part);
};
