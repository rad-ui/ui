import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Combobox from '../Combobox';

describe('Combobox.ItemIndicator', () => {
    test('shows in selected items only, and follows multiple selection', async() => {
        const user = userEvent.setup();
        render(
            <Combobox.Root multiple defaultValue={['a']} defaultOpen>
                <Combobox.Trigger aria-label="Letters"><Combobox.Value /></Combobox.Trigger>
                <Combobox.Portal>
                    <Combobox.Content>
                        {['a', 'b'].map((value) => (
                            <Combobox.Item key={value} value={value}>
                                <Combobox.ItemIndicator data-testid={`indicator-${value}`} />
                                {value.toUpperCase()}
                            </Combobox.Item>
                        ))}
                    </Combobox.Content>
                </Combobox.Portal>
            </Combobox.Root>
        );
        expect(screen.getByTestId('indicator-a')).toHaveAttribute('data-state', 'checked');
        expect(screen.queryByTestId('indicator-b')).toBeNull();
        await user.click(screen.getByRole('option', { name: /B/ }));
        expect(screen.getByTestId('indicator-b')).toHaveAttribute('aria-hidden', 'true');
    });
});
