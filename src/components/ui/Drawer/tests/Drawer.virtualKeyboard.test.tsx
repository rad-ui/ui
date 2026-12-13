import React from 'react';
import { render, screen, act } from '@testing-library/react';
import Drawer from '../Drawer';

class FakeVisualViewport extends EventTarget {
    height = 800;
    offsetTop = 0;
    width = 400;
    set(height: number) {
        this.height = height;
        this.dispatchEvent(new Event('resize'));
    }
}

describe('Drawer.VirtualKeyboardProvider', () => {
    let viewport: FakeVisualViewport;
    const original = Object.getOwnPropertyDescriptor(window, 'visualViewport');

    beforeEach(() => {
        viewport = new FakeVisualViewport();
        Object.defineProperty(window, 'visualViewport', { configurable: true, value: viewport });
        Object.defineProperty(window, 'innerHeight', { configurable: true, value: 800 });
        Element.prototype.scrollIntoView = jest.fn();
    });
    afterEach(() => {
        if (original) Object.defineProperty(window, 'visualViewport', original);
        else delete (window as { visualViewport?: unknown }).visualViewport;
    });

    const Sheet = ({ aware = true }: { aware?: boolean }) => {
        const content = (
            <Drawer.Portal>
                <Drawer.Content data-testid="sheet">
                    <Drawer.Title>Reply</Drawer.Title>
                    <input aria-label="Message" />
                </Drawer.Content>
            </Drawer.Portal>
        );
        return (
            <Drawer.Root defaultOpen>
                {aware ? <Drawer.VirtualKeyboardProvider>{content}</Drawer.VirtualKeyboardProvider> : content}
            </Drawer.Root>
        );
    };

    test('sets the keyboard inset while a keyboard covers the page and clears it after', () => {
        render(<Sheet />);
        const sheet = screen.getByTestId('sheet');
        expect(sheet.style.getPropertyValue('--drawer-keyboard-inset')).toBe('');

        act(() => { viewport.set(500); });
        expect(sheet.style.getPropertyValue('--drawer-keyboard-inset')).toBe('300px');
        expect(sheet).toHaveAttribute('data-keyboard-open');

        act(() => { viewport.set(800); });
        expect(sheet.style.getPropertyValue('--drawer-keyboard-inset')).toBe('');
        expect(sheet).not.toHaveAttribute('data-keyboard-open');
    });

    test('keeps the focused field in view when the keyboard opens', async() => {
        render(<Sheet />);
        const field = screen.getByLabelText('Message');
        act(() => { field.focus(); });
        act(() => { viewport.set(480); });
        await act(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())));
        expect(field.scrollIntoView).toHaveBeenCalled();
    });

    test('small changes from browser chrome are not a keyboard', () => {
        render(<Sheet />);
        act(() => { viewport.set(770); });
        expect(screen.getByTestId('sheet')).not.toHaveAttribute('data-keyboard-open');
    });

    test('drawers outside the provider are unaffected', () => {
        render(<Sheet aware={false} />);
        act(() => { viewport.set(500); });
        expect(screen.getByTestId('sheet').style.getPropertyValue('--drawer-keyboard-inset')).toBe('');
    });
});
