import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import '@testing-library/jest-dom';
import MenuPrimitive from '../MenuPrimitive';

// Floater only re-exports Floating UI, so spies go on the module itself.
const floatingUI = jest.requireMock('@floating-ui/react');

// Mock console.warn to capture warnings
const originalWarn = console.warn;
const mockWarn = jest.fn();

describe('MenuPrimitive', () => {
    beforeEach(() => {
        console.warn = mockWarn;
        mockWarn.mockClear();
    });

    afterEach(() => {
        console.warn = originalWarn;
    });

    describe('Direct MenuPrimitive usage', () => {
        it('should warn when used directly and return null', () => {
            const { container } = render(<MenuPrimitive />);

            expect(mockWarn).toHaveBeenCalledWith(
                'Direct usage of MenuPrimitive is not supported. Please use MenuPrimitive.Root, MenuPrimitive.Item instead.'
            );
            expect(container.firstChild).toBeNull();
        });
    });

    describe('MenuPrimitive.Root', () => {
        it('should render with custom className', () => {
            render(
                <MenuPrimitive.Root className="custom-menu">
                    <div>Menu Content</div>
                </MenuPrimitive.Root>
            );

            const menuElement = screen.getByText('Menu Content').parentElement;
            expect(menuElement).toHaveClass('custom-menu');
        });

        it('should handle controlled open state', () => {
            const onOpenChange = jest.fn();

            render(
                <MenuPrimitive.Root open={true} onOpenChange={onOpenChange}>
                    <div>Menu Content</div>
                </MenuPrimitive.Root>
            );

            expect(screen.getByText('Menu Content')).toBeInTheDocument();
        });

        it('should handle defaultOpen prop', () => {
            act(() => {
                render(
                    <MenuPrimitive.Root defaultOpen={true}>
                        <div>Menu Content</div>
                    </MenuPrimitive.Root>
                );
            });

            expect(screen.getByText('Menu Content')).toBeInTheDocument();
        });

        it('should handle offset props', () => {
            render(
                <MenuPrimitive.Root crossAxisOffset={10} mainAxisOffset={20}>
                    <div>Menu Content</div>
                </MenuPrimitive.Root>
            );

            expect(screen.getByText('Menu Content')).toBeInTheDocument();
        });

        it('should omit collision middleware when avoidCollision is false', () => {
            const flipSpy = jest.spyOn(floatingUI, 'flip');
            const shiftSpy = jest.spyOn(floatingUI, 'shift');

            render(
                <MenuPrimitive.Root avoidCollision={false}>
                    <div>Menu Content</div>
                </MenuPrimitive.Root>
            );

            expect(flipSpy).not.toHaveBeenCalled();
            expect(shiftSpy).not.toHaveBeenCalled();

            flipSpy.mockRestore();
            shiftSpy.mockRestore();
        });

        it('should pass placement to Floater.useFloating', () => {
            const useFloatingSpy = jest.spyOn(floatingUI, 'useFloating');

            render(
                <MenuPrimitive.Root placement="top-end">
                    <div>Menu Content</div>
                </MenuPrimitive.Root>
            );

            const callArg = useFloatingSpy.mock.calls[0]?.[0] as any;
            expect(callArg?.placement).toBe('top-end');

            useFloatingSpy.mockRestore();
        });

        it('keeps nested submenu cross-axis alignment anchored to its trigger', () => {
            const offsetSpy = jest.spyOn(floatingUI, 'offset');
            const flipSpy = jest.spyOn(floatingUI, 'flip');
            const shiftSpy = jest.spyOn(floatingUI, 'shift');

            render(
                <MenuPrimitive.Root defaultOpen={true}>
                    <MenuPrimitive.Trigger>Open</MenuPrimitive.Trigger>
                    <MenuPrimitive.Content>
                        <MenuPrimitive.Sub defaultOpen={true}>
                            <MenuPrimitive.Trigger>Nested</MenuPrimitive.Trigger>
                            <MenuPrimitive.Content>
                                <MenuPrimitive.Item>Nested item</MenuPrimitive.Item>
                            </MenuPrimitive.Content>
                        </MenuPrimitive.Sub>
                    </MenuPrimitive.Content>
                </MenuPrimitive.Root>
            );

            expect(offsetSpy).toHaveBeenCalledWith({
                mainAxis: 14,
                crossAxis: 0
            });
            expect(flipSpy).toHaveBeenCalledWith({
                mainAxis: true,
                crossAxis: false,
                padding: 4
            });
            expect(shiftSpy).toHaveBeenCalledWith({
                padding: 4,
                crossAxis: false
            });

            offsetSpy.mockRestore();
            flipSpy.mockRestore();
            shiftSpy.mockRestore();
        });

        it('should pass rtl and loop to Floater.useListNavigation', () => {
            const listNavSpy = jest.spyOn(floatingUI, 'useListNavigation');

            render(
                <MenuPrimitive.Root defaultOpen={true} rtl={true} loop={false}>
                    <MenuPrimitive.Content>
                        <div>Menu Content</div>
                    </MenuPrimitive.Content>
                </MenuPrimitive.Root>
            );

            // First arg is floatingContext, second is options
            const options = listNavSpy.mock.calls[0][1] as any;
            expect(options.rtl).toBe(true);
            expect(options.loop).toBe(false);

            listNavSpy.mockRestore();
        });
    });

    describe('MenuPrimitive.Trigger', () => {
        it('should render trigger button', () => {
            render(
                <MenuPrimitive.Root>
                    <MenuPrimitive.Trigger>
                        <span>Open Menu</span>
                    </MenuPrimitive.Trigger>
                </MenuPrimitive.Root>
            );

            expect(screen.getByText('Open Menu')).toBeInTheDocument();
        });

        it('should render with custom className', () => {
            render(
                <MenuPrimitive.Root>
                    <MenuPrimitive.Trigger className="px-4 py-2 bg-blue-900 text-gray-50 rounded">
                        <span>Open Menu</span>
                    </MenuPrimitive.Trigger>
                </MenuPrimitive.Root>
            );

            const triggerButton = screen.getByText('Open Menu').closest('button');
            expect(triggerButton).toHaveClass('px-4', 'py-2', 'bg-blue-900', 'text-gray-50', 'rounded');
        });

        it('should handle asChild prop', () => {
            render(
                <MenuPrimitive.Root>
                    <MenuPrimitive.Trigger asChild>
                        <span>Open Menu</span>
                    </MenuPrimitive.Trigger>
                </MenuPrimitive.Root>
            );

            expect(screen.getByText('Open Menu')).toBeInTheDocument();
        });

        it('should return null when used outside MenuPrimitive.Root context', () => {
            const { container } = render(
                <MenuPrimitive.Trigger>
                    <span>Open Menu</span>
                </MenuPrimitive.Trigger>
            );

            expect(container.firstChild).toBeNull();
        });
    });

    describe('MenuPrimitive.Item', () => {
        it('should render menu item', () => {
            render(
                <MenuPrimitive.Root>
                    <MenuPrimitive.Item>
                        <span>Menu Item</span>
                    </MenuPrimitive.Item>
                </MenuPrimitive.Root>
            );

            expect(screen.getByText('Menu Item')).toBeInTheDocument();
        });

        it('should render with custom className', () => {
            render(
                <MenuPrimitive.Root>
                    <MenuPrimitive.Item className="px-4 py-2 hover:bg-gray-100 cursor-pointer rounded">
                        <span>Menu Item</span>
                    </MenuPrimitive.Item>
                </MenuPrimitive.Root>
            );

            const itemButton = screen.getByText('Menu Item').closest('button');
            expect(itemButton).toHaveClass('px-4', 'py-2', 'hover:bg-gray-100', 'cursor-pointer', 'rounded');
        });

        it('should handle label prop', () => {
            render(
                <MenuPrimitive.Root>
                    <MenuPrimitive.Item label="Test Label">
                        <span>Menu Item</span>
                    </MenuPrimitive.Item>
                </MenuPrimitive.Root>
            );

            expect(screen.getByText('Menu Item')).toBeInTheDocument();
        });

        it('should return null when used outside MenuPrimitive.Root context', () => {
            const { container } = render(
                <MenuPrimitive.Item>
                    <span>Menu Item</span>
                </MenuPrimitive.Item>
            );

            expect(container.firstChild).toBeNull();
        });

        it('should support asChild prop and render span element', () => {
            render(
                <MenuPrimitive.Root defaultOpen={true}>
                    <MenuPrimitive.Content>
                        <MenuPrimitive.Item asChild>
                            <span>Custom Item</span>
                        </MenuPrimitive.Item>
                    </MenuPrimitive.Content>
                </MenuPrimitive.Root>
            );

            const el = screen.getByText('Custom Item');
            expect(el).toBeInTheDocument();
            expect(el.tagName).toBe('SPAN');
            expect(el.closest('button')).toBeNull();
        });

        it('should not trigger onSelect or close when disabled', async() => {
            const onSelect = jest.fn();

            render(
                <MenuPrimitive.Root defaultOpen={true}>
                    <MenuPrimitive.Content>
                        <MenuPrimitive.Item disabled onSelect={onSelect}>
                            <span>Disabled Item</span>
                        </MenuPrimitive.Item>
                    </MenuPrimitive.Content>
                </MenuPrimitive.Root>
            );

            const item = screen.getByText('Disabled Item');

            await act(async() => {
                fireEvent.click(item);
            });

            expect(onSelect).not.toHaveBeenCalled();
            expect(screen.getByText('Disabled Item')).toBeInTheDocument();
        });

        it('should call onSelect and close the menu', async() => {
            const onSelect = jest.fn();

            render(
                <MenuPrimitive.Root defaultOpen={true}>
                    <MenuPrimitive.Content>
                        <div>Menu Content</div>
                        <MenuPrimitive.Item onSelect={onSelect}>
                            <span>Selectable Item</span>
                        </MenuPrimitive.Item>
                    </MenuPrimitive.Content>
                </MenuPrimitive.Root>
            );

            await act(async() => {
                fireEvent.click(screen.getByText('Selectable Item'));
            });

            expect(onSelect).toHaveBeenCalledTimes(1);
            await waitFor(() => {
                expect(screen.queryByText('Menu Content')).not.toBeInTheDocument();
            });
        });

        it('should keep the menu open when onSelect calls event.preventDefault()', async() => {
            const onSelect = jest.fn((event: React.MouseEvent) => event.preventDefault());

            render(
                <MenuPrimitive.Root defaultOpen={true}>
                    <MenuPrimitive.Content>
                        <div>Menu Content</div>
                        <MenuPrimitive.Item onSelect={onSelect}>
                            <span>Selectable Item</span>
                        </MenuPrimitive.Item>
                    </MenuPrimitive.Content>
                </MenuPrimitive.Root>
            );

            await act(async() => {
                fireEvent.click(screen.getByText('Selectable Item'));
            });

            expect(onSelect).toHaveBeenCalledTimes(1);
            expect(screen.getByText('Menu Content')).toBeInTheDocument();
        });

        it('should close the menu when item has no onSelect', async() => {
            render(
                <MenuPrimitive.Root defaultOpen={true}>
                    <MenuPrimitive.Content>
                        <div>Menu Content</div>
                        <MenuPrimitive.Item>
                            <span>Auto-close Item</span>
                        </MenuPrimitive.Item>
                    </MenuPrimitive.Content>
                </MenuPrimitive.Root>
            );

            const item = screen.getByText('Auto-close Item');

            await act(async() => {
                fireEvent.click(item);
            });

            await waitFor(() => {
                expect(screen.queryByText('Menu Content')).not.toBeInTheDocument();
            });
        });
    });

    describe('MenuPrimitive.Content', () => {
        it('should render content when menu is open', () => {
            act(() => {
                render(
                    <MenuPrimitive.Root defaultOpen={true}>
                        <MenuPrimitive.Content>
                            <div>Menu Content</div>
                        </MenuPrimitive.Content>
                    </MenuPrimitive.Root>
                );
            });

            expect(screen.getByText('Menu Content')).toBeInTheDocument();
        });

        it('should not render content when menu is closed', () => {
            render(
                <MenuPrimitive.Root defaultOpen={false}>
                    <MenuPrimitive.Content>
                        <div>Menu Content</div>
                    </MenuPrimitive.Content>
                </MenuPrimitive.Root>
            );

            expect(screen.queryByText('Menu Content')).not.toBeInTheDocument();
        });

        it('should render with custom className', () => {
            render(
                <MenuPrimitive.Root defaultOpen={true}>
                    <MenuPrimitive.Content className="flex flex-col mt-2 bg-gray-1000 border border-gray-200 rounded shadow-lg min-w-[180px]">
                        <div>Menu Content</div>
                    </MenuPrimitive.Content>
                </MenuPrimitive.Root>
            );

            const contentElement = screen.getByText('Menu Content').parentElement?.parentElement;
            expect(contentElement).toHaveClass('flex', 'flex-col', 'mt-2', 'bg-gray-1000', 'border', 'border-gray-200', 'rounded', 'shadow-lg', 'min-w-[180px]');
        });

        it('should apply scroll styles to the inner content container for overflow menus', () => {
            act(() => {
                render(
                    <MenuPrimitive.Root defaultOpen={true}>
                        <MenuPrimitive.Content>
                            <div>Menu Content</div>
                        </MenuPrimitive.Content>
                    </MenuPrimitive.Root>
                );
            });

            const scrollContainer = screen.getByText('Menu Content').parentElement;
            expect(scrollContainer).toHaveStyle({
                overflowY: 'auto',
                overflowX: 'hidden',
                overscrollBehavior: 'contain'
            });
        });

        it('should return null when used outside MenuPrimitive.Root context', () => {
            const { container } = render(
                <MenuPrimitive.Content>
                    <div>Menu Content</div>
                </MenuPrimitive.Content>
            );

            expect(container.firstChild).toBeNull();
        });
    });

    describe('MenuPrimitive.Sub', () => {
        it('should render sub menu', () => {
            render(
                <MenuPrimitive.Sub>
                    <div>Sub Menu</div>
                </MenuPrimitive.Sub>
            );

            expect(screen.getByText('Sub Menu')).toBeInTheDocument();
        });

        it('should render with custom className', () => {
            render(
                <MenuPrimitive.Sub className="flex flex-col">
                    <div>Sub Menu</div>
                </MenuPrimitive.Sub>
            );

            const subElement = screen.getByText('Sub Menu').parentElement;
            expect(subElement).toHaveClass('flex', 'flex-col');
        });

        it('should handle controlled open state', () => {
            const onOpenChange = jest.fn();

            render(
                <MenuPrimitive.Sub open={true} onOpenChange={onOpenChange}>
                    <div>Sub Menu</div>
                </MenuPrimitive.Sub>
            );

            expect(screen.getByText('Sub Menu')).toBeInTheDocument();
        });

        it('should handle defaultOpen prop', () => {
            act(() => {
                render(
                    <MenuPrimitive.Sub defaultOpen={true}>
                        <div>Sub Menu</div>
                    </MenuPrimitive.Sub>
                );
            });

            expect(screen.getByText('Sub Menu')).toBeInTheDocument();
        });
    });

    describe('MenuPrimitive.Portal', () => {
        beforeEach(() => {
            // Mock document.querySelector
            Object.defineProperty(document, 'querySelector', {
                value: jest.fn(() => document.body),
                writable: true
            });
        });

        it('should render portal when menu is open', () => {
            act(() => {
                render(
                    <MenuPrimitive.Root defaultOpen={true}>
                        <MenuPrimitive.Portal>
                            <div>Portal Content</div>
                        </MenuPrimitive.Portal>
                    </MenuPrimitive.Root>
                );
            });

            expect(screen.getByText('Portal Content')).toBeInTheDocument();
        });

        it('should not render portal when menu is closed', () => {
            render(
                <MenuPrimitive.Root defaultOpen={false}>
                    <MenuPrimitive.Portal>
                        <div>Portal Content</div>
                    </MenuPrimitive.Portal>
                </MenuPrimitive.Root>
            );

            expect(screen.queryByText('Portal Content')).not.toBeInTheDocument();
        });

        it('should render portal content into a custom container', () => {
            const container = document.createElement('div');
            document.body.appendChild(container);

            render(
                <MenuPrimitive.Root defaultOpen={true}>
                    <MenuPrimitive.Portal container={container}>
                        <div>Portal Content</div>
                    </MenuPrimitive.Portal>
                </MenuPrimitive.Root>
            );

            expect(container).toContainElement(screen.getByText('Portal Content'));
            container.remove();
        });

        it('keeps the same force-mounted node across open and close', () => {
            const renderMenu = (open: boolean) => (
                <MenuPrimitive.Root open={open} onOpenChange={() => {}}>
                    <MenuPrimitive.Trigger>Trigger</MenuPrimitive.Trigger>
                    <MenuPrimitive.Portal forceMount>
                        <MenuPrimitive.Content>Portal Content</MenuPrimitive.Content>
                    </MenuPrimitive.Portal>
                </MenuPrimitive.Root>
            );
            const { rerender } = render(renderMenu(false));
            const closed = screen.getByText('Portal Content').closest('[data-state]');
            expect(closed).toHaveAttribute('data-state', 'closed');

            rerender(renderMenu(true));
            expect(screen.getByText('Portal Content').closest('[data-state]')).toBe(closed);
            expect(closed).toHaveAttribute('data-state', 'open');

            rerender(renderMenu(false));
            expect(screen.getByText('Portal Content').closest('[data-state]')).toBe(closed);
            expect(closed).toHaveAttribute('data-state', 'closed');
        });

        it('should keep content mounted when forceMount is enabled', () => {
            render(
                <MenuPrimitive.Root defaultOpen={false}>
                    <MenuPrimitive.Portal forceMount>
                        <MenuPrimitive.Content>Portal Content</MenuPrimitive.Content>
                    </MenuPrimitive.Portal>
                </MenuPrimitive.Root>
            );

            expect(screen.getByText('Portal Content').closest('[data-state]')).toHaveAttribute('data-state', 'closed');
        });

        it('should return null when used outside MenuPrimitive.Root context', () => {
            const { container } = render(
                <MenuPrimitive.Portal>
                    <div>Portal Content</div>
                </MenuPrimitive.Portal>
            );

            expect(container.firstChild).toBeNull();
        });
    });

    describe('Complete Menu Integration', () => {
        it('should render a complete menu with all components like in stories', () => {
            act(() => {
                render(
                    <MenuPrimitive.Root defaultOpen={true}>
                        <MenuPrimitive.Trigger className="px-4 py-2 bg-blue-900 text-gray-50 rounded hover:bg-blue-600 focus:outline-hidden focus:ring-2 focus:ring-blue-400">
            Trigger
                        </MenuPrimitive.Trigger>
                        <MenuPrimitive.Portal>
                            <MenuPrimitive.Content className="flex flex-col mt-2 bg-gray-1000 border border-gray-200 rounded shadow-lg min-w-[180px]">
                                <MenuPrimitive.Item className="px-4 py-2 hover:bg-gray-100 cursor-pointer rounded" label="item 1">
                item 1
                                </MenuPrimitive.Item>
                                <MenuPrimitive.Item className="px-4 py-2 hover:bg-gray-100 cursor-pointer rounded" label="item 2">
                item 2
                                </MenuPrimitive.Item>
                                <MenuPrimitive.Item className="px-4 py-2 hover:bg-gray-100 cursor-pointer rounded" label="item 3">
                item 3
                                </MenuPrimitive.Item>
                                <MenuPrimitive.Sub className="flex flex-col" defaultOpen={true}>
                                    <MenuPrimitive.Trigger className="px-4 py-2 hover:bg-gray-100 cursor-pointer rounded">
                  Nested Trigger
                                    </MenuPrimitive.Trigger>
                                    <MenuPrimitive.Content className="flex flex-col mt-2 bg-gray-1000 border border-gray-200 rounded shadow-sm min-w-[160px]">
                                        <MenuPrimitive.Item className="px-4 py-2 hover:bg-gray-100 cursor-pointer rounded" label="Nested item 1">
                    Nested item 1
                                        </MenuPrimitive.Item>
                                        <MenuPrimitive.Item className="px-4 py-2 hover:bg-gray-100 cursor-pointer rounded" label="Nested item 2">
                    Nested item 2
                                        </MenuPrimitive.Item>
                                    </MenuPrimitive.Content>
                                </MenuPrimitive.Sub>
                                <MenuPrimitive.Item className="px-4 py-2 hover:bg-gray-100 cursor-pointer rounded">
                item 4
                                </MenuPrimitive.Item>
                                <MenuPrimitive.Item className="px-4 py-2 hover:bg-gray-100 cursor-pointer rounded">
                item 5
                                </MenuPrimitive.Item>
                            </MenuPrimitive.Content>
                        </MenuPrimitive.Portal>
                    </MenuPrimitive.Root>
                );
            });

            expect(screen.getByText('Nested Trigger')).toBeInTheDocument();
            expect(screen.getByText('item 1')).toBeInTheDocument();
            expect(screen.getByText('item 2')).toBeInTheDocument();
            expect(screen.getByText('item 3')).toBeInTheDocument();
            expect(screen.getByText('Nested item 1')).toBeInTheDocument();
            expect(screen.getByText('Nested item 2')).toBeInTheDocument();
            expect(screen.getByText('item 4')).toBeInTheDocument();
            expect(screen.getByText('item 5')).toBeInTheDocument();
        });

        it('should handle menu interactions', async() => {
            const onOpenChange = jest.fn();

            render(
                <MenuPrimitive.Root onOpenChange={onOpenChange}>
                    <MenuPrimitive.Trigger className="px-4 py-2 bg-blue-900 text-gray-50 rounded">
            Open Menu
                    </MenuPrimitive.Trigger>
                    <MenuPrimitive.Content className="flex flex-col mt-2 bg-gray-1000 border border-gray-200 rounded shadow-lg min-w-[180px]">
                        <MenuPrimitive.Item className="px-4 py-2 hover:bg-gray-100 cursor-pointer rounded">
              Menu Item
                        </MenuPrimitive.Item>
                    </MenuPrimitive.Content>
                </MenuPrimitive.Root>
            );

            const trigger = screen.getByText('Open Menu');

            await act(async() => {
                fireEvent.click(trigger);
            });

            await waitFor(() => {
                expect(onOpenChange).toHaveBeenCalled();
            });
        });
    });
});
