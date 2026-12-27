import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Select from '../Select';
import { renderToString } from '../../tests/ssrHydration';

// A project's own SelectValue and SelectTrigger, as copied from shadcn/ui.
const Value = (props: React.ComponentProps<typeof Select.Value>) => <Select.Value {...props} />;
const Trigger = ({ children }: { children: React.ReactNode }) => (
    <Select.Trigger>
        {children}
        <Select.Icon>▾</Select.Icon>
    </Select.Trigger>
);

const Fruit = ({ children, ...props }: { children: React.ReactNode; defaultValue?: string }) => (
    <Select.Root {...props}>
        <Trigger>{children}</Trigger>
        <Select.Portal>
            <Select.Content>
                <Select.Item value="a">Apple</Select.Item>
                <Select.Item value="b">Banana</Select.Item>
            </Select.Content>
        </Select.Portal>
    </Select.Root>
);

describe('Select.Value inside a custom component', () => {
    test('the trigger keeps its icon when something is selected', async() => {
        const user = userEvent.setup();
        render(<Fruit><Value placeholder="Pick" /></Fruit>);
        const trigger = screen.getByRole('combobox');
        expect(trigger).toHaveTextContent('Pick▾');
        await user.click(trigger);
        await user.click(screen.getByRole('option', { name: 'Banana' }));
        expect(trigger).toHaveTextContent('Banana▾');
    });

    test('also with a default value, and in server HTML', () => {
        const element = <Fruit defaultValue="a"><Value placeholder="Pick" /></Fruit>;
        expect(renderToString(element)).toContain('▾');
        render(element);
        expect(screen.getByRole('combobox')).toHaveTextContent('Apple▾');
    });

    test('without a Value part the label still replaces the children', () => {
        const Placeholder = () => <em>Pick</em>;
        render(<Fruit defaultValue="a"><Placeholder /></Fruit>);
        expect(screen.getByRole('combobox')).toHaveTextContent(/^Apple$/);
    });

    test('Value takes content to show instead of the label', () => {
        const { rerender } = render(<Fruit defaultValue="a"><Select.Value placeholder="Pick"><b>My fruit</b></Select.Value></Fruit>);
        expect(screen.getByRole('combobox')).toHaveTextContent('My fruit▾');
        rerender(<Fruit key="empty"><Select.Value placeholder="Pick"><b>My fruit</b></Select.Value></Fruit>);
        expect(screen.getByRole('combobox')).toHaveTextContent('Pick▾');
    });
});
