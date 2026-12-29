import React from 'react';
import { act, render, screen } from '@testing-library/react';
import Combobox from '../Combobox';
import Autocomplete from '../../Autocomplete/Autocomplete';

// While a long list filters, the browser queues the keys that follow and hands them over as soon as the
// text's update is done. `act` would hide that by finishing all work between events.
const env = globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean };

const typeAndPressEnter = async(input: HTMLInputElement, text: string) => {
    env.IS_REACT_ACT_ENVIRONMENT = false;
    try {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(input, text);
        input.dispatchEvent(new Event('input', { bubbles: true }));
        await Promise.resolve();
        input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
        await new Promise((resolve) => setTimeout(resolve, 20));
    } finally {
        env.IS_REACT_ACT_ENVIRONMENT = true;
    }
};

const names = ['Go', 'Python', 'TypeScript'];

test('Enter right after typing picks the first match, not the old highlight', async() => {
    const onValueChange = jest.fn();
    render(
        <Combobox.Root inline onValueChange={onValueChange}>
            <Combobox.Search aria-label="Search" />
            <Combobox.Content>{names.map((name) => <Combobox.Item key={name} value={name}>{name}</Combobox.Item>)}</Combobox.Content>
        </Combobox.Root>
    );
    await act(async() => {});
    await typeAndPressEnter(screen.getByRole('combobox'), 'ty');
    expect(onValueChange.mock.calls.map(([value]) => value)).toEqual(['TypeScript']);
});

test('Autocomplete with autoHighlight does the same', async() => {
    const onValueChange = jest.fn();
    render(
        <Autocomplete.Root autoHighlight defaultOpen onValueChange={onValueChange}>
            <Autocomplete.Input aria-label="Search" />
            <Autocomplete.Portal><Autocomplete.Content>
                {names.map((name) => <Autocomplete.Item key={name} value={name}>{name}</Autocomplete.Item>)}
            </Autocomplete.Content></Autocomplete.Portal>
        </Autocomplete.Root>
    );
    await act(async() => {});
    const input = screen.getByRole<HTMLInputElement>('combobox');
    await typeAndPressEnter(input, 'ty');
    expect(input).toHaveValue('TypeScript');
});
