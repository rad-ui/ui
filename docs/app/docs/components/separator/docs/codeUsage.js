import { getSourceCodeFromPath } from '@/utils/parseSourceCode';
import {
    createAriaReferenceRow,
    createAriaReferenceTable,
    DOCS_ARIA_PATTERNS
} from '../../shared/ariaReferences';
import {
    createKeyboardShortcutRow,
    createKeyboardShortcutTable,
    DOCS_KEYBOARD_SHORTCUTS
} from '../../shared/keyboardShortcuts';

// Import API documentation
import separator_api_SourceCode from './component_api/separator.tsx';

const example_SourceCode = await getSourceCodeFromPath('docs/app/docs/components/separator/docs/examples/SeparatorExample.tsx');
const scss_SourceCode = await getSourceCodeFromPath('src/components/ui/Separator/separator.clarity.scss');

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
    separator: separator_api_SourceCode
};

// Component features
export const features = [
    "Support for both horizontal and vertical orientation",
    "Customizable with different color themes",
    "Uses semantic separator roles by default",
    "Can opt into decorative presentation when the divider is visual-only",
    "Helps establish visual hierarchy in layouts",
    "Simple integration with minimal props required",
    "Lightweight implementation with proper spacing"
];

export const keyboardShortcuts = createKeyboardShortcutTable([
    createKeyboardShortcutRow(
        DOCS_KEYBOARD_SHORTCUTS.NONE,
        'Separators are static by default and do not add component-specific keyboard shortcuts.'
    )
]);

export const ariaReferences = createAriaReferenceTable([
    createAriaReferenceRow(
        DOCS_ARIA_PATTERNS.SEPARATOR,
        'Uses role="separator" for semantic dividers, adds aria-orientation="vertical" when needed, and switches to role="none" when decorative is true.'
    )
]);

// Kept for backwards compatibility
export const SeparatorTable = {
    columns: [
        {name: 'Prop', id: 'prop'},
        {name: 'Type', id: 'type'},
        {name: 'Default', id: 'default'},
        {name: 'Description', id: 'description'},
    ],

    data: [
        {prop: 'color', type: 'string', default: 'null', description: 'Accent Color of the separator', id: 'color'},
        {prop: 'orientation', type: 'horizontal | vertical', default: 'horizontal', description: 'orientation of the separator', id: 'orientation'},
    ]
};

export default code;
