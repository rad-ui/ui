import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import '@testing-library/jest-dom';
import CollapsiblePrimitive from '../';

describe('CollapsiblePrimitive', () => {
    const originalGetBoundingClientRect = HTMLElement.prototype.getBoundingClientRect;

    afterEach(() => {
        HTMLElement.prototype.getBoundingClientRect = originalGetBoundingClientRect;
    });

    test('renders children correctly', () => {
        render(
            <CollapsiblePrimitive.Root>
                <div data-testid="collapsible-child">Collapsible Content</div>
            </CollapsiblePrimitive.Root>
        );

        expect(screen.getByTestId('collapsible-child')).toBeInTheDocument();
        expect(screen.getByTestId('collapsible-child')).toHaveTextContent('Collapsible Content');
    });

    test('has correct data-state attribute based on open state', () => {
        const { rerender } = render(
            <CollapsiblePrimitive.Root data-testid="collapsible">
                <CollapsiblePrimitive.Trigger data-testid="trigger">
                    Toggle
                </CollapsiblePrimitive.Trigger>
            </CollapsiblePrimitive.Root>
        );

        expect(screen.getByTestId('collapsible')).toHaveAttribute('data-state', 'closed');
        fireEvent.click(screen.getByTestId('trigger'));
        expect(screen.getByTestId('collapsible')).toHaveAttribute('data-state', 'open');
    });

    test('disabled state renders properly', () => {
        render(
            <CollapsiblePrimitive.Root data-testid="collapsible" disabled>
                <div>Content</div>
            </CollapsiblePrimitive.Root>
        );

        expect(screen.getByTestId('collapsible')).toHaveAttribute('data-disabled', '');
    });

    test('works in uncontrolled mode with defaultOpen prop', () => {
        render(
            <CollapsiblePrimitive.Root defaultOpen={true} data-testid="collapsible">
                <CollapsiblePrimitive.Content data-testid="content">
                    <div>Content</div>
                </CollapsiblePrimitive.Content>
            </CollapsiblePrimitive.Root>
        );

        expect(screen.getByTestId('collapsible')).toHaveAttribute('data-state', 'open');
        expect(screen.getByTestId('content')).toHaveAttribute('data-state', 'open');
    });

    test('Trigger element renders with correct accessibility attributes', () => {
        render(
            <CollapsiblePrimitive.Root>
                <CollapsiblePrimitive.Trigger data-testid="trigger">
                    Toggle
                </CollapsiblePrimitive.Trigger>
                <CollapsiblePrimitive.Content>
                    Content
                </CollapsiblePrimitive.Content>
            </CollapsiblePrimitive.Root>
        );

        expect(screen.getByTestId('trigger')).toBeInTheDocument();
        expect(screen.getByTestId('trigger')).toHaveTextContent('Toggle');
        expect(screen.getByTestId('trigger')).toHaveAttribute('aria-expanded', 'false');
        expect(screen.getByTestId('trigger')).toHaveAttribute('aria-controls');
    });

    test('forwards refs correctly', () => {
        const rootRef = React.createRef<HTMLDivElement>();
        const triggerRef = React.createRef<HTMLButtonElement>();
        const contentRef = React.createRef<HTMLDivElement>();

        render(
            <CollapsiblePrimitive.Root ref={rootRef} data-testid="root" defaultOpen>
                <CollapsiblePrimitive.Trigger ref={triggerRef}>Toggle</CollapsiblePrimitive.Trigger>
                <CollapsiblePrimitive.Content ref={contentRef}>
                    Content
                </CollapsiblePrimitive.Content>
            </CollapsiblePrimitive.Root>
        );

        expect(rootRef.current).toBeInstanceOf(HTMLDivElement);
        expect(triggerRef.current).toBeInstanceOf(HTMLButtonElement);
        // Content may be null initially if closed; ensure ref is a div when open
        expect(contentRef.current).toBeInstanceOf(HTMLDivElement);
    });

    test('measures content on first open and exposes radix size variables', () => {
        HTMLElement.prototype.getBoundingClientRect = jest.fn(function(this: HTMLElement) {
            if (this.dataset.testid === 'content') {
                return {
                    width: 320,
                    height: 120,
                    top: 0,
                    left: 0,
                    right: 320,
                    bottom: 120,
                    x: 0,
                    y: 0,
                    toJSON: () => ({})
                } as DOMRect;
            }

            return {
                width: 0,
                height: 0,
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                x: 0,
                y: 0,
                toJSON: () => ({})
            } as DOMRect;
        });

        render(
            <CollapsiblePrimitive.Root>
                <CollapsiblePrimitive.Trigger data-testid="trigger">Toggle</CollapsiblePrimitive.Trigger>
                <CollapsiblePrimitive.Content data-testid="content">
                    <div>Measured Content</div>
                </CollapsiblePrimitive.Content>
            </CollapsiblePrimitive.Root>
        );

        fireEvent.click(screen.getByTestId('trigger'));

        const content = screen.getByTestId('content');

        expect(content.style.getPropertyValue('--radix-collapsible-content-height')).toBe('120px');
        expect(content.style.getPropertyValue('--radix-collapsible-content-width')).toBe('320px');
    });

    test('publishes measured dimensions for a forceMounted open content with no transition duration', () => {
        HTMLElement.prototype.getBoundingClientRect = jest.fn(function(this: HTMLElement) {
            if (this.dataset.testid === 'content') {
                return {
                    width: 320,
                    height: 120,
                    top: 0,
                    left: 0,
                    right: 320,
                    bottom: 120,
                    x: 0,
                    y: 0,
                    toJSON: () => ({})
                } as DOMRect;
            }

            return {
                width: 0,
                height: 0,
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                x: 0,
                y: 0,
                toJSON: () => ({})
            } as DOMRect;
        });

        render(
            <CollapsiblePrimitive.Root transitionDuration={0} defaultOpen>
                <CollapsiblePrimitive.Content data-testid="content" forceMount>
                    <div>Measured Content</div>
                </CollapsiblePrimitive.Content>
            </CollapsiblePrimitive.Root>
        );

        const content = screen.getByTestId('content');

        // forceMount keeps the node mounted, so setHeight/setIsPresent are both
        // no-ops and nothing else schedules a render. The measurement only lives
        // in refs until the re-render below, so without it these stay at 0.
        expect(content.style.getPropertyValue('--radix-collapsible-content-height')).toBe('120px');
        expect(content.style.getPropertyValue('--radix-collapsible-content-width')).toBe('320px');
        expect(content.style.getPropertyValue('--rad-collapsible-content-height')).toBe('120px');
        expect(content.style.getPropertyValue('--rad-collapsible-content-width')).toBe('320px');

        // A zero duration means there is no JS animation to drive, so no inline
        // height is written and CSS owns the transition.
        expect(content.style.height).toBe('');
    });
});

describe('prefers-reduced-motion', () => {
    const originalMatchMedia = window.matchMedia;

    afterEach(() => {
        window.matchMedia = originalMatchMedia;
    });

    const mockReducedMotion = (matches: boolean) => {
        window.matchMedia = jest.fn().mockReturnValue({
            matches,
            media: '(prefers-reduced-motion: reduce)',
            onchange: null,
            addListener: jest.fn(),
            removeListener: jest.fn(),
            addEventListener: jest.fn(),
            removeEventListener: jest.fn(),
            dispatchEvent: jest.fn()
        } as unknown as MediaQueryList);
    };

    test('disables transitions when reduced motion is preferred and duration is not set', () => {
        mockReducedMotion(true);

        render(
            <CollapsiblePrimitive.Root defaultOpen>
                <CollapsiblePrimitive.Content data-testid="content">
                    Content
                </CollapsiblePrimitive.Content>
            </CollapsiblePrimitive.Root>
        );

        // No inline transition at all, rather than a transition that merely
        // happens to be short.
        expect(screen.getByTestId('content').style.transition).toBe('');
    });

    test('keeps the default duration when reduced motion is not preferred', () => {
        mockReducedMotion(false);

        render(
            <CollapsiblePrimitive.Root defaultOpen>
                <CollapsiblePrimitive.Content data-testid="content">
                    Content
                </CollapsiblePrimitive.Content>
            </CollapsiblePrimitive.Root>
        );

        expect(screen.getByTestId('content').style.transition).toBe('height 300ms linear');
    });

    test('keeps explicit transition duration when reduced motion is preferred', () => {
        mockReducedMotion(true);

        render(
            <CollapsiblePrimitive.Root defaultOpen transitionDuration={200}>
                <CollapsiblePrimitive.Content data-testid="content">
                    Content
                </CollapsiblePrimitive.Content>
            </CollapsiblePrimitive.Root>
        );

        expect(screen.getByTestId('content').style.transition).toBe('height 200ms linear');
    });

    test('responds to the preference changing after mount', () => {
        const listeners: Array<(event: MediaQueryListEvent) => void> = [];
        window.matchMedia = jest.fn().mockReturnValue({
            matches: false,
            media: '(prefers-reduced-motion: reduce)',
            onchange: null,
            addListener: jest.fn(),
            removeListener: jest.fn(),
            addEventListener: (_: string, handler: (event: MediaQueryListEvent) => void) => {
                listeners.push(handler);
            },
            removeEventListener: jest.fn(),
            dispatchEvent: jest.fn()
        } as unknown as MediaQueryList);

        const { rerender } = render(
            <CollapsiblePrimitive.Root defaultOpen>
                <CollapsiblePrimitive.Content data-testid="content">
                    Content
                </CollapsiblePrimitive.Content>
            </CollapsiblePrimitive.Root>
        );

        expect(screen.getByTestId('content').style.transition).toBe('height 300ms linear');

        act(() => {
            listeners.forEach((listener) => listener({ matches: true } as MediaQueryListEvent));
        });

        rerender(
            <CollapsiblePrimitive.Root defaultOpen>
                <CollapsiblePrimitive.Content data-testid="content">
                    Content
                </CollapsiblePrimitive.Content>
            </CollapsiblePrimitive.Root>
        );

        expect(screen.getByTestId('content').style.transition).toBe('');
    });
});

describe('prefers-reduced-motion', () => {
    const originalMatchMedia = window.matchMedia;

    afterEach(() => {
        window.matchMedia = originalMatchMedia;
    });

    const mockReducedMotion = (matches: boolean) => {
        window.matchMedia = jest.fn().mockReturnValue({
            matches,
            media: '(prefers-reduced-motion: reduce)',
            onchange: null,
            addListener: jest.fn(),
            removeListener: jest.fn(),
            addEventListener: jest.fn(),
            removeEventListener: jest.fn(),
            dispatchEvent: jest.fn()
        } as unknown as MediaQueryList);
    };

    test('disables transitions when reduced motion is preferred and duration is not set', () => {
        mockReducedMotion(true);

        render(
            <CollapsiblePrimitive.Root defaultOpen>
                <CollapsiblePrimitive.Content data-testid="content">
                    Content
                </CollapsiblePrimitive.Content>
            </CollapsiblePrimitive.Root>
        );

        // No inline transition at all, rather than a transition that merely
        // happens to be short.
        expect(screen.getByTestId('content').style.transition).toBe('');
    });

    test('keeps the default duration when reduced motion is not preferred', () => {
        mockReducedMotion(false);

        render(
            <CollapsiblePrimitive.Root defaultOpen>
                <CollapsiblePrimitive.Content data-testid="content">
                    Content
                </CollapsiblePrimitive.Content>
            </CollapsiblePrimitive.Root>
        );

        expect(screen.getByTestId('content').style.transition).toBe('height 300ms linear');
    });

    test('keeps explicit transition duration when reduced motion is preferred', () => {
        mockReducedMotion(true);

        render(
            <CollapsiblePrimitive.Root defaultOpen transitionDuration={200}>
                <CollapsiblePrimitive.Content data-testid="content">
                    Content
                </CollapsiblePrimitive.Content>
            </CollapsiblePrimitive.Root>
        );

        expect(screen.getByTestId('content').style.transition).toBe('height 200ms linear');
    });

    test('responds to the preference changing after mount', () => {
        const listeners: Array<(event: MediaQueryListEvent) => void> = [];
        window.matchMedia = jest.fn().mockReturnValue({
            matches: false,
            media: '(prefers-reduced-motion: reduce)',
            onchange: null,
            addListener: jest.fn(),
            removeListener: jest.fn(),
            addEventListener: (_: string, handler: (event: MediaQueryListEvent) => void) => {
                listeners.push(handler);
            },
            removeEventListener: jest.fn(),
            dispatchEvent: jest.fn()
        } as unknown as MediaQueryList);

        const { rerender } = render(
            <CollapsiblePrimitive.Root defaultOpen>
                <CollapsiblePrimitive.Content data-testid="content">
                    Content
                </CollapsiblePrimitive.Content>
            </CollapsiblePrimitive.Root>
        );

        expect(screen.getByTestId('content').style.transition).toBe('height 300ms linear');

        act(() => {
            listeners.forEach((listener) => listener({ matches: true } as MediaQueryListEvent));
        });

        rerender(
            <CollapsiblePrimitive.Root defaultOpen>
                <CollapsiblePrimitive.Content data-testid="content">
                    Content
                </CollapsiblePrimitive.Content>
            </CollapsiblePrimitive.Root>
        );

        expect(screen.getByTestId('content').style.transition).toBe('');
    });

    it('does not set the height variable to 0 on a panel that starts open', () => {
        // A child with `height: var(--rad-collapsible-content-height)` would collapse and be measured like that.
        render(
            <CollapsiblePrimitive.Root open>
                <CollapsiblePrimitive.Content data-testid="panel">text</CollapsiblePrimitive.Content>
            </CollapsiblePrimitive.Root>
        );
        expect(screen.getByTestId('panel').style.getPropertyValue('--rad-collapsible-content-height')).not.toBe('0px');
    });
});
