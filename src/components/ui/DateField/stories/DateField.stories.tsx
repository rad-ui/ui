import React from 'react';
import type { Meta, StoryObj } from '@storybook/react-webpack5';
import DateField from '../DateField';
import Button from '~/components/ui/Button/Button';
import Field from '~/components/ui/Field/Field';
import Form from '~/components/ui/Form/Form';
import SandboxEditor from '~/components/tools/SandboxEditor/SandboxEditor';

// Preview: the API may still change (knowledge/releases/how-rad-ui-releases-are-made.md).
const meta: Meta<typeof DateField> = {
    title: 'WIP/DateField',
    component: DateField
};

export default meta;
type Story = StoryObj<typeof DateField>;

export const Default: Story = {
    render: () => {
        const [date, setDate] = React.useState<string | null>(null);
        return (
            <SandboxEditor>
                <DateField.Root aria-label="Date" value={date} onValueChange={setDate}>
                    <DateField.Segments />
                    <DateField.Clear />
                </DateField.Root>
                <p className="mt-4 text-sm">Value: {date ?? '—'}</p>
            </SandboxEditor>
        );
    }
};

export const Locales: Story = {
    render: () => (
        <SandboxEditor>
            <div className="flex flex-col items-start gap-3">
                {['en-US', 'en-GB', 'de', 'fr', 'ja', 'hi', 'mr', 'he', 'fa-IR', 'ar-EG'].map((locale) => (
                    <div key={locale} className="flex items-center gap-3">
                        <code className="w-16 text-sm">{locale}</code>
                        <DateField.Root aria-label={`Date in ${locale}`} locale={locale} defaultValue="2026-07-09" />
                        <DateField.Root aria-label={`Empty date in ${locale}`} locale={locale} />
                    </div>
                ))}
            </div>
        </SandboxEditor>
    )
};

export const InAForm: Story = {
    render: () => {
        const [saved, setSaved] = React.useState('');
        return (
            <SandboxEditor>
                <Form onFormSubmit={(values) => setSaved(JSON.stringify(values))}>
                    <Field.Root name="birthday" required>
                        <Field.Label>Date of birth</Field.Label>
                        <DateField.Root max="2026-12-31" />
                        <Field.Description>As in your passport.</Field.Description>
                        <Field.Error match="valueMissing">Enter the whole date.</Field.Error>
                        <Field.Error match="patternMismatch">There's no such day.</Field.Error>
                        <Field.Error match="rangeOverflow">Enter a date in the past.</Field.Error>
                    </Field.Root>
                    <div className="mt-4 flex gap-2">
                        <Button type="submit">Save</Button>
                        <Button type="reset" variant="outline">Reset</Button>
                    </div>
                </Form>
                <p className="mt-4 text-sm">Saved: {saved || '—'}</p>
            </SandboxEditor>
        );
    }
};
