import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-webpack5';
import { CalendarDays } from 'lucide-react';
import DatePicker, { type DateRange } from '../DatePicker';
import Calendar from '~/components/ui/Calendar/Calendar';
import Button from '~/components/ui/Button/Button';
import Field from '~/components/ui/Field/Field';
import Form from '~/components/ui/Form/Form';
import SandboxEditor from '~/components/tools/SandboxEditor/SandboxEditor';

// Preview: the API may still change (knowledge/releases/how-rad-ui-releases-are-made.md).
const meta: Meta<typeof DatePicker> = {
    title: 'WIP/DatePicker',
    component: DatePicker
};

export default meta;
type Story = StoryObj<typeof DatePicker>;

const Popup = () => (
    <DatePicker.Portal>
        <DatePicker.Content sideOffset={6} collisionPadding={8}>
            <DatePicker.Calendar>
                <Calendar.Month>
                    <Calendar.Header>
                        <Calendar.Previous>‹</Calendar.Previous>
                        <Calendar.Heading />
                        <Calendar.Next>›</Calendar.Next>
                    </Calendar.Header>
                    <Calendar.Grid />
                </Calendar.Month>
            </DatePicker.Calendar>
        </DatePicker.Content>
    </DatePicker.Portal>
);

const Icon = () => <CalendarDays width={16} height={16} aria-hidden="true" />;

export const Default: Story = {
    render: () => {
        const [date, setDate] = React.useState<string | null>(null);
        return (
            <SandboxEditor>
                <DatePicker.Root aria-label="Appointment" value={date} onValueChange={setDate}>
                    <DatePicker.Input />
                    <DatePicker.Clear />
                    <DatePicker.Trigger><Icon /></DatePicker.Trigger>
                    <Popup />
                </DatePicker.Root>
                <p className="mt-4 text-sm">Value: {date ?? '—'}</p>
            </SandboxEditor>
        );
    }
};

export const Range: Story = {
    render: () => {
        const [stay, setStay] = React.useState<DateRange>({ start: null, end: null });
        return (
            <SandboxEditor>
                <DatePicker.Root mode="range" aria-label="Stay" value={stay} onValueChange={setStay}>
                    <DatePicker.Input part="start" />
                    <DatePicker.Input part="end" />
                    <DatePicker.Trigger><Icon /></DatePicker.Trigger>
                    <DatePicker.Portal>
                        <DatePicker.Content sideOffset={6} collisionPadding={8}>
                            <DatePicker.Calendar numberOfMonths={2}>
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
                            </DatePicker.Calendar>
                        </DatePicker.Content>
                    </DatePicker.Portal>
                </DatePicker.Root>
                <p className="mt-4 text-sm">Value: {stay.start ?? '—'} to {stay.end ?? '—'}</p>
            </SandboxEditor>
        );
    }
};

export const ButtonOnly: Story = {
    render: () => (
        <SandboxEditor>
            <DatePicker.Root>
                <DatePicker.Trigger><Icon />&nbsp;<DatePicker.Value placeholder="Pick a date" /></DatePicker.Trigger>
                <Popup />
            </DatePicker.Root>
        </SandboxEditor>
    )
};

export const InAForm: Story = {
    render: () => {
        const [saved, setSaved] = React.useState('');
        return (
            <SandboxEditor>
                <Form onFormSubmit={(values) => setSaved(JSON.stringify(values))}>
                    <Field.Root name="delivery" required>
                        <Field.Label>Delivery day</Field.Label>
                        <DatePicker.Root min="2026-07-06" max="2027-07-06" today="2026-07-09">
                            <DatePicker.Input />
                            <DatePicker.Trigger><Icon /></DatePicker.Trigger>
                            <Popup />
                        </DatePicker.Root>
                        <Field.Error />
                    </Field.Root>
                    <Button type="submit" className="mt-4">Save</Button>
                </Form>
                <p className="mt-4 text-sm">Saved: {saved || '—'}</p>
            </SandboxEditor>
        );
    }
};
