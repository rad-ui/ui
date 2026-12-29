import React from 'react';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Combobox from '../Combobox';
import Select from '../../Select/Select';

test('an item with its own onClick and onKeyDown is still picked, unless it prevents that', async() => {
    const user = userEvent.setup();
    const onValueChange = jest.fn();
    const onClick = jest.fn();
    render(
        <Select.Root onValueChange={onValueChange}>
            <Select.Trigger aria-label="Letter" />
            <Select.Portal><Select.Content>
                <Select.Item value="a" onClick={onClick} onKeyDown={() => {}}>A</Select.Item>
                <Select.Item value="b" onClick={(event: React.MouseEvent) => event.preventDefault()}>B</Select.Item>
            </Select.Content></Select.Portal>
        </Select.Root>
    );
    const picked = () => onValueChange.mock.calls.map(([value]) => value);
    await user.click(screen.getByRole('combobox', { name: 'Letter' }));
    await user.click(await screen.findByRole('option', { name: 'B' }));
    expect(picked()).toEqual([]);
    await user.click(screen.getByRole('option', { name: 'A' }));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(picked()).toEqual(['a']);
});

test('rows and items with their own display are hidden when the text rules them out', async() => {
    const user = userEvent.setup();
    render(
        <Combobox.Root inline grid>
            <Combobox.Search aria-label="Search" />
            <Combobox.Content>
                {['one', 'two'].map((name) => (
                    <Combobox.Row key={name} data-testid={name} style={{ display: 'flex' }}>
                        <Combobox.Item value={name} style={{ display: 'grid' }}>{name}</Combobox.Item>
                    </Combobox.Row>
                ))}
            </Combobox.Content>
        </Combobox.Root>
    );
    await act(async() => {});
    await user.type(screen.getByRole('combobox'), 'tw');
    expect(screen.getByTestId('one')).not.toBeVisible();
    expect(screen.getByText('one').closest('[role="gridcell"]')).toHaveStyle({ display: 'none' });
    expect(screen.getByText('two').closest('[role="gridcell"]')).toHaveStyle({ display: 'grid' });
});
