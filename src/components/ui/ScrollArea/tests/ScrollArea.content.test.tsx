import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import ScrollArea from '../ScrollArea';

const setBox = (element: HTMLElement, box: Record<string, number>) => {
    Object.entries(box).forEach(([key, value]) => {
        Object.defineProperty(element, key, { configurable: true, writable: true, value });
    });
};

describe('ScrollArea.Content', () => {
    test('is at least as wide as its content and gets the overflow edge attributes', () => {
        render(
            <ScrollArea.Root>
                <ScrollArea.Viewport data-testid="viewport">
                    <ScrollArea.Content data-testid="content" style={{ padding: 4 }}>
                        <div style={{ width: 2000 }}>Wide content</div>
                    </ScrollArea.Content>
                </ScrollArea.Viewport>
                <ScrollArea.Scrollbar orientation="horizontal"><ScrollArea.Thumb /></ScrollArea.Scrollbar>
            </ScrollArea.Root>
        );
        const viewport = screen.getByTestId('viewport');
        const content = screen.getByTestId('content');
        expect(content).toHaveAttribute('data-slot', 'scroll-area-content');
        expect(content.style.minWidth).toBe('fit-content');
        expect(content.style.padding).toBe('4px');

        setBox(viewport, { scrollHeight: 200, clientHeight: 200, scrollTop: 0, scrollWidth: 2000, clientWidth: 300, scrollLeft: 0 });
        fireEvent.scroll(viewport);
        expect(content).toHaveAttribute('data-overflow-x-end');
        expect(content).not.toHaveAttribute('data-overflow-x-start');
        expect(content.style.getPropertyValue('--scroll-area-overflow-x-end')).toBe('1700px');
    });
});
