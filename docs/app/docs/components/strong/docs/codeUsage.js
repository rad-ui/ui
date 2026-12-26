import { getSourceCodeFromPath } from '@/utils/parseSourceCode';

// Import API documentation
import strong_api_SourceCode from './component_api/strong.tsx';

const example_SourceCode = await getSourceCodeFromPath('docs/app/docs/components/strong/docs/examples/StrongExample.tsx');
const scss_SourceCode = await getSourceCodeFromPath('src/components/ui/Strong/strong.clarity.scss');

const code = {
    javascript: {
        code: example_SourceCode
    },
    scss: {
        code: scss_SourceCode
    }
}

// API documentation
export const api_documentation = {
    strong: strong_api_SourceCode
};

// Component features
export const features = [
    "Renders as semantic <strong> HTML element",
    "Applies bold styling by default",
    "Maintains proper importance semantics for accessibility",
    "Customizable with className and style props",
    "Simple integration with text content"
];

export default code;
