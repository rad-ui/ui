import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DropdownMenu from '../DropdownMenu';
import ContextMenu from '~/components/ui/ContextMenu/ContextMenu';

const Account = (props: { closeOnClick?: boolean; disabled?: boolean }) => (
    <DropdownMenu.Root defaultOpen>
        <DropdownMenu.Trigger>Account</DropdownMenu.Trigger>
        <DropdownMenu.Portal>
            <DropdownMenu.Content>
                <DropdownMenu.Item label="Profile">Profile</DropdownMenu.Item>
                <DropdownMenu.LinkItem href="/settings" {...props}>Settings</DropdownMenu.LinkItem>
                <DropdownMenu.Item label="Sign out">Sign out</DropdownMenu.Item>
            </DropdownMenu.Content>
        </DropdownMenu.Portal>
    </DropdownMenu.Root>
);

describe('menu LinkItem', () => {
    test('is a link with the menu item role and item styling', () => {
        render(<Account />);
        const link = screen.getByRole('menuitem', { name: 'Settings' });
        expect(link.tagName).toBe('A');
        expect(link).toHaveAttribute('href', '/settings');
        expect(link).toHaveAttribute('data-slot', 'dropdown-menu-link-item');
    });

    test('passes className to the link', () => {
        render(
            <DropdownMenu.Root defaultOpen>
                <DropdownMenu.Trigger>Account</DropdownMenu.Trigger>
                <DropdownMenu.Portal>
                    <DropdownMenu.Content>
                        <DropdownMenu.LinkItem href="/a" className="mine">A</DropdownMenu.LinkItem>
                    </DropdownMenu.Content>
                </DropdownMenu.Portal>
            </DropdownMenu.Root>
        );
        expect(screen.getByRole('menuitem', { name: 'A' })).toHaveClass('mine');
    });

    test('arrow keys move through it like any item', async() => {
        const user = userEvent.setup();
        render(<Account />);
        screen.getByRole('menuitem', { name: 'Profile' }).focus();
        await user.keyboard('{ArrowDown}');
        expect(screen.getByRole('menuitem', { name: 'Settings' })).toHaveFocus();
        await user.keyboard('{ArrowDown}');
        expect(screen.getByRole('menuitem', { name: 'Sign out' })).toHaveFocus();
    });

    test('following it keeps the menu open by default', () => {
        render(<Account />);
        const link = screen.getByRole('menuitem', { name: 'Settings' });
        const notPrevented = fireEvent.click(link);
        expect(notPrevented).toBe(true);
        expect(screen.getByRole('menu')).toBeInTheDocument();
    });

    test('closeOnClick closes the menu', () => {
        render(<Account closeOnClick />);
        fireEvent.click(screen.getByRole('menuitem', { name: 'Settings' }));
        expect(screen.queryByRole('menu')).toBeNull();
    });

    test('a disabled link does not navigate', () => {
        render(<Account disabled />);
        const link = screen.getByRole('menuitem', { name: 'Settings' });
        expect(link).toHaveAttribute('aria-disabled', 'true');
        expect(fireEvent.click(link)).toBe(false);
    });

    test('asChild merges onto a router link element', () => {
        const RouterLink = React.forwardRef<HTMLAnchorElement, React.ComponentPropsWithoutRef<'a'> & { to: string }>(({ to, ...props }, ref) => <a ref={ref} href={to} data-router="" {...props} />);
        RouterLink.displayName = 'RouterLink';
        render(
            <ContextMenu.Root>
                <ContextMenu.Trigger>Area</ContextMenu.Trigger>
                <ContextMenu.Portal>
                    <ContextMenu.Content>
                        <ContextMenu.LinkItem asChild><RouterLink to="/docs">Docs</RouterLink></ContextMenu.LinkItem>
                    </ContextMenu.Content>
                </ContextMenu.Portal>
            </ContextMenu.Root>
        );
        fireEvent.contextMenu(screen.getByText('Area'));
        const link = screen.getByRole('menuitem', { name: 'Docs' });
        expect(link).toHaveAttribute('href', '/docs');
        expect(link).toHaveAttribute('data-router');
    });
});
