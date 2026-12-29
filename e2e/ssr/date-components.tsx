import React from 'react';
import Theme from '~/components/ui/Theme/Theme';
import Field from '~/components/ui/Field/Field';
import Form from '~/components/ui/Form/Form';
import Calendar from '~/components/ui/Calendar/Calendar';
import DateField from '~/components/ui/DateField/DateField';
import DatePicker, { DatePickerRootProps } from '~/components/ui/DatePicker/DatePicker';

const Shell = ({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) => (
    <Theme appearance={dark ? 'dark' : 'light'} classNamespace="rad-ui">
        <main style={{ padding: 16 }}>{children}</main>
    </Theme>
);

const Month = ({ index = 0, header = true }: { index?: number; header?: boolean }) => (
    <Calendar.Month index={index}>
        {header
            ? <Calendar.Header><Calendar.Previous>‹</Calendar.Previous><Calendar.Heading /><Calendar.Next>›</Calendar.Next></Calendar.Header>
            : <Calendar.Heading />}
        <Calendar.Grid />
    </Calendar.Month>
);

const Popup = ({ months = 1 }: { months?: number }) => (
    <DatePicker.Portal>
        <DatePicker.Content sideOffset={4} collisionPadding={8} data-testid="popup">
            <DatePicker.Calendar numberOfMonths={months}>
                {Array.from({ length: months }, (_, index) => <Month key={index} index={index} />)}
            </DatePicker.Calendar>
        </DatePicker.Content>
    </DatePicker.Portal>
);

const Icon = () => <svg width="16" height="16" aria-hidden="true"><rect width="16" height="16" /></svg>;

/** Says when hydration is over: effects run once everything above is in the page. */
export const Done = () => {
    React.useEffect(() => { (window as unknown as { hydrated: boolean }).hydrated = true; }, []);
    return null;
};

/** Nothing given: the locale, today and the month all come from the browser. */
export const Unknown = () => (
    <Shell>
        <Calendar.Root aria-label="Any day" data-testid="calendar"><Month /></Calendar.Root>
        <DateField.Root aria-label="Any date" />
        <DatePicker.Root aria-label="Any pick" defaultValue="2026-07-09">
            <DatePicker.Trigger><DatePicker.Value /></DatePicker.Trigger>
        </DatePicker.Root>
    </Shell>
);

/** Everything that differs between machines is given. */
export const Known = () => (
    <Shell>
        <Calendar.Root aria-label="Day" data-testid="calendar" locale="fr" today="2026-07-09" defaultValue="2026-07-14"><Month /></Calendar.Root>
        <DateField.Root aria-label="Date" locale="fr" defaultValue="2026-07-14" />
    </Shell>
);

export const StrictUnknown = () => <React.StrictMode><Unknown /></React.StrictMode>;

const useSaved = () => {
    const [saved, setSaved] = React.useState('');
    const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setSaved(JSON.stringify(Object.fromEntries(new FormData(event.currentTarget))));
    };
    return { onSubmit, output: <output data-testid="saved">{saved}</output> };
};

const PickerForm = ({ months, dark, ...props }: DatePickerRootProps & { months?: number; dark?: boolean }) => {
    const { onSubmit, output } = useSaved();
    return (
        <Shell dark={dark}>
            <form onSubmit={onSubmit}>
                <input aria-label="Before" />
                <DatePicker.Root aria-label="Visit" name="visit" locale="en-US" {...props}>
                    <DatePicker.Input part="start" />
                    {props.mode === 'range' && <DatePicker.Input part="end" />}
                    <DatePicker.Clear />
                    <DatePicker.Trigger data-testid="trigger"><Icon /></DatePicker.Trigger>
                    <Popup months={months} />
                </DatePicker.Root>
                <button>Save</button>
                <button type="reset">Reset</button>
            </form>
            {output}
        </Shell>
    );
};

export const Single = () => <PickerForm />;
export const Required = () => <PickerForm required min="2026-07-05" today="2026-07-09" />;
export const Range = () => <PickerForm mode="range" months={2} today="2026-07-09" />;
export const OneMonthRange = () => <PickerForm mode="range" today="2026-07-09" />;
export const DarkRange = () => <PickerForm dark mode="range" today="2026-07-09" defaultValue={{ start: '2026-07-07', end: '2026-07-14' }} isDateUnavailable={(date) => date === '2026-07-20'} min="2026-07-03" />;
export const LightRange = () => <PickerForm mode="range" today="2026-07-09" defaultValue={{ start: '2026-07-07', end: '2026-07-14' }} isDateUnavailable={(date) => date === '2026-07-20'} min="2026-07-03" />;

const LOCALES = ['en-US', 'de', 'he', 'fa-IR', 'ur', 'ar-EG', 'ar-AE', 'ja'];
export const Directions = () => (
    <Shell>
        {LOCALES.map((locale) => (
            <div key={locale} dir={['he', 'fa-IR', 'ur', 'ar-EG', 'ar-AE'].includes(locale) ? 'rtl' : 'ltr'} data-testid={locale}>
                <DateField.Root aria-label={locale} locale={locale} defaultValue="2026-07-09" />
            </div>
        ))}
        <Calendar.Root aria-label="Arabic" dir="rtl" locale="ar-EG" defaultValue="2026-07-09"><Month /></Calendar.Root>
    </Shell>
);

export const InField = () => {
    const [saved, setSaved] = React.useState('');
    return (
        <Shell>
            <Form onFormSubmit={(values) => setSaved(JSON.stringify(values))}>
                <Field.Root name="birthday" required>
                    <Field.Label>Date of birth</Field.Label>
                    <DateField.Root locale="en-US" max="2026-07-09" />
                    <Field.Error match="valueMissing">Enter a date.</Field.Error>
                </Field.Root>
                <button>Save</button>
            </Form>
            <output data-testid="saved">{saved}</output>
        </Shell>
    );
};

/** Open in the server HTML, with nothing known about the user. */
export const StrictOpen = () => (
    <React.StrictMode>
        <Shell>
            <DatePicker.Root aria-label="Visit" defaultOpen>
                <DatePicker.Input />
                <DatePicker.Trigger data-testid="trigger"><Icon /></DatePicker.Trigger>
                <Popup />
            </DatePicker.Root>
        </Shell>
    </React.StrictMode>
);

/** Every part with handlers of its own, in StrictMode. The page counts the calls. */
export const Handlers = () => {
    const own = (part: string) => {
        const count = (type: string) => () => {
            const calls = ((window as unknown as { calls?: Record<string, number> }).calls ??= {});
            calls[`${part} ${type}`] = (calls[`${part} ${type}`] ?? 0) + 1;
        };
        return { onClick: count('click'), onKeyDown: count('keydown'), onFocus: count('focus') };
    };
    return (
        <React.StrictMode>
            <Shell>
                <DatePicker.Root aria-label="Visit" mode="range" locale="en-US" today="2026-07-09" defaultValue={{ start: '2026-07-07', end: '2026-07-14' }} {...own('root')}>
                    <DatePicker.Input part="start" {...own('input')}>{(data) => <DateField.Segment segment={data} {...own('segment')} />}</DatePicker.Input>
                    <DatePicker.Input part="end" />
                    <DatePicker.Clear {...own('clear')} />
                    <DatePicker.Trigger data-testid="trigger" {...own('trigger')}><Icon /></DatePicker.Trigger>
                    <DatePicker.Portal>
                        <DatePicker.Content data-testid="popup" {...own('content')}>
                            <DatePicker.Calendar {...own('calendar')}>
                                <Calendar.Previous {...own('previous')}>‹</Calendar.Previous>
                                <Calendar.Next {...own('next')}>›</Calendar.Next>
                                <Calendar.Grid {...own('grid')}>
                                    <Calendar.Weeks>{(state) => <Calendar.Day day={state} {...own('day')} />}</Calendar.Weeks>
                                </Calendar.Grid>
                            </DatePicker.Calendar>
                            <DatePicker.Close {...own('close')}>Close</DatePicker.Close>
                        </DatePicker.Content>
                    </DatePicker.Portal>
                </DatePicker.Root>
            </Shell>
        </React.StrictMode>
    );
};
