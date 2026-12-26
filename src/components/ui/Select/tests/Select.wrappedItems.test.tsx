import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Select from '../Select';

// The shape most apps use: items and content wrapped in their own components.
const Item = ({ value, children }: { value: string; children: React.ReactNode }) => (
    <Select.Item value={value}>
        <Select.ItemIndicator>✓</Select.ItemIndicator>
        <Select.ItemText>{children}</Select.ItemText>
    </Select.Item>
);

const Fruit = ({ labels = { a: 'Apple', b: 'Banana' }, ...props }: { labels?: Record<string, string> } & Partial<React.ComponentProps<typeof Select.Root>>) => (
    <Select.Root {...props}>
        <Select.Trigger><Select.Value placeholder="Pick a fruit" /></Select.Trigger>
        <Select.Portal>
            <Select.Content>
                {Object.entries(labels).map(([value, label]) => <Item key={value} value={value}>{label}</Item>)}
            </Select.Content>
        </Select.Portal>
    </Select.Root>
);

describe('Select with items inside custom components', () => {
    test('shows the selected label before the list has opened', () => {
        render(<Fruit defaultValue="b" />);
        expect(screen.getByRole('combobox')).toHaveTextContent('Banana');
        // The probe that found it stays out of the page.
        expect(document.querySelectorAll('[data-slot="select-item"], [data-slot="select-content"]')).toHaveLength(0);
    });

    test('follows a controlled value and changed labels while closed', () => {
        const { rerender } = render(<Fruit value="a" />);
        expect(screen.getByRole('combobox')).toHaveTextContent('Apple');
        rerender(<Fruit value="b" />);
        expect(screen.getByRole('combobox')).toHaveTextContent('Banana');
        rerender(<Fruit value="b" labels={{ a: 'Pomme', b: 'Banane' }} />);
        expect(screen.getByRole('combobox')).toHaveTextContent('Banane');
    });

    test('labels from `items` win, and a value without an item shows as it is', () => {
        const { rerender } = render(<Fruit value="b" items={{ b: 'From items' }} />);
        expect(screen.getByRole('combobox')).toHaveTextContent('From items');
        rerender(<Fruit value="zzz" />);
        expect(screen.getByRole('combobox')).toHaveTextContent('zzz');
    });

    test('opening and picking still works', async () => {
        const user = userEvent.setup();
        render(<Fruit defaultValue="b" />);
        await user.click(screen.getByRole('combobox'));
        await user.click(screen.getByRole('option', { name: /Apple/ }));
        expect(screen.getByRole('combobox')).toHaveTextContent('Apple');
    });
});
