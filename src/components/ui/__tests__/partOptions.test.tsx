import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Avatar from '../Avatar/Avatar';
import Combobox from '../Combobox/Combobox';
import DropdownMenu from '../DropdownMenu/DropdownMenu';
import ScrollArea from '../ScrollArea/ScrollArea';
import Slider from '../Slider/Slider';
import Toggle from '../Toggle/Toggle';

test('Toggle still toggles with an onClick, unless it prevents the default', async() => {
    const onClick = jest.fn();
    const { rerender } = render(<Toggle onClick={onClick}>Bold</Toggle>);
    const toggle = screen.getByRole('button', { name: 'Bold' });
    await userEvent.click(toggle);
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    rerender(<Toggle onClick={(event) => event.preventDefault()}>Bold</Toggle>);
    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-pressed', 'true');
});

test('a disabled Slider.Thumb stays put while the others move, and is not pushed', () => {
    render(
        <Slider.Root defaultValue={[20, 22]} thumbCollisionBehavior="push">
            <Slider.Thumb index={0} aria-label="Min" disabled />
            <Slider.Thumb index={1} aria-label="Max" />
        </Slider.Root>
    );
    const min = screen.getByRole('slider', { name: 'Min' });
    const max = screen.getByRole('slider', { name: 'Max' });
    expect(min).toHaveAttribute('aria-disabled', 'true');
    fireEvent.keyDown(min, { key: 'ArrowRight' });
    expect(min).toHaveAttribute('aria-valuenow', '20');
    fireEvent.keyDown(max, { key: 'PageDown' });
    expect(max).toHaveAttribute('aria-valuenow', '20');
    expect(min).toHaveAttribute('aria-valuenow', '20');
});

describe('Combobox.Chips keyboard', () => {
    const setup = () => render(
        <Combobox.Root multiple defaultValue={['go', 'rust', 'zig']}>
            <Combobox.Chips /><Combobox.Trigger />
            <Combobox.Content><Combobox.Item value="go">Go</Combobox.Item></Combobox.Content>
        </Combobox.Root>
    );
    const remove = (name: string) => screen.getByRole('button', { name: `Remove ${name}` });

    test('arrows move between chips; removing one keeps focus on the next, then the trigger', async() => {
        setup();
        act(() => remove('Go').focus());
        await userEvent.keyboard('{ArrowRight}');
        expect(remove('rust')).toHaveFocus();
        await userEvent.keyboard('{Backspace}');
        expect(remove('zig')).toHaveFocus();
        await userEvent.keyboard('{Delete}');
        expect(remove('Go')).toHaveFocus();
        await userEvent.keyboard('{Enter}');
        expect(screen.queryByRole('listitem')).toBeNull();
        expect(screen.getByRole('combobox')).toHaveFocus();
    });
});

test('a submenu with openOnHover={false} opens on click only', async() => {
    const user = userEvent.setup();
    render(
        <DropdownMenu.Root open>
            <DropdownMenu.Trigger>Menu</DropdownMenu.Trigger>
            <DropdownMenu.Content>
                <DropdownMenu.Sub openOnHover={false}>
                    <DropdownMenu.SubTrigger>Share</DropdownMenu.SubTrigger>
                    <DropdownMenu.Content><DropdownMenu.Item>Email</DropdownMenu.Item></DropdownMenu.Content>
                </DropdownMenu.Sub>
            </DropdownMenu.Content>
        </DropdownMenu.Root>
    );
    const share = screen.getByRole('menuitem', { name: 'Share' });
    await user.hover(share);
    await act(() => new Promise((resolve) => setTimeout(resolve, 200)));
    expect(screen.queryByRole('menuitem', { name: 'Email' })).toBeNull();
    await user.click(share);
    expect(await screen.findByRole('menuitem', { name: 'Email' })).toBeInTheDocument();
});

test('ScrollArea.Scrollbar forceMount keeps it laid out with nothing to scroll', () => {
    render(
        <ScrollArea.Root>
            <ScrollArea.Viewport>Short</ScrollArea.Viewport>
            <ScrollArea.Scrollbar data-testid="plain" />
            <ScrollArea.Scrollbar data-testid="kept" orientation="horizontal" forceMount />
        </ScrollArea.Root>
    );
    expect(screen.getByTestId('plain')).toHaveStyle({ display: 'none' });
    expect(screen.getByTestId('kept')).not.toHaveStyle({ display: 'none' });
    expect(screen.getByTestId('kept')).toHaveAttribute('data-state', 'hidden');
});

test('Avatar.Image forceMount stays after an error', () => {
    render(<Avatar.Root><Avatar.Image src="broken.png" alt="Ada" forceMount /><Avatar.Fallback>A</Avatar.Fallback></Avatar.Root>);
    fireEvent.error(screen.getByAltText('Ada'));
    expect(screen.getByAltText('Ada')).toHaveAttribute('data-state', 'error');
    expect(screen.getByText('A')).toBeInTheDocument();
});

test('clicking in Combobox.Search keeps the list open', async() => {
    const onClick = jest.fn();
    render(
        <Combobox.Root>
            <Combobox.Trigger />
            <Combobox.Content><Combobox.Search onClick={onClick} /><Combobox.Item value="go">Go</Combobox.Item></Combobox.Content>
        </Combobox.Root>
    );
    await userEvent.click(screen.getByRole('combobox'));
    await userEvent.click(screen.getByPlaceholderText('Search...'));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('option', { name: 'Go' })).toBeInTheDocument();
});
