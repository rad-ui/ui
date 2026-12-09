import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Select from '../Select';
import Combobox from '~/components/ui/Combobox/Combobox';

const plans = [
    { value: 'free', name: 'Free', detail: 'For trying things out' },
    { value: 'pro', name: 'Pro', detail: 'For small teams' }
];

const Plans = (props: Partial<React.ComponentProps<typeof Select.Root>> & { keepMounted?: boolean }) => {
    const { keepMounted, ...rootProps } = props;
    return (
        <Select.Root {...rootProps}>
            <Select.Trigger aria-label="Plan" />
            <Select.Portal>
                <Select.Content>
                    {plans.map((plan) => (
                        <Select.Item key={plan.value} value={plan.value}>
                            <Select.ItemIndicator keepMounted={keepMounted} data-testid={`indicator-${plan.value}`} />
                            <Select.ItemText>{plan.name}</Select.ItemText>
                            <span>{plan.detail}</span>
                        </Select.Item>
                    ))}
                </Select.Content>
            </Select.Portal>
        </Select.Root>
    );
};

describe('Select.ItemText', () => {
    test('only the item text is the label shown in the trigger', () => {
        render(<Plans defaultValue="pro" />);
        expect(screen.getByRole('combobox')).toHaveTextContent(/^Pro$/);
    });

    test('the trigger shows the item text after a pick', async() => {
        const user = userEvent.setup();
        render(<Plans />);
        await user.click(screen.getByRole('combobox'));
        await user.click(screen.getByRole('option', { name: /Free/ }));
        expect(screen.getByRole('combobox')).toHaveTextContent(/^Free$/);
    });

    test('typeahead matches the item text, not other content before it', async() => {
        const user = userEvent.setup();
        render(
            <Select.Root>
                <Select.Trigger aria-label="Plan" />
                <Select.Portal>
                    <Select.Content>
                        <Select.Item value="free"><span>New</span><Select.ItemText>Free</Select.ItemText></Select.Item>
                        <Select.Item value="pro"><span>New</span><Select.ItemText>Pro</Select.ItemText></Select.Item>
                    </Select.Content>
                </Select.Portal>
            </Select.Root>
        );
        await user.click(screen.getByRole('combobox'));
        await user.keyboard('p');
        await waitFor(() => expect(screen.getByRole('option', { name: /Pro/ })).toHaveAttribute('data-active', 'true'));
    });
});

describe('Select.ItemIndicator', () => {
    test('renders only in the selected item', async() => {
        const user = userEvent.setup();
        render(<Plans defaultValue="pro" />);
        await user.click(screen.getByRole('combobox'));
        expect(screen.getByTestId('indicator-pro')).toHaveAttribute('aria-hidden', 'true');
        expect(screen.getByTestId('indicator-pro')).toHaveAttribute('data-state', 'checked');
        expect(screen.queryByTestId('indicator-free')).toBeNull();
    });

    test('keepMounted keeps it in unselected items', async() => {
        const user = userEvent.setup();
        render(<Plans defaultValue="pro" keepMounted />);
        await user.click(screen.getByRole('combobox'));
        expect(screen.getByTestId('indicator-free')).toHaveAttribute('data-state', 'unchecked');
        expect(screen.getByTestId('indicator-free')).not.toHaveAttribute('data-selected');
    });

    test('children replace the default check mark', async() => {
        const user = userEvent.setup();
        render(
            <Select.Root defaultValue="a">
                <Select.Trigger aria-label="Letter" />
                <Select.Portal>
                    <Select.Content>
                        <Select.Item value="a"><Select.ItemIndicator>✓</Select.ItemIndicator>A</Select.Item>
                    </Select.Content>
                </Select.Portal>
            </Select.Root>
        );
        await user.click(screen.getByRole('combobox'));
        expect(screen.getByRole('option')).toHaveTextContent('✓A');
        expect(screen.getByRole('option').querySelector('svg')).toBeNull();
    });
});

describe('items without ItemText keep their old label', () => {
    test('all the item text is the label', () => {
        render(
            <Select.Root defaultValue="a">
                <Select.Trigger aria-label="Letter" />
                <Select.Portal>
                    <Select.Content>
                        <Select.Item value="a">Alpha</Select.Item>
                    </Select.Content>
                </Select.Portal>
            </Select.Root>
        );
        expect(screen.getByRole('combobox')).toHaveTextContent(/^Alpha$/);
    });

    test('Combobox items are unaffected', () => {
        render(
            <Combobox.Root defaultValue="a">
                <Combobox.Trigger aria-label="Letter"><Combobox.Value /></Combobox.Trigger>
                <Combobox.Portal>
                    <Combobox.Content>
                        <Combobox.Item value="a">Alpha</Combobox.Item>
                    </Combobox.Content>
                </Combobox.Portal>
            </Combobox.Root>
        );
        expect(screen.getByText('Alpha')).toBeInTheDocument();
    });
});
