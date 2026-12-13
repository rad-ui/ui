import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Popover from '../Popover/Popover';
import HoverCard from '../HoverCard/HoverCard';
import Select from '../Select/Select';
import Combobox from '../Combobox/Combobox';
import Autocomplete from '../Autocomplete/Autocomplete';
import DropdownMenu from '../DropdownMenu/DropdownMenu';
import ContextMenu from '../ContextMenu/ContextMenu';
import Menubar from '../Menubar/Menubar';
import NavigationMenu from '../NavigationMenu/NavigationMenu';

const backdrop = (slot: string) => document.querySelector(`[data-slot="${slot}-backdrop"]`) as HTMLElement | null;

// Each popup, rendered open, with a Backdrop next to its content.
const openPopups: Array<[string, () => React.ReactElement]> = [
    ['popover', () => (
        <Popover.Root defaultOpen>
            <Popover.Trigger>Open</Popover.Trigger>
            <Popover.Portal><Popover.Backdrop /><Popover.Content>Body</Popover.Content></Popover.Portal>
        </Popover.Root>
    )],
    ['hover-card', () => (
        <HoverCard.Root defaultOpen>
            <HoverCard.Trigger>Open</HoverCard.Trigger>
            <HoverCard.Portal><HoverCard.Backdrop /><HoverCard.Content>Body</HoverCard.Content></HoverCard.Portal>
        </HoverCard.Root>
    )],
    ['select', () => (
        <Select.Root defaultOpen>
            <Select.Trigger aria-label="Fruit" />
            <Select.Portal><Select.Backdrop /><Select.Content><Select.Item value="a">A</Select.Item></Select.Content></Select.Portal>
        </Select.Root>
    )],
    ['combobox', () => (
        <Combobox.Root defaultOpen>
            <Combobox.Trigger aria-label="Fruit"><Combobox.Value /></Combobox.Trigger>
            <Combobox.Portal><Combobox.Backdrop /><Combobox.Content><Combobox.Item value="a">A</Combobox.Item></Combobox.Content></Combobox.Portal>
        </Combobox.Root>
    )],
    ['autocomplete', () => (
        <Autocomplete.Root defaultOpen>
            <Autocomplete.Input aria-label="Fruit" />
            <Autocomplete.Portal><Autocomplete.Backdrop /><Autocomplete.Content><Autocomplete.Item value="a">A</Autocomplete.Item></Autocomplete.Content></Autocomplete.Portal>
        </Autocomplete.Root>
    )],
    ['dropdown-menu', () => (
        <DropdownMenu.Root defaultOpen>
            <DropdownMenu.Trigger>Open</DropdownMenu.Trigger>
            <DropdownMenu.Portal><DropdownMenu.Backdrop /><DropdownMenu.Content><DropdownMenu.Item label="A">A</DropdownMenu.Item></DropdownMenu.Content></DropdownMenu.Portal>
        </DropdownMenu.Root>
    )],
    ['navigation-menu', () => (
        <NavigationMenu.Root defaultValue="a">
            <NavigationMenu.Item value="a">
                <NavigationMenu.Trigger>A<NavigationMenu.Icon>v</NavigationMenu.Icon></NavigationMenu.Trigger>
                <NavigationMenu.Content><NavigationMenu.Link href="#a">Link</NavigationMenu.Link></NavigationMenu.Content>
            </NavigationMenu.Item>
            <NavigationMenu.Backdrop />
        </NavigationMenu.Root>
    )]
];

describe('popup Backdrop parts', () => {
    test.each(openPopups)('%s: renders a presentation layer while open', (slot, tree) => {
        render(tree());
        const node = backdrop(slot);
        expect(node).not.toBeNull();
        expect(node).toHaveAttribute('role', 'presentation');
        expect(node).toHaveAttribute('data-state', 'open');
        expect(node).toHaveAttribute('data-open', '');
    });

    test('popover: absent while closed, pressing it closes the popover', async() => {
        const user = userEvent.setup();
        render(
            <Popover.Root>
                <Popover.Trigger>Open</Popover.Trigger>
                <Popover.Portal><Popover.Backdrop /><Popover.Content>Body</Popover.Content></Popover.Portal>
            </Popover.Root>
        );
        expect(backdrop('popover')).toBeNull();
        await user.click(screen.getByRole('button', { name: 'Open' }));
        const node = backdrop('popover') as HTMLElement;
        expect(node).not.toBeNull();
        expect(node.style.pointerEvents).toBe('');
        await user.click(node);
        expect(screen.queryByText('Body')).toBeNull();
        expect(backdrop('popover')).toBeNull();
    });

    test('popover opened by hover lets the pointer through its backdrop', async() => {
        jest.useFakeTimers();
        try {
            render(
                <Popover.Root openOnHover hoverOpenDelay={0}>
                    <Popover.Trigger>Open</Popover.Trigger>
                    <Popover.Portal><Popover.Backdrop /><Popover.Content>Body</Popover.Content></Popover.Portal>
                </Popover.Root>
            );
            fireEvent.mouseEnter(screen.getByRole('button', { name: 'Open' }));
            fireEvent.mouseMove(screen.getByRole('button', { name: 'Open' }));
            act(() => { jest.runAllTimers(); });
            expect(backdrop('popover')?.style.pointerEvents).toBe('none');
        } finally {
            jest.useRealTimers();
        }
    });

    test('hover card backdrop always lets the pointer through', () => {
        render(openPopups[1][1]());
        expect(backdrop('hover-card')?.style.pointerEvents).toBe('none');
    });

    test('forceMount keeps a closed backdrop mounted and hidden', () => {
        render(
            <Popover.Root>
                <Popover.Trigger>Open</Popover.Trigger>
                <Popover.Backdrop forceMount />
            </Popover.Root>
        );
        const node = backdrop('popover') as HTMLElement;
        expect(node).toHaveAttribute('data-state', 'closed');
        expect(node).toHaveAttribute('hidden');
    });

    test('context menu and menubar backdrops follow their menu', async() => {
        const user = userEvent.setup();
        render(
            <>
                <ContextMenu.Root>
                    <ContextMenu.Trigger>Area</ContextMenu.Trigger>
                    <ContextMenu.Portal><ContextMenu.Backdrop /><ContextMenu.Content><ContextMenu.Item label="Copy">Copy</ContextMenu.Item></ContextMenu.Content></ContextMenu.Portal>
                </ContextMenu.Root>
                <Menubar.Root>
                    <Menubar.Menu>
                        <Menubar.Trigger>File</Menubar.Trigger>
                        <Menubar.Portal><Menubar.Backdrop /><Menubar.Content><Menubar.Item label="New">New</Menubar.Item></Menubar.Content></Menubar.Portal>
                    </Menubar.Menu>
                </Menubar.Root>
            </>
        );
        expect(backdrop('context-menu')).toBeNull();
        expect(backdrop('menubar')).toBeNull();
        fireEvent.contextMenu(screen.getByText('Area'));
        expect(backdrop('context-menu')).toHaveAttribute('data-state', 'open');
        await user.keyboard('{Escape}');
        await user.click(screen.getByRole('menuitem', { name: 'File' }));
        expect(backdrop('menubar')).toHaveAttribute('data-state', 'open');
    });

    test('NavigationMenu.Icon follows its item', () => {
        render(openPopups[6][1]());
        expect(screen.getByText('v')).toHaveAttribute('data-state', 'open');
        expect(screen.getByText('v')).toHaveAttribute('aria-hidden', 'true');
    });
});
