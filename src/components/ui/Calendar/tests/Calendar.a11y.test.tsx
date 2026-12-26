import React from 'react';
import { fireEvent, render } from '@testing-library/react';
import { axe } from 'test-utils';
import Calendar, { CalendarRootProps } from '../Calendar';

const App = (props: CalendarRootProps) => (
    <Calendar.Root aria-label="Stay" today="2026-07-09" numberOfMonths={2} {...props}>
        <Calendar.Previous>‹</Calendar.Previous>
        <Calendar.MonthSelect />
        <Calendar.YearSelect />
        <Calendar.Next>›</Calendar.Next>
        {[0, 1].map((index) => <Calendar.Month key={index} index={index}><Calendar.Heading /><Calendar.Grid /></Calendar.Month>)}
    </Calendar.Root>
);

describe('Calendar accessibility', () => {
    test.each<[string, CalendarRootProps]>([
        ['single', { defaultValue: '2026-07-14' }],
        ['range with limits', { mode: 'range', defaultValue: { start: '2026-07-14', end: '2026-08-02' }, min: '2026-07-03', max: '2026-08-20', isDateUnavailable: (date) => date === '2026-08-10' }],
        ['disabled', { disabled: true }],
        ['readOnly, outside days', { readOnly: true, showOutsideDays: true }],
        ['Arabic, right to left', { locale: 'ar-EG', dir: 'rtl', defaultValue: '2026-07-14' }]
    ])('has no axe violations: %s', async(_name, props) => {
        const { container } = render(<App {...props} />);
        expect((await axe(container)).violations).toEqual([]);
    }, 30_000);

    test('has none while a range is being picked', async() => {
        const { container } = render(<App mode="range" />);
        fireEvent.click(container.querySelector('[data-date="2026-07-14"]') as Element);
        expect((await axe(container)).violations).toEqual([]);
    }, 30_000);
});
