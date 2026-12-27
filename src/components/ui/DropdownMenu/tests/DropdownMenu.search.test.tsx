import React from 'react';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as axe from 'axe-core';
import DropdownMenu from '../DropdownMenu';
import ContextMenu from '../../ContextMenu/ContextMenu';

type Parts = typeof DropdownMenu;
const settle = () => act(() => new Promise((resolve) => setTimeout(resolve, 30)));
const active = (input: HTMLElement) => document.getElementById(input.getAttribute('aria-activedescendant') ?? '')?.textContent;

type FileMenuProps = { menu?: Parts; rootProps?: object; searchProps?: object; onPick?: (name: string) => void; subSearch?: boolean; parentSearch?: boolean };

function FileMenu({ menu = DropdownMenu, rootProps, searchProps, onPick, subSearch = false, parentSearch = true }: FileMenuProps) {
    const Menu = menu;
    return (
        <Menu.Root {...rootProps}>
            <Menu.Trigger>File</Menu.Trigger>
            <Menu.Portal><Menu.Content>
                {parentSearch && <Menu.Search aria-label="Find" {...searchProps} />}
                <Menu.Item label="New file" onSelect={() => onPick?.('new')}>New file</Menu.Item>
                <Menu.Item disabled label="New folder">New folder</Menu.Item>
                <Menu.Item onSelect={() => onPick?.('newsletter')}>Newsletter</Menu.Item>
                <Menu.Group data-testid="group">
                    <Menu.GroupLabel>View</Menu.GroupLabel>
                    <Menu.CheckboxItem>Grid</Menu.CheckboxItem>
                </Menu.Group>
                <Menu.Sub>
                    <Menu.SubTrigger>Share</Menu.SubTrigger>
                    <Menu.Portal><Menu.Content>
                        {subSearch && <Menu.Search aria-label="Find in share" />}
                        <Menu.Item label="Email" onSelect={() => onPick?.('email')}>Email</Menu.Item>
                        <Menu.Item label="Copy link">Copy link</Menu.Item>
                    </Menu.Content></Menu.Portal>
                </Menu.Sub>
                <Menu.Empty>No results</Menu.Empty>
            </Menu.Content></Menu.Portal>
        </Menu.Root>
    );
}

const open = async(props: FileMenuProps = {}) => {
    const user = userEvent.setup();
    const result = render(<FileMenu {...props} />);
    const trigger = screen.getByRole('button', { name: 'File' });
    await user.click(trigger);
    await settle();
    return { user, trigger, input: screen.queryByRole('searchbox', { name: 'Find' }) as HTMLElement, ...result };
};

test('the popup is a dialog with an input next to the menu, and the input has focus', async() => {
    const user = userEvent.setup();
    render(<FileMenu />);
    const trigger = screen.getByRole('button', { name: 'File' });
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
    await user.click(trigger);
    await settle();
    const input = screen.getByRole('searchbox', { name: 'Find' });
    const dialog = screen.getByRole('dialog');
    const menu = screen.getByRole('menu');
    expect(trigger).toHaveAttribute('aria-controls', dialog.id);
    expect(dialog).toContainElement(input);
    expect(menu).not.toContainElement(input);
    expect(input).toHaveAttribute('aria-controls', menu.id);
    expect(input).toHaveFocus();
    expect(input).not.toHaveAttribute('aria-activedescendant');
    await user.keyboard('{ArrowDown}');
    expect(active(input)).toBe('New file');
    expect((await axe.run(document.body, { rules: { region: { enabled: false } } })).violations).toEqual([]);
});

test('typing filters, highlights the first match, and Enter picks it', async() => {
    const onPick = jest.fn();
    const { user, input, trigger } = await open({ onPick });
    await user.keyboard('new');
    expect(screen.getAllByRole('menuitem').map((item) => item.textContent)).toEqual(['New file', 'New folder', 'Newsletter']);
    expect(screen.getByTestId('group')).not.toBeVisible();
    expect(active(input)).toBe('New file');
    expect(screen.getByRole('menuitem', { name: 'New file' })).toHaveAttribute('data-highlighted');
    // Past the disabled item and the hidden ones, and around.
    await user.keyboard('{ArrowDown}');
    expect(active(input)).toBe('Newsletter');
    await user.keyboard('{ArrowDown}{ArrowUp}');
    expect(active(input)).toBe('Newsletter');
    expect(input).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(onPick).toHaveBeenCalledWith('newsletter');
    await waitFor(() => expect(trigger).toHaveFocus());
    expect(screen.queryByRole('menu')).toBeNull();

    // It starts empty the next time.
    await user.click(trigger);
    await settle();
    expect(screen.getByRole('searchbox')).toHaveValue('');
    expect(screen.getByTestId('group')).toBeVisible();
});

test('shows Empty when nothing matches, and Enter does nothing', async() => {
    const onPick = jest.fn();
    const onSubmit = jest.fn((event: React.FormEvent) => event.preventDefault());
    const user = userEvent.setup();
    render(<form onSubmit={onSubmit}><FileMenu onPick={onPick} /></form>);
    await user.click(screen.getByRole('button', { name: 'File' }));
    await settle();
    await user.keyboard('zzz');
    expect(screen.getByRole('status')).toHaveTextContent('No results');
    await user.keyboard('{Enter}');
    expect(onPick).not.toHaveBeenCalled();
    expect(onSubmit).not.toHaveBeenCalled();
    await user.clear(screen.getByRole('searchbox'));
    expect(screen.getByRole('status', { hidden: true })).not.toHaveTextContent('No results');
});

test('Escape closes the menu and returns focus; Tab closes it too', async() => {
    const { user, trigger } = await open();
    await user.keyboard('n{Escape}');
    await waitFor(() => expect(trigger).toHaveFocus());
    expect(screen.queryByRole('menu')).toBeNull();
    await user.click(trigger);
    await settle();
    await user.tab();
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull());
});

test('Home, End, arrows and Space edit the text while there is some', async() => {
    const { user, input } = await open();
    await user.keyboard('e');
    const first = active(input);
    await user.keyboard('{Home}n{End} {ArrowLeft}{ArrowLeft}');
    expect(input).toHaveValue('ne ');
    await user.clear(input);
    await user.keyboard('{End}');
    expect(active(input)).toBe('Share');
    await user.keyboard('{Home}');
    expect(active(input)).toBe('New file');
    expect(first).toBeTruthy();
});

test('a checkbox item toggles from the input and keeps its state while filtered out', async() => {
    const { user, input } = await open();
    await user.keyboard('grid{Enter}');
    expect(screen.getByRole('menuitemcheckbox')).toHaveAttribute('aria-checked', 'true');
    await user.clear(input);
    await user.keyboard('new');
    await user.clear(input);
    expect(screen.getByRole('menuitemcheckbox')).toHaveAttribute('aria-checked', 'true');
    // Clicking keeps focus in the input as well.
    await user.click(screen.getByRole('menuitemcheckbox'));
    expect(input).toHaveFocus();
});

test('autoHighlight, filter and controlled text', async() => {
    const onValueChange = jest.fn((_value: string, _details: unknown) => {});
    const { user, input } = await open({ searchProps: { autoHighlight: false, onValueChange, filter: (label: string, query: string) => label.startsWith(query) } });
    await user.keyboard('N');
    expect(onValueChange.mock.calls[0]).toEqual(['N', expect.objectContaining({ reason: 'input-change' })]);
    expect(input).not.toHaveAttribute('aria-activedescendant');
    expect(screen.getAllByRole('menuitem')).toHaveLength(3);
    await user.keyboard('{Escape}');
    expect(onValueChange).toHaveBeenLastCalledWith('', expect.anything());
});

describe('submenus', () => {
    test('a plain submenu opens from the input and hands focus back to it', async() => {
        const { user, input } = await open();
        await user.keyboard('sha');
        expect(active(input)).toBe('Share');
        expect(screen.getByRole('menuitem', { name: 'Share' })).toHaveAttribute('data-highlighted');
        await user.keyboard('{ArrowRight}');
        await waitFor(() => expect(screen.getByRole('menuitem', { name: 'Email' })).toHaveFocus());
        await user.keyboard('{ArrowLeft}');
        await waitFor(() => expect(input).toHaveFocus());
        expect(screen.queryByRole('menuitem', { name: 'Email' })).toBeNull();
        expect(input).toHaveValue('sha');
        expect(active(input)).toBe('Share');
        await user.keyboard('{Enter}');
        await waitFor(() => expect(screen.getByRole('menuitem', { name: 'Email' })).toHaveFocus());
        await user.keyboard('{Escape}');
        await waitFor(() => expect(input).toHaveFocus());
        expect(screen.queryByRole('menuitem', { name: 'Email' })).toBeNull();
    });

    test('a submenu with its own search filters only itself', async() => {
        const onPick = jest.fn();
        const { user, input, trigger } = await open({ subSearch: true, onPick });
        expect(screen.getByRole('menuitem', { name: 'Share' })).toHaveAttribute('aria-haspopup', 'dialog');
        await user.keyboard('{End}{ArrowRight}');
        const subInput = await screen.findByRole('searchbox', { name: 'Find in share' });
        await waitFor(() => expect(subInput).toHaveFocus());
        // Nothing but items and their groups in the menu.
        expect(within(screen.getByRole('menu', { name: 'File', hidden: true })).queryAllByText('', { selector: '[aria-owns]' })).toEqual([]);
        await user.keyboard('ema');
        expect(input).toHaveValue('');
        expect(active(subInput)).toBe('Email');
        expect(screen.getByRole('menuitem', { name: 'New file' })).toBeInTheDocument();
        // ArrowLeft first moves the caret; at the start of the text it closes the submenu.
        await user.keyboard('{ArrowLeft}');
        expect(subInput).toHaveFocus();
        await user.keyboard('{ArrowLeft}{ArrowLeft}{ArrowLeft}');
        await waitFor(() => expect(input).toHaveFocus());
        expect(screen.queryByRole('searchbox', { name: 'Find in share' })).toBeNull();
        await user.keyboard('{ArrowRight}');
        await waitFor(() => expect(screen.getByRole('searchbox', { name: 'Find in share' })).toHaveFocus());
        await user.keyboard('{Escape}');
        await waitFor(() => expect(input).toHaveFocus());
        await user.keyboard('{ArrowRight}');
        await waitFor(() => expect(screen.getByRole('searchbox', { name: 'Find in share' })).toHaveFocus());
        await user.keyboard('ema{Enter}');
        expect(onPick).toHaveBeenCalledWith('email');
        await waitFor(() => expect(trigger).toHaveFocus());
        expect(screen.queryByRole('dialog')).toBeNull();
    });

    test('a searchable submenu in a plain menu', async() => {
        const { user } = await open({ subSearch: true, parentSearch: false });
        const subTrigger = screen.getByRole('menuitem', { name: 'Share' });
        await user.keyboard('{End}');
        await waitFor(() => expect(subTrigger).toHaveFocus());
        await user.keyboard('{ArrowRight}');
        await waitFor(() => expect(screen.getByRole('searchbox')).toHaveFocus());
        // Typing must not reach the parent's typeahead.
        await user.keyboard('n');
        expect(screen.getByRole('searchbox')).toHaveFocus();
        await user.keyboard('{Backspace}{ArrowLeft}');
        await waitFor(() => expect(subTrigger).toHaveFocus());
        expect(screen.queryByRole('searchbox')).toBeNull();
    });

    test('arrows are flipped in RTL', async() => {
        const { user, input } = await open({ subSearch: true, rootProps: { dir: 'rtl' } });
        await user.keyboard('{End}{ArrowRight}');
        expect(screen.queryByRole('searchbox', { name: 'Find in share' })).toBeNull();
        await user.keyboard('{ArrowLeft}');
        await waitFor(() => expect(screen.getByRole('searchbox', { name: 'Find in share' })).toHaveFocus());
        await user.keyboard('{ArrowRight}');
        await waitFor(() => expect(input).toHaveFocus());
    });

    test('filtering out an open submenu closes it', async() => {
        const { user, input } = await open();
        await user.hover(screen.getByRole('menuitem', { name: 'Share' }));
        await waitFor(() => expect(screen.getByRole('menuitem', { name: 'Email' })).toBeInTheDocument());
        expect(input).toHaveFocus();
        await user.keyboard('new');
        await waitFor(() => expect(screen.queryByRole('menuitem', { name: 'Email' })).toBeNull());
        expect(input).toHaveFocus();
    });
});

test('ContextMenu: opens with the input focused, filters and picks', async() => {
    const user = userEvent.setup();
    const onPick = jest.fn();
    render(<FileMenu menu={ContextMenu as unknown as Parts} onPick={onPick} />);
    const trigger = screen.getByRole('button', { name: 'File' });
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
    await user.pointer({ keys: '[MouseRight]', target: trigger });
    await settle();
    const input = screen.getByRole('searchbox');
    expect(input).toHaveFocus();
    await user.keyboard('letter{Enter}');
    expect(onPick).toHaveBeenCalledWith('newsletter');
    expect(within(document.body).queryByRole('menu')).toBeNull();
});
