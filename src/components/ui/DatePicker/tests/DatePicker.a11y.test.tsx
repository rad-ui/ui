import React from 'react';
import { render, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'test-utils';
import DatePicker, { DatePickerRootProps } from '../DatePicker';
import Calendar from '~/components/ui/Calendar/Calendar';

const App = (props: DatePickerRootProps) => (
    <DatePicker.Root aria-label="Stay" today="2026-07-09" {...props}>
        <DatePicker.Input part="start" />
        {props.mode === 'range' && <DatePicker.Input part="end" />}
        <DatePicker.Trigger><svg aria-hidden="true" /></DatePicker.Trigger>
        <DatePicker.Clear />
        <DatePicker.Portal>
            <DatePicker.Content>
                <DatePicker.Calendar><Calendar.Previous>‹</Calendar.Previous><Calendar.Heading /><Calendar.Next>›</Calendar.Next><Calendar.Grid /></DatePicker.Calendar>
                <DatePicker.Close>Done</DatePicker.Close>
            </DatePicker.Content>
        </DatePicker.Portal>
    </DatePicker.Root>
);

describe('DatePicker accessibility', () => {
    test.each<[string, DatePickerRootProps]>([
        ['single', { defaultValue: '2026-07-14' }],
        ['range', { mode: 'range', defaultValue: { start: '2026-07-14', end: '2026-07-20' } }]
    ])('has no axe violations, closed or open: %s', async(_name, props) => {
        const user = userEvent.setup();
        const { container } = render(<App {...props} />);
        expect((await axe(container)).violations).toEqual([]);
        await user.click(container.querySelector('[data-slot="date-picker-trigger"]') as Element);
        await waitFor(() => expect(document.activeElement).toHaveAttribute('data-date', '2026-07-14'));
        expect((await axe(document.body)).violations).toEqual([]);
    }, 30_000);
});
