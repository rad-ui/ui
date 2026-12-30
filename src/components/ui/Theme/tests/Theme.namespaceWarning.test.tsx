import React from 'react';
import { render } from '@testing-library/react';

const withStylesheet = { '--rad-ui-motion-duration-fast': '120ms' } as React.CSSProperties;

describe('Theme without classNamespace', () => {
    let warn: jest.SpyInstance;
    let Theme: typeof import('../Theme').default;

    beforeEach(() => {
        // It warns once per page, so every test starts with a fresh module.
        jest.isolateModules(() => {
            jest.doMock('react', () => React);
            Theme = require('../Theme').default;
        });
        warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    });

    afterEach(() => warn.mockRestore());

    test('warns once when the default theme stylesheet is loaded', () => {
        render(<><Theme style={withStylesheet} /><Theme style={withStylesheet} /></>);
        expect(warn).toHaveBeenCalledTimes(1);
        expect(warn).toHaveBeenCalledWith(expect.stringContaining('classNamespace="rad-ui"'));
    });

    test('says nothing with a namespace', () => {
        render(<Theme classNamespace="rad-ui" style={withStylesheet} />);
        expect(warn).not.toHaveBeenCalled();
    });

    test('says nothing to headless apps', () => {
        render(<Theme />);
        expect(warn).not.toHaveBeenCalled();
    });

    test('says nothing in production', () => {
        const env = process.env.NODE_ENV;
        Object.assign(process.env, { NODE_ENV: 'production' });
        try {
            render(<Theme style={withStylesheet} />);
        } finally {
            Object.assign(process.env, { NODE_ENV: env });
        }
        expect(warn).not.toHaveBeenCalled();
    });
});
