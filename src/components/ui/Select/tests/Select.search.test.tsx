import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as axe from 'axe-core';
import Select from '../Select';

type Fruit = { id: number; name: string };
const fruits: Fruit[] = [{ id: 1, name: 'Apple' }, { id: 2, name: 'Banana' }, { id: 3, name: 'Crème' }];

const open = async(props: Record<string, any> = {}) => {
    const user = userEvent.setup();
    const result = render(
        <form>
            <Select.Root name="fruit" itemToStringLabel={(fruit: Fruit) => fruit.name} itemToStringValue={(fruit: Fruit) => String(fruit.id)} {...props}>
                <Select.Trigger aria-label="Fruit"><Select.Value placeholder="Pick" /></Select.Trigger>
                <Select.Portal><Select.Content>
                    <Select.Search aria-label="Find a fruit" />
                    <Select.Group>
                        <Select.GroupLabel>Fruits</Select.GroupLabel>
                        {fruits.map((fruit) => <Select.Item key={fruit.id} value={fruit}>{fruit.name}</Select.Item>)}
                    </Select.Group>
                    <Select.Empty>No fruit</Select.Empty>
                </Select.Content></Select.Portal>
            </Select.Root>
        </form>
    );
    const trigger = screen.getByRole('combobox', { name: 'Fruit' });
    await user.click(trigger);
    const search = await screen.findByRole('combobox', { name: 'Find a fruit' });
    await waitFor(() => expect(search).toHaveFocus());
    return { user, trigger, search, ...result };
};

test('the search sits outside the listbox, filters it, and Enter picks an object value', async() => {
    const onValueChange = jest.fn();
    const { user, trigger, search, container } = await open({ onValueChange });
    const listbox = screen.getByRole('listbox');
    expect(listbox).not.toContainElement(search);
    expect((await axe.run(document.body, { rules: { region: { enabled: false } } })).violations).toEqual([]);

    await user.keyboard('creme');
    expect(screen.getAllByRole('option')).toHaveLength(1);
    await user.keyboard('{Enter}');
    expect(onValueChange).toHaveBeenLastCalledWith(fruits[2]);
    expect(trigger).toHaveTextContent('Crème');
    expect(trigger).toHaveFocus();
    expect(new FormData(container.querySelector('form') as HTMLFormElement).get('fruit')).toBe('3');
});

test('shows Empty, Space types, and Escape closes the list and clears the text', async() => {
    const { user, trigger, search } = await open();
    await user.keyboard('a b');
    expect(search).toHaveValue('a b');
    expect(screen.getByText('No fruit')).toBeVisible();
    await user.keyboard('{Enter}');
    expect(trigger).toHaveTextContent('Pick');
    await user.keyboard('{Escape}');
    await waitFor(() => expect(trigger).toHaveFocus());
    expect(screen.queryByRole('listbox')).toBeNull();
    await user.click(trigger);
    expect(await screen.findByRole('combobox', { name: 'Find a fruit' })).toHaveValue('');
    expect(screen.getAllByRole('option')).toHaveLength(3);
});
