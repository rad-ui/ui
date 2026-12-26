import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-webpack5';
import Calendar, { type DateRange } from '../Calendar';
import SandboxEditor from '~/components/tools/SandboxEditor/SandboxEditor';

// Preview: the API may still change (knowledge/releases/how-rad-ui-releases-are-made.md).
const meta: Meta<typeof Calendar> = {
    title: 'WIP/Calendar',
    component: Calendar
};

export default meta;
type Story = StoryObj<typeof Calendar>;

const Header = () => (
    <Calendar.Header>
        <Calendar.Previous>‹</Calendar.Previous>
        <Calendar.Heading />
        <Calendar.Next>›</Calendar.Next>
    </Calendar.Header>
);

export const Default: Story = {
    render: () => {
        const [date, setDate] = React.useState<string | null>('2026-07-09');
        return (
            <SandboxEditor>
                <Calendar.Root aria-label="Appointment" value={date} onValueChange={setDate}>
                    <Calendar.Month>
                        <Header />
                        <Calendar.Grid />
                    </Calendar.Month>
                </Calendar.Root>
                <p className="mt-4 text-sm">Value: {date ?? '—'}</p>
            </SandboxEditor>
        );
    }
};

export const RangeOverTwoMonths: Story = {
    render: () => {
        const [stay, setStay] = React.useState<DateRange>({ start: '2026-07-28', end: '2026-08-04' });
        return (
            <SandboxEditor>
                <Calendar.Root mode="range" aria-label="Stay" numberOfMonths={2} value={stay} onValueChange={setStay} isDateUnavailable={(date) => date === '2026-08-10'}>
                    <Calendar.Header>
                        <Calendar.Previous>‹</Calendar.Previous>
                        <Calendar.Next>›</Calendar.Next>
                    </Calendar.Header>
                    {[0, 1].map((index) => (
                        <Calendar.Month key={index} index={index}>
                            <Calendar.Heading />
                            <Calendar.Grid />
                        </Calendar.Month>
                    ))}
                </Calendar.Root>
                <p className="mt-4 text-sm">Value: {stay.start} to {stay.end}</p>
            </SandboxEditor>
        );
    }
};

export const MonthAndYearSelects: Story = {
    render: () => (
        <SandboxEditor>
            <Calendar.Root aria-label="Date of birth" defaultMonth="1991-04" max="2026-12-31" fixedWeeks showOutsideDays>
                <Calendar.Month>
                    <Calendar.Header>
                        <Calendar.Previous>‹</Calendar.Previous>
                        <Calendar.MonthSelect />
                        <Calendar.YearSelect fromYear={1920} />
                        <Calendar.Next>›</Calendar.Next>
                    </Calendar.Header>
                    <Calendar.Grid />
                </Calendar.Month>
            </Calendar.Root>
        </SandboxEditor>
    )
};

export const LimitsAndUnavailableDays: Story = {
    render: () => {
        const isWeekend = (date: string) => [0, 6].includes(new Date(`${date}T00:00Z`).getUTCDay());
        return (
            <SandboxEditor>
                <Calendar.Root aria-label="Delivery" today="2026-07-09" min="2026-07-06" max="2026-08-14" isDateUnavailable={isWeekend}>
                    <Calendar.Month>
                        <Header />
                        <Calendar.Grid />
                    </Calendar.Month>
                </Calendar.Root>
            </SandboxEditor>
        );
    }
};

export const CustomDays: Story = {
    render: () => (
        <SandboxEditor>
            <Calendar.Root aria-label="Flight" today="2026-07-09" defaultValue="2026-07-16">
                <Calendar.Month>
                    <Header />
                    <Calendar.Grid>
                        <Calendar.Weekdays format="narrow" />
                        <Calendar.Weeks>
                            {(day) => <Calendar.Day day={day}>{day.text}<small style={{ fontSize: '0.625rem' }}>£{40 + (Number(day.date.slice(-2)) * 7) % 50}</small></Calendar.Day>}
                        </Calendar.Weeks>
                    </Calendar.Grid>
                </Calendar.Month>
            </Calendar.Root>
        </SandboxEditor>
    )
};

export const Arabic: Story = {
    render: () => (
        <SandboxEditor>
            <Calendar.Root aria-label="التاريخ" dir="rtl" locale="ar-EG" mode="range" defaultValue={{ start: '2026-07-09', end: '2026-07-14' }}>
                <Calendar.Month>
                    <Calendar.Header>
                        <Calendar.Previous aria-label="الشهر السابق">›</Calendar.Previous>
                        <Calendar.Heading />
                        <Calendar.Next aria-label="الشهر التالي">‹</Calendar.Next>
                    </Calendar.Header>
                    <Calendar.Grid />
                </Calendar.Month>
            </Calendar.Root>
        </SandboxEditor>
    )
};
