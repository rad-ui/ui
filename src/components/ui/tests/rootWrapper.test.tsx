import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ContextMenu from '~/components/ui/ContextMenu/ContextMenu';
import DropdownMenu from '~/components/ui/DropdownMenu/DropdownMenu';
import Menubar from '~/components/ui/Menubar/Menubar';
import Select from '~/components/ui/Select/Select';

describe('wrapper={false} on Roots that render a div', () => {
    test('DropdownMenu: the trigger is a direct child of the parent, and the menu works', async() => {
        const onSelect = jest.fn();
        render(
            <section data-testid="parent">
                <DropdownMenu.Root wrapper={false}>
                    <DropdownMenu.Trigger>open</DropdownMenu.Trigger>
                    <DropdownMenu.Portal>
                        <DropdownMenu.Content>
                            <DropdownMenu.Item onSelect={onSelect}>Copy</DropdownMenu.Item>
                            <DropdownMenu.Sub wrapper={false}>
                                <DropdownMenu.SubTrigger>More</DropdownMenu.SubTrigger>
                            </DropdownMenu.Sub>
                        </DropdownMenu.Content>
                    </DropdownMenu.Portal>
                </DropdownMenu.Root>
            </section>
        );
        const trigger = screen.getByText('open');
        expect(trigger.parentElement).toBe(screen.getByTestId('parent'));
        await userEvent.click(trigger);
        expect(screen.getByText('More').parentElement).toBe(screen.getByText('Copy').parentElement);
        await userEvent.click(screen.getByText('Copy'));
        expect(onSelect).toHaveBeenCalledTimes(1);
        expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    });

    test('ContextMenu and Menubar.Menu', () => {
        render(
            <>
                <section data-testid="context">
                    <ContextMenu.Root wrapper={false}><ContextMenu.Trigger>area</ContextMenu.Trigger></ContextMenu.Root>
                </section>
                <Menubar.Root>
                    <Menubar.Menu wrapper={false}><Menubar.Trigger>File</Menubar.Trigger></Menubar.Menu>
                </Menubar.Root>
            </>
        );
        expect(screen.getByText('area').parentElement).toBe(screen.getByTestId('context'));
        expect(screen.getByText('File').parentElement).toBe(screen.getByRole('menubar'));
    });

    test('Select: works, and still submits with its form', async() => {
        render(
            <form data-testid="form">
                <Select.Root wrapper={false} name="fruit" defaultValue="a">
                    <Select.Trigger><Select.Value /></Select.Trigger>
                    <Select.Portal>
                        <Select.Content>
                            <Select.Item value="a">Apple</Select.Item>
                            <Select.Item value="b">Banana</Select.Item>
                        </Select.Content>
                    </Select.Portal>
                </Select.Root>
            </form>
        );
        const form = screen.getByTestId<HTMLFormElement>('form');
        expect(screen.getByRole('combobox').parentElement).toBe(form);
        await userEvent.click(screen.getByRole('combobox'));
        await userEvent.click(screen.getByRole('option', { name: 'Banana' }));
        expect(new FormData(form).get('fruit')).toBe('b');
    });

    test('without a name, a Select in a form still mirrors its value', () => {
        render(
            <form data-testid="form">
                <Select.Root wrapper={false} defaultValue="a"><Select.Trigger><Select.Value /></Select.Trigger></Select.Root>
            </form>
        );
        expect(screen.getByTestId('form').querySelector('select')).toHaveValue('a');
    });
});
