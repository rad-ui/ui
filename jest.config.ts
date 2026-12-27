import type { Config } from 'jest';

const config: Config = {
    verbose: false, // enable to see the full test suite output, console.log, etc.
    testEnvironment: 'jsdom', // enable to use DOM APIs
    setupFilesAfterEnv: ['./src/setupTests.ts'], // enable to use custom setup files
    testPathIgnorePatterns: [
        '/node_modules/',
        '/dist/',
        '/coverage/',
        '/docs/',
        // Its own package, with its own test runner.
        '/codemods/',
        '/\\.worktrees/'
    ],
    moduleNameMapper: {
        '\\.(css|less|scss)$': 'identity-obj-proxy', // enable to mock CSS imports
        '^~/(.*)$': '<rootDir>/src/$1',
        '^test-utils$': '<rootDir>/test-utils/index.ts'
    },
    testMatch: ['**/*.test.(js|jsx|ts|tsx)'],
    clearMocks: true,
    maxWorkers: '50%',
    moduleDirectories: ['node_modules', 'src', 'test-utils'],
    transform: {
        '^.+\\.tsx?$': 'ts-jest',
        '^.+\\.jsx?$': 'babel-jest'
    },
    collectCoverageFrom: [
        'src/**/*.{ts,tsx}',
        '!src/**/*.test.{ts,tsx}',
        '!src/**/*.stories.{ts,tsx}',
        '!src/**/tests/**',
        '!src/**/__tests__/**',
        '!src/**/*.d.ts',
        '!src/examples/**',
        '!src/tokenGen/**',
        '!src/design-systems/**',
        '!src/test-utils/**',
        '!src/setupTests.ts'
    ],
    coverageReporters: ['text', 'lcov', 'json-summary'],
    coverageThreshold: {
        global: {
            statements: 80,
            lines: 80,
            branches: 60, // TODO: raise to 80%
            functions: 60 // TODO: raise to 80%
        }
    }
};

export default config;
