import React from 'react';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Autocomplete from '../Autocomplete/Autocomplete';
import Combobox from '../Combobox/Combobox';
import Field from '../Field/Field';
import Select from '../Select/Select';

type User = { id: number; name: string };
const makeUsers = (): User[] => [{ id: 1, name: 'Ada' }, { id: 2, name: 'Grace' }, { id: 3, name: 'Linus' }];
const users = makeUsers();
const byId = { itemToStringValue: (user: User) => String(user.id), itemToStringLabel: (user: User) => user.name };

const trigger = () => screen.getByRole('combobox');
const pick = async(name: string) => userEvent.click(await screen.findByRole('option', { name }));
const submitted = (container: HTMLElement) => new FormData(container.querySelector('form') as HTMLFormElement).getAll('user');

// Items behind a component, so labels can't be read from the element tree.
const Items = ({ list = users, Item }: { list?: User[]; Item: typeof Select.Item | typeof Combobox.Item }) => (
    <>{list.map((user) => <Item key={user.id} value={user}>{user.name}</Item>)}</>
);

describe('Select with object values', () => {
    test('shows the label before opening, returns the object and submits its string', async() => {
        const onValueChange = jest.fn();
        const { container } = render(
            <form>
                <Select.Root name="user" defaultValue={users[1]} onValueChange={onValueChange} {...byId}>
                    <Select.Trigger /><Select.Content><Items Item={Select.Item} /></Select.Content>
                </Select.Root>
            </form>
        );
        expect(trigger()).toHaveTextContent('Grace');
        expect(submitted(container)).toEqual(['2']);
        await userEvent.click(trigger());
        expect(await screen.findByRole('option', { name: 'Grace' })).toHaveAttribute('aria-selected', 'true');
        await pick('Linus');
        expect(onValueChange.mock.calls[0][0]).toBe(users[2]);
        expect(trigger()).toHaveTextContent('Linus');
        expect(submitted(container)).toEqual(['3']);
    });

    test('a new instance of the same object is still the selected option', async() => {
        const App = () => {
            const [value, setValue] = React.useState<User | null>({ id: 2, name: 'Grace' });
            return (
                <Select.Root value={value && { ...value }} onValueChange={setValue} {...byId}>
                    <Select.Trigger /><Select.Content><Items Item={Select.Item} list={makeUsers()} /></Select.Content>
                </Select.Root>
            );
        };
        render(<App />);
        await userEvent.click(trigger());
        expect(await screen.findByRole('option', { name: 'Grace' })).toHaveAttribute('aria-selected', 'true');
        await pick('Ada');
        expect(trigger()).toHaveTextContent('Ada');
    });

    test('{ value, label } objects and numbers need no extra props', async() => {
        const onValueChange = jest.fn();
        const options = [{ value: 'a', label: 'Apple' }, { value: 'b', label: 'Banana' }];
        const { unmount } = render(
            <Select.Root defaultValue={options[0]} onValueChange={onValueChange}>
                <Select.Trigger /><Select.Content>{options.map((option) => <Select.Item key={option.value} value={option}>{option.label}</Select.Item>)}</Select.Content>
            </Select.Root>
        );
        expect(trigger()).toHaveTextContent('Apple');
        await userEvent.click(trigger());
        await pick('Banana');
        expect(onValueChange.mock.calls[0][0]).toBe(options[1]);
        unmount();
        render(
            <Select.Root defaultValue={0} onValueChange={onValueChange}>
                <Select.Trigger /><Select.Content><Select.Item value={0}>None</Select.Item><Select.Item value={1}>One</Select.Item></Select.Content>
            </Select.Root>
        );
        expect(trigger()).toHaveTextContent('None');
        await userEvent.click(trigger());
        await pick('One');
        expect(onValueChange.mock.calls[1][0]).toBe(1);
    });

    test('isItemEqualToValue matches values whose strings differ', async() => {
        render(
            <Select.Root defaultValue={{ id: 1, name: 'Ada (old name)' }} isItemEqualToValue={(a: User, b: User) => a.id === b.id}>
                <Select.Trigger /><Select.Content><Items Item={Select.Item} /></Select.Content>
            </Select.Root>
        );
        await userEvent.click(trigger());
        expect(await screen.findByRole('option', { name: 'Ada' })).toHaveAttribute('aria-selected', 'true');
    });

    test('renderValue and Select.Value get the object', () => {
        render(
            <>
                <Select.Root defaultValue={users[0]} {...byId}><Select.Trigger renderValue={(user: User) => `#${user.id}`} /></Select.Root>
                <Select.Root defaultValue={users[1]} {...byId}><Select.Trigger><Select.Value>{(user: User, label) => `${label} #${user.id}`}</Select.Value></Select.Trigger></Select.Root>
            </>
        );
        expect(screen.getAllByRole('combobox').map((node) => node.textContent)).toEqual(['#1', 'Grace #2']);
    });

    test('a value recreated on every render does not make its Field dirty', () => {
        const App = () => (
            <Field.Root data-testid="field">
                <Select.Root value={{ id: 1, name: 'Ada' }} onValueChange={() => {}} {...byId}><Select.Trigger /></Select.Root>
            </Field.Root>
        );
        const { rerender } = render(<App />);
        rerender(<App />);
        expect(screen.getByTestId('field')).not.toHaveAttribute('data-dirty');
        expect(screen.getByTestId('field')).toHaveAttribute('data-filled');
    });
});

describe('Combobox with object values', () => {
    test('multiple: picks, chips and form values', async() => {
        const onValueChange = jest.fn();
        const { container } = render(
            <form>
                <Combobox.Root multiple name="user" defaultValue={[users[0]]} onValueChange={onValueChange} {...byId}>
                    <Combobox.Chips>{({ value, remove }) => <button type="button" onClick={remove}>{`x ${value.name}`}</button>}</Combobox.Chips>
                    <Combobox.Trigger />
                    <Combobox.Content><Combobox.Search /><Items Item={Combobox.Item} /></Combobox.Content>
                </Combobox.Root>
            </form>
        );
        await userEvent.click(trigger());
        await userEvent.type(screen.getByPlaceholderText('Search...'), 'lin');
        expect(screen.queryByRole('option', { name: 'Grace' })).toBeNull();
        await pick('Linus');
        expect(onValueChange.mock.calls[0][0]).toEqual([users[0], users[2]]);
        expect(submitted(container)).toEqual(['1', '3']);
        await userEvent.click(screen.getByText('x Ada'));
        expect(onValueChange.mock.calls[1][0]).toEqual([users[2]]);
    });

    test('clearing gives null, and strings still give an empty string', async() => {
        const onObject = jest.fn();
        const onString = jest.fn();
        render(
            <>
                <Combobox.Root defaultValue={users[0]} onValueChange={onObject} {...byId}><Combobox.Trigger /><Combobox.Clear aria-label="Clear object" /></Combobox.Root>
                <Combobox.Root defaultValue="a" onValueChange={onString}><Combobox.Trigger /><Combobox.Clear aria-label="Clear string" /></Combobox.Root>
            </>
        );
        await userEvent.click(screen.getByRole('button', { name: 'Clear object' }));
        await userEvent.click(screen.getByRole('button', { name: 'Clear string' }));
        expect(onObject).toHaveBeenCalledWith(null);
        expect(onString).toHaveBeenCalledWith('');
    });

    test('a form reset returns to the default object, and null means nothing selected', async() => {
        const onValueChange = jest.fn();
        const { container } = render(
            <form>
                <Combobox.Root name="user" defaultValue={null} onValueChange={onValueChange} {...byId}>
                    <Combobox.Trigger>Pick one</Combobox.Trigger><Combobox.Content><Items Item={Combobox.Item} /></Combobox.Content>
                </Combobox.Root>
            </form>
        );
        expect(trigger()).toHaveTextContent('Pick one');
        await userEvent.click(trigger());
        await pick('Ada');
        await act(async() => {
            (container.querySelector('form') as HTMLFormElement).reset();
            await new Promise((resolve) => setTimeout(resolve));
        });
        expect(onValueChange).toHaveBeenLastCalledWith(null);
        expect(trigger()).toHaveTextContent('Pick one');
    });
});

test('Autocomplete fills in the text of an object suggestion', async() => {
    const onValueChange = jest.fn();
    render(
        <Autocomplete.Root onValueChange={onValueChange} itemToStringLabel={(user: User) => user.name}>
            <Autocomplete.Input aria-label="User" />
            <Autocomplete.Content>{users.map((user) => <Autocomplete.Item key={user.id} value={user}>{user.name}</Autocomplete.Item>)}</Autocomplete.Content>
        </Autocomplete.Root>
    );
    await userEvent.type(screen.getByRole('combobox', { name: 'User' }), 'gr');
    await pick('Grace');
    expect(onValueChange).toHaveBeenLastCalledWith('Grace');
    expect(screen.getByRole('combobox', { name: 'User' })).toHaveValue('Grace');
});

describe('{ value, label } options passed as items too', () => {
    const options = [{ value: 'a', label: 'Apple' }, { value: 'b', label: 'Banana' }, { value: 'c', label: 'Cherry' }];
    const pickLast = async(rendered: number, props: object, toValue: (option: typeof options[number]) => unknown) => {
        const onValueChange = jest.fn();
        render(
            <Select.Root virtualized items={options} onValueChange={onValueChange} {...props}>
                <Select.Trigger />
                <Select.Content>{options.slice(0, rendered).map((option, index) => <Select.Item key={option.value} index={index} value={toValue(option)}>{option.label}</Select.Item>)}</Select.Content>
            </Select.Root>
        );
        await userEvent.click(trigger());
        // Opening moves focus into the list a moment later.
        await waitFor(() => expect(screen.getByRole('listbox').contains(document.activeElement)).toBe(true));
        await userEvent.keyboard('{End}');
        await userEvent.keyboard('{Enter}');
        expect(trigger()).toHaveTextContent('Cherry');
        return onValueChange.mock.calls[0][0];
    };

    test.each([3, 1])('object items give the object, with %i of 3 rows rendered', async(rendered) => {
        expect(await pickLast(rendered, {}, (option) => option)).toBe(options[2]);
    });

    test.each([3, 1])('also with itemToStringValue, with %i of 3 rows rendered', async(rendered) => {
        expect(await pickLast(rendered, { itemToStringValue: (option: { value: string }) => `id-${option.value}` }, (option) => option)).toBe(options[2]);
    });

    test.each([3, 1])('string items give the string, with %i of 3 rows rendered', async(rendered) => {
        expect(await pickLast(rendered, {}, (option) => option.value)).toBe('c');
    });
});
