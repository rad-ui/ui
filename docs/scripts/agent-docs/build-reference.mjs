// Combines what the package declares (types), what it does (data attributes in
// its code) and what the docs explain (tables, keyboard, examples) into one
// record per component. The package wins: a prop only the docs mention is
// reported as a problem and left out, so nothing unreleased or removed is
// ever presented as available.
import { readDataAttributes, describeDirectUse } from './data-attributes.mjs';
import { findTable, readDocs } from './docs-content.mjs';
import { readPackageTypes } from './package-types.mjs';

/** Props that behave the same on every part, so listing them each time only adds noise. */
const UNIVERSAL = new Set(['className', 'customRootClass', 'style', 'asChild']);
const isPlainChildren = (prop) => prop.name === 'children' && !/=>/.test(prop.type);
/** `ButtonPrimitive` gives these to every part built on it. `label` reads like visible text but only sets `aria-label`; the ARIA attributes are the clearer way to say it. */
const BUTTON_LEAKS = new Map([['label', 'string'], ['description', 'string'], ['required', 'boolean'], ['onChange', 'any']]);
const isButtonLeak = (prop, part) => BUTTON_LEAKS.get(prop.name) === prop.type
    && !prop.description
    && ['label', 'description', 'required', 'onChange'].every((name) => part.acceptedProps.has(name))
    && part.element === 'HTMLButtonElement';

const toKebabCase = (name) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/([A-Z])([A-Z][a-z])/g, '$1-$2').toLowerCase();

const mergeProps = (part, table, problems, label) => {
    const documented = new Map((table?.props ?? []).map((prop) => [prop.name, prop]));

    for (const prop of documented.values()) {
        const isRealName = /^[a-zA-Z][\w-]*$/.test(prop.name);
        if (isRealName && !part.untyped && !prop.name.startsWith('data-') && !part.acceptedProps.has(prop.name)) {
            problems.push(`${label} documents \`${prop.name}\`, which the published package does not accept.`);
        }
    }

    // A part typed with `[key: string]: any` has no props of its own left in
    // the declarations, so its docs table is the only list there is.
    const own = part.untyped
        ? [...documented.values()].map((prop) => ({ ...prop, description: '' }))
        : part.props;

    return own
        .filter((prop) => !UNIVERSAL.has(prop.name) && !isPlainChildren(prop) && !(isButtonLeak(prop, part) && !documented.has(prop.name)))
        .map((prop) => ({
            name: prop.name,
            type: prop.type,
            required: prop.required,
            default: documented.get(prop.name)?.default,
            description: prop.description || documented.get(prop.name)?.description || ''
        }));
};

const describePart = ({ part, label, table, attributes, problems }) => ({
    name: part.name,
    label,
    description: part.description || (table?.description ?? ''),
    element: part.element,
    inheritsDomProps: part.inheritsDomProps || part.untyped,
    asChild: part.acceptedProps.has('asChild') || part.untyped,
    props: mergeProps(part, table, problems, label),
    // Parts reuse shared primitives, whose own `data-slot` values never reach this component's elements.
    dataAttributes: (attributes ?? [])
        .map((attribute) => attribute.name === 'data-slot'
            ? { ...attribute, values: attribute.values.filter((value) => value.startsWith(toKebabCase(label.split('.')[0]))) }
            : attribute)
        .filter((attribute) => attribute.name !== 'data-slot' || attribute.values.length)
});

/** Declarations of the named types the props mention, and the ones those mention in turn. */
const collectTypes = (props, declarations) => {
    const picked = new Map();
    const visit = (text) => {
        for (const [name] of text.matchAll(/\b[A-Z][\w$]+/g)) {
            const declaration = declarations[name];
            if (!declaration || picked.has(name) || /Props\b/.test(name) || declaration.length > 1500) continue;
            picked.set(name, declaration);
            visit(declaration);
        }
    };
    props.forEach((prop) => visit(prop.type));
    return Object.fromEntries(picked);
};

export const buildReference = (components, knownIssues = {}) => {
    const problems = [];
    const documented = new Map(components.map((component) => [component.name, component]));

    const reference = readPackageTypes().flatMap((types) => {
        const meta = documented.get(types.name);
        // Menu is DropdownMenu under a second name; its page covers both.
        if (!meta) {
            if (types.name !== 'Menu') problems.push(`${types.name} is exported by the package but missing from componentGroups.ts.`);
            return [];
        }

        const docs = readDocs(meta.slug, types.name);
        if (!docs.example) problems.push(`${types.name} has no example file (docs/example_1.tsx or docs/examples/${types.name}Example.tsx).`);

        const attributes = readDataAttributes(types.name, types.parts.map((part) => part.name));
        const parts = types.parts.map((part) => describePart({
            part,
            label: `${types.name}.${part.name}`,
            table: findTable(docs.tables, types.name, part.name),
            attributes: attributes[part.name],
            problems
        }));

        const directUse = types.parts.length ? describeDirectUse(types.name, types.parts.map((part) => part.name)) : 'component';
        const self = directUse === 'component' || directUse === 'ready-made'
            ? describePart({
                part: types.self,
                label: types.name,
                table: findTable(docs.tables, types.name, types.name) ?? (parts.length ? undefined : docs.tables[0]),
                attributes: readDataAttributes(types.name, [])[types.name],
                problems
            })
            : null;

        // Tables about something other than a part, such as the options of one toast.
        const usedTables = new Set([types.name, ...types.parts.map((part) => part.name)].map((name) => findTable(docs.tables, types.name, name)));
        const extraTables = docs.tables.filter((table) => /component_api\//.test(table.file) && !usedTables.has(table) && parts.length > 0)
            .map(({ part, description, props }) => ({ name: part, description, props }));

        const allParts = [...(self ? [self] : []), ...parts];
        const helpers = [...types.helpers.map((helper) => ({ ...helper, label: `${types.name}.${helper.name}` })), ...types.otherExports]
            .filter((helper) => !/^[A-Z_]+$|^Toast(Manager|State)$/.test(helper.name));

        return [{
            name: types.name,
            slug: meta.slug,
            group: meta.group,
            purpose: meta.purpose,
            url: `https://www.rad-ui.com/docs/components/${meta.slug}`,
            directUse,
            features: docs.features,
            knownIssues: knownIssues[types.name],
            anatomy: docs.anatomy,
            example: docs.example,
            examplePath: docs.examplePath,
            parts: allParts,
            helpers,
            extraTables,
            types: collectTypes([...allParts.flatMap((part) => part.props), ...helpers], types.typeDeclarations),
            keyboard: docs.keyboard
        }];
    });

    return { reference, problems };
};
