import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Combobox from '../Combobox';

type User = { id: number; name: string };
const users: User[] = [{ id: 1, name: 'Ada' }, { id: 2, name: 'Grace' }, { id: 3, name: 'Linus' }];
const list = (
    <Combobox.Portal><Combobox.Content>
        {users.map((user) => <Combobox.Item key={user.id} value={user}>{user.name}</Combobox.Item>)}
    </Combobox.Content></Combobox.Portal>
);
const rootProps = {
    multiple: true,
    itemToStringLabel: (user: User) => user.name,
    itemToStringValue: (user: User) => String(user.id)
} as const;
const chips = () => screen.queryAllByRole('listitem').map((chip) => chip.textContent);

test('Chip and ChipRemove in the Chips function keep the default keyboard and names', async() => {
    const user = userEvent.setup();
    const onValueChange = jest.fn();
    render(
        <Combobox.Root {...rootProps} defaultValue={users} onValueChange={onValueChange}>
            <Combobox.Trigger aria-label="People" />
            <Combobox.Chips>
                {(chip) => (
                    <Combobox.Chip className="mine">
                        <b>{chip.value.name}</b>
                        <Combobox.ChipRemove>x</Combobox.ChipRemove>
                    </Combobox.Chip>
                )}
            </Combobox.Chips>
            {list}
        </Combobox.Root>
    );
    expect(chips()).toEqual(['Adax', 'Gracex', 'Linusx']);
    expect(screen.getAllByRole('listitem')[0]).toHaveClass('mine');
    screen.getByRole('button', { name: 'Remove Ada' }).focus();
    await user.keyboard('{ArrowRight}{Backspace}');
    expect(onValueChange).toHaveBeenLastCalledWith([users[0], users[2]]);
    expect(screen.getByRole('button', { name: 'Remove Linus' })).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Remove Ada' }));
    expect(chips()).toEqual(['Linusx']);
});

test('Chips takes your own list of chips', async() => {
    const user = userEvent.setup();
    const App = () => {
        const [value, setValue] = React.useState<User[]>([users[0], users[1]]);
        return (
            <Combobox.Root {...rootProps} value={value} onValueChange={setValue}>
                <Combobox.Trigger aria-label="People" />
                <Combobox.Chips getRemoveLabel={(label) => `Drop ${label}`}>
                    {value.map((entry) => (
                        <Combobox.Chip key={entry.id} value={entry}>
                            {entry.name}<Combobox.ChipRemove onClick={(event) => { if (entry.id === 1) event.preventDefault(); }} />
                        </Combobox.Chip>
                    ))}
                </Combobox.Chips>
                {list}
            </Combobox.Root>
        );
    };
    render(<App />);
    expect(chips()).toEqual(['Ada', 'Grace']);
    await user.click(screen.getByRole('button', { name: 'Drop Ada' }));
    expect(chips()).toEqual(['Ada', 'Grace']);
    await user.click(screen.getByRole('button', { name: 'Drop Grace' }));
    expect(chips()).toEqual(['Ada']);
});
