// Turns the reference into markdown for coding agents: one file per component,
// written so that a single file is enough to use that component correctly.

const code = (text) => `\`${text}\``;

const propLine = (prop) => {
    const fallback = prop.default === undefined || prop.required ? '' : ` Default: ${code(prop.default.replace(/^"(.*)"$/, '\'$1\''))}.`;
    const description = prop.description ? ` ${prop.description.replace(/\s+/g, ' ').replace(/([^.!?:])$/, '$1.')}` : '';
    return `- ${code(prop.name)}${prop.required ? ' (required)' : ''}: ${code(prop.type)}.${description}${fallback}`;
};

const attributeText = ({ name, values }) => values.length ? `${code(name)} (${values.map(code).join(', ')})` : code(name);

const elementName = (part) => {
    const names = { Anchor: 'a', Paragraph: 'p', Image: 'img', OList: 'ol', LI: 'li', Div: 'div', Span: 'span', Button: 'button', Input: 'input', TextArea: 'textarea', Label: 'label', Output: 'output', Heading: 'heading', Quote: 'quote' };
    const kind = part.element?.match(/^HTML(\w+)Element$/)?.[1];
    return names[kind];
};

const partSection = (part) => {
    const facts = [];
    const element = elementName(part);
    if (part.inheritsDomProps) facts.push(element ? `Takes every ${code(element)} attribute.` : 'Takes every HTML attribute.');
    if (part.asChild) facts.push('Supports `asChild`.');

    return [
        `### ${part.label}`,
        [part.description.replace(/([^.!?])$/, '$1.'), ...facts].filter(Boolean).join(' '),
        part.props.map(propLine).join('\n'),
        part.dataAttributes.length ? `Data attributes: ${part.dataAttributes.map(attributeText).join(', ')}.` : ''
    ].filter(Boolean).join('\n\n');
};

export const renderComponent = (component, { version, baseUrl }) => {
    const compound = component.parts.length > 1 || component.parts[0]?.label.includes('.');
    const sections = [
        `# ${component.name}`,
        `> ${component.purpose}`,
        `Package: ${code(`@radui/ui@${version}`)}. Docs: ${baseUrl}/docs/components/${component.slug}`,
        `\`\`\`tsx\nimport ${component.name} from '@radui/ui/${component.name}'\n\`\`\``
    ];

    if (compound) {
        const own = code(`<${component.name}>`);
        sections.push(`Parts: ${component.parts.map((part) => code(part.label)).join(', ')}. ${{
            root: `${own} is the same as ${code(`<${component.name}.Root>`)}.`,
            'ready-made': `${own} is a ready-made version that renders its parts for you.`,
            nothing: `Always use the parts: ${own} on its own is not a component.`
        }[component.directUse]}`);
    }
    if (component.features.length) sections.push('## What it does', component.features.map((feature) => `- ${feature}`).join('\n'));
    if (component.knownIssues?.length) sections.push(`## Known issues in ${version}`, component.knownIssues.map((issue) => `- ${issue}`).join('\n'));
    if (component.anatomy) sections.push('## Anatomy', fence(component.anatomy));
    if (component.example) sections.push('## Example', fence(component.example));
    sections.push('## API', ...component.parts.map(partSection));

    for (const table of component.extraTables) {
        sections.push(`### ${table.name}`, table.description ?? '', table.props.filter((prop) => prop.name !== '...props').map(propLine).join('\n'));
    }
    if (component.helpers.length) {
        sections.push('### Functions', component.helpers
            .map((helper) => `- ${code(helper.label ?? helper.name)}: ${code(helper.type)}.${helper.description ? ` ${helper.description}` : ''}`)
            .join('\n'));
    }
    if (component.keyboard.length) {
        sections.push('## Keyboard', component.keyboard.map((row) => `- ${code(row.key)}: ${row.description}`).join('\n'));
    }
    const types = Object.values(component.types);
    if (types.length) sections.push('## Types', fence(types.join('\n\n'), 'ts'));

    // The bundler numbers types that share a name (`ToastOptions$1`).
    return `${sections.filter(Boolean).join('\n\n')}\n`.replace(/\b([A-Z]\w+)\$\d+\b/g, '$1');
};

const fence = (text, language = 'tsx') => `\`\`\`${language}\n${text.trim()}\n\`\`\``;

/** Shifts headings so a component file can sit under `# Rad UI` in one big file. */
export const demoteHeadings = (markdown) => {
    let fenced = false;
    return markdown.split('\n').map((line) => {
        if (line.startsWith('```')) fenced = !fenced;
        return !fenced && /^#+ /.test(line) ? `#${line}` : line;
    }).join('\n');
};
