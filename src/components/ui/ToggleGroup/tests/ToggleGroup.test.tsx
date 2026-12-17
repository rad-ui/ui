import React from 'react';
import fs from 'node:fs';
import path from 'node:path';
import { render, fireEvent, screen } from '@testing-library/react';
import ToggleGroup from '../ToggleGroup';

describe('ToggleGroup ref forwarding', () => {
    test('forwards ref in ToggleGroup.Root', () => {
        const ref = React.createRef<HTMLDivElement>();
        render(
            <ToggleGroup.Root ref={ref}>
                <ToggleGroup.Item value="item1">Item 1</ToggleGroup.Item>
            </ToggleGroup.Root>
        );
        expect(ref.current).toBeInstanceOf(HTMLDivElement);
    });

    test('forwards ref in ToggleGroup.Item', () => {
        const ref = React.createRef<HTMLButtonElement>();
        render(
            <ToggleGroup.Root>
                <ToggleGroup.Item ref={ref} value="item1">Item 1</ToggleGroup.Item>
            </ToggleGroup.Root>
        );
        expect(ref.current).toBeInstanceOf(HTMLButtonElement);
    });

    test('renders without warnings', () => {
        const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
        const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
        render(
            <ToggleGroup.Root>
                <ToggleGroup.Item value="item1">Item 1</ToggleGroup.Item>
            </ToggleGroup.Root>
        );
        expect(errorSpy).not.toHaveBeenCalled();
        expect(warnSpy).not.toHaveBeenCalled();
        errorSpy.mockRestore();
        warnSpy.mockRestore();
    });

    test('maintains aria-pressed attribute for accessibility', () => {
        render(
            <ToggleGroup.Root>
                <ToggleGroup.Item value="item1">Item 1</ToggleGroup.Item>
            </ToggleGroup.Root>
        );
        const button = screen.getByRole('button');
        expect(button).toHaveAttribute('aria-pressed', 'false');
        fireEvent.click(button);
        expect(button).toHaveAttribute('aria-pressed', 'true');
    });

    test('segmented recipe does not clip focus rings at group edges', () => {
        const stylesheet = fs.readFileSync(path.resolve(__dirname, '../toggle-group.clarity.scss'), 'utf8');
        const rootBlock = stylesheet.slice(
            stylesheet.indexOf('.rad-ui-toggle-group {'),
            stylesheet.indexOf('.rad-ui-toggle-group-item {')
        );

        expect(rootBlock).not.toContain('overflow: hidden');
        expect(stylesheet).toContain('.rad-ui-toggle-group-item:first-child');
        expect(stylesheet).toContain('.rad-ui-toggle-group-item:last-child');
        expect(stylesheet).toContain('&:focus-visible');
    });

    test('items size to labels and root scrolls horizontally on narrow containers', () => {
        const stylesheet = fs.readFileSync(path.resolve(__dirname, '../toggle-group.clarity.scss'), 'utf8');
        const rootBlock = stylesheet.slice(
            stylesheet.indexOf('.rad-ui-toggle-group {'),
            stylesheet.indexOf('.rad-ui-toggle-group-item {')
        );
        const itemBlock = stylesheet.slice(
            stylesheet.indexOf('.rad-ui-toggle-group-item {'),
            stylesheet.indexOf('&[data-icon-only]')
        );

        expect(rootBlock).toContain('box-sizing: border-box');
        expect(rootBlock).toContain('max-width: 100%');
        expect(rootBlock).toContain('overflow-x: auto');
        expect(itemBlock).toContain('flex: 1 1 auto');
        expect(itemBlock).toContain('min-width: max-content');
        expect(itemBlock).toContain('white-space: nowrap');
    });
});
