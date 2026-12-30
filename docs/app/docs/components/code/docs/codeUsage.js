import { getSourceCodeFromPath } from '@/utils/parseSourceCode';

// Import API documentation
import code_api_SourceCode from './component_api/code.tsx';

const example_SourceCode = await getSourceCodeFromPath('docs/app/docs/components/code/docs/examples/CodeExample.tsx');
const scss_SourceCode = await getSourceCodeFromPath('src/components/ui/Code/code.clarity.scss');

const code = {
    javascript: {
        code: example_SourceCode
    },
    scss: {
        code: scss_SourceCode
    },
}

// API documentation
export const api_documentation = {
    code: code_api_SourceCode
};

// Component features
export const features = [
    "Renders as semantic <code> HTML element",
    "Pre-styled for code snippets with proper font and background",
    "Supports custom colors and variants",
    "Helps maintain consistent code styling across your UI"
];

// Legacy table export - keeping for backward compatibility
export const CodeTable = {
    columns : [
        {name: 'Prop', id: 'prop'},
        {name: 'Type', id: 'type'},
        {name: 'Default', id: 'default'},
        {name: 'Description', id: 'description'},
    ],
    data : [
        {prop: 'color', type: 'string', default: 'null', description: 'Accent Color of the code', id: 'color'},
    ]
}

export default code; 
