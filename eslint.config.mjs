import { FlatCompat } from '@eslint/eslintrc';
import js from '@eslint/js';
import path from 'path';
import { fileURLToPath } from 'url';
import storybook from 'eslint-plugin-storybook';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const compat = new FlatCompat({
    baseDirectory: __dirname,
    recommendedConfig: js.configs.recommended,
});

export default [
    {
        ignores: [
            'dist/**',
            'codemods/**',
            'docs/**',
            'node_modules/**',
            'coverage/**',
            'storybook-static/**',
            'playwright-report/**',
            'test-results/**',
            '.worktrees/**',
            'styles/jsTokens/**',
            // Match previous `eslint --ext .js,.jsx,.ts,.tsx` (omit CJS/MJS configs and tooling)
            '**/*.cjs',
            '**/*.mjs',
        ],
    },
    ...compat.config({
        env: {
            browser: true,
            es2021: true,
            node: true,
        },
        extends: [
            'plugin:react/recommended',
            'eslint:recommended',
            'standard',
            'plugin:jsx-a11y/recommended',
        ],
        overrides: [
            {
                files: ['**/*.stories.js', '**/*.stories.jsx', '**/*.stories.ts', '**/*.stories.tsx'],
                rules: {
                    'no-unused-vars': 'off',
                    'react/no-unescaped-entities': 'off',
                    eqeqeq: 'off',
                    'jsx-a11y/role-supports-aria-props': 'off',
                    'jsx-a11y/role-has-required-aria-props': 'off',
                },
            },
            {
                files: ['**/*.test.js', '**/*.test.jsx', '**/*.test.ts', '**/*.test.tsx'],
                rules: {
                    'no-unused-vars': 'off',
                    'react/no-unescaped-entities': 'off',
                },
            },
        ],
        parser: '@babel/eslint-parser',
        parserOptions: {
            ecmaVersion: 'latest',
            sourceType: 'module',
        },
        plugins: ['react', 'jsx-a11y'],
        settings: {
            react: {
                version: '18.2.0',
            },
        },
        rules: {
            'react/react-in-jsx-scope': 'off',
            indent: ['warn', 4],
            'key-spacing': ['warn', { beforeColon: false, afterColon: true }],
            'no-trailing-spaces': 'warn',
            'no-mixed-spaces-and-tabs': 'warn',
            'no-multi-spaces': 'warn',
            'no-unused-vars': 'warn',
            'no-undef': 'off',
            'import/no-absolute-path': 'off',
            eqeqeq: 'warn',
            'array-callback-return': 'warn',
            'react/no-unescaped-entities': 1,
            'no-unexpected-multiline': 'warn',
            'no-var': 'warn',
            'prefer-const': 'warn',
            'space-before-blocks': 'warn',
            'space-before-function-paren': ['warn', 'never'],
            'react/jsx-first-prop-new-line': [1, 'multiline'],
            'space-in-parens': 'warn',
            'spaced-comment': 'warn',
            'arrow-spacing': 'warn',
            'comma-style': 'warn',
            'func-call-spacing': 'warn',
            'comma-spacing': ['warn', { before: false, after: true }],
            quotes: ['warn', 'single'],
            'react/prop-types': 'off',
            'prefer-rest-params': 'off',
            'no-func-assign': 'off',
            'no-invalid-this': 'off',
            'react/no-unknown-property': 'off',
            camelcase: 'off',
            'react/jsx-key': 'off',
            'require-jsdoc': 'off',
            'guard-for-in': 'off',
            'no-empty-pattern': 'off',
            'max-len': 'off',
            semi: ['warn', 'always'],
            'jsx-a11y/alt-text': 'warn',
            'jsx-a11y/anchor-is-valid': 'warn',
            'jsx-a11y/accessible-emoji': 'warn',
            'jsx-a11y/anchor-has-content': 'warn',
            'jsx-a11y/aria-activedescendant-has-tabindex': 'warn',
            'jsx-a11y/aria-props': 'warn',
            'jsx-a11y/aria-proptypes': 'warn',
            'jsx-a11y/aria-role': 'warn',
            'jsx-a11y/aria-unsupported-elements': 'warn',
            'jsx-a11y/click-events-have-key-events': 'warn',
            'jsx-a11y/heading-has-content': 'warn',
            'jsx-a11y/html-has-lang': 'warn',
            'jsx-a11y/iframe-has-title': 'warn',
            'jsx-a11y/img-redundant-alt': 'warn',
            'jsx-a11y/interactive-supports-focus': 'warn',
            'jsx-a11y/label-has-associated-control': 'warn',
            'jsx-a11y/media-has-caption': 'warn',
            'jsx-a11y/mouse-events-have-key-events': 'warn',
            'jsx-a11y/no-access-key': 'warn',
            'jsx-a11y/no-autofocus': 'off',
            'jsx-a11y/no-distracting-elements': 'warn',
            'jsx-a11y/no-interactive-element-to-noninteractive-role': 'warn',
            'jsx-a11y/no-noninteractive-element-interactions': 'warn',
            'jsx-a11y/no-noninteractive-element-to-interactive-role': 'warn',
            'jsx-a11y/no-noninteractive-tabindex': 'warn',
            'jsx-a11y/no-redundant-roles': 'warn',
            'jsx-a11y/no-static-element-interactions': 'warn',
            'jsx-a11y/role-has-required-aria-props': 'warn',
            'jsx-a11y/role-supports-aria-props': 'warn',
            'jsx-a11y/scope': 'warn',
            'jsx-a11y/tabindex-no-positive': 'warn',
        },
    }),
    ...storybook.configs['flat/recommended'],
];
