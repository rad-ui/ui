import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import NavigationMenu from '../NavigationMenu';

const RouterLink = React.forwardRef<HTMLAnchorElement, React.ComponentPropsWithoutRef<'a'>>((props, ref) => <a ref={ref} data-router="" {...props} />);
RouterLink.displayName = 'RouterLink';

const Menu = () => (
    <NavigationMenu.Root>
        <NavigationMenu.List data-testid="list">
            <NavigationMenu.Item>
                <NavigationMenu.Trigger>One</NavigationMenu.Trigger>
                <NavigationMenu.Content>
                    <NavigationMenu.Link asChild active><RouterLink href="/a">A</RouterLink></NavigationMenu.Link>
                </NavigationMenu.Content>
            </NavigationMenu.Item>
            <NavigationMenu.Item>
                <NavigationMenu.Trigger>Two</NavigationMenu.Trigger>
                <NavigationMenu.Content>two</NavigationMenu.Content>
            </NavigationMenu.Item>
        </NavigationMenu.List>
        <NavigationMenu.Indicator data-testid="indicator" />
    </NavigationMenu.Root>
);

test('wrapper={false} puts className on the nav, and the list groups the triggers', async() => {
    render(
        <NavigationMenu.Root wrapper={false} className="menu" data-viewport="false">
            <NavigationMenu.List className="list">
                <NavigationMenu.Item><NavigationMenu.Trigger>One</NavigationMenu.Trigger></NavigationMenu.Item>
                <NavigationMenu.Item><NavigationMenu.Trigger>Two</NavigationMenu.Trigger></NavigationMenu.Item>
            </NavigationMenu.List>
        </NavigationMenu.Root>
    );
    const nav = screen.getByRole('navigation');
    expect(nav).toHaveClass('menu');
    expect(screen.getByRole('group').parentElement).toBe(nav);
    expect(screen.getByRole('group')).toHaveClass('list');
    await userEvent.tab();
    expect(screen.getByText('One')).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByText('Two')).toHaveFocus();
});

describe('NavigationMenu List, Indicator and Link asChild', () => {
    test('items without a value open one at a time', async() => {
        const user = userEvent.setup();
        render(<Menu />);
        await user.click(screen.getByText('One'));
        expect(screen.getByText('One')).toHaveAttribute('aria-expanded', 'true');
        expect(screen.getByText('Two')).toHaveAttribute('aria-expanded', 'false');
        expect(screen.getByTestId('list')).toHaveAttribute('data-orientation', 'horizontal');
    });

    test('Link asChild renders the router link once, with a link role', async() => {
        const user = userEvent.setup();
        render(<Menu />);
        await user.click(screen.getByText('One'));
        const link = screen.getByRole('link', { name: 'A' });
        expect(link).toHaveAttribute('data-router');
        expect(link).toHaveAttribute('href', '/a');
        expect(link).toHaveAttribute('aria-current', 'page');
        expect(link.querySelector('a')).toBeNull();
    });

    test('Indicator shows only while a panel is open', async() => {
        const user = userEvent.setup();
        render(<Menu />);
        expect(screen.queryByTestId('indicator')).not.toBeInTheDocument();
        await user.click(screen.getByText('One'));
        expect(screen.getByTestId('indicator')).toHaveAttribute('data-state', 'visible');
    });
});
