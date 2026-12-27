import React from 'react';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DatePicker, { DatePickerRootProps } from '../DatePicker';
import Calendar from '~/components/ui/Calendar/Calendar';
import Dialog from '~/components/ui/Dialog/Dialog';
import Field from '~/components/ui/Field/Field';
import Form from '~/components/ui/Form/Form';
import Theme from '~/components/ui/Theme/Theme';

const Popup = () => (
    <DatePicker.Portal>
        <DatePicker.Content>
            <DatePicker.Calendar>
                <Calendar.Previous>‹</Calendar.Previous>
                <Calendar.Heading />
                <Calendar.Next>›</Calendar.Next>
                <Calendar.Grid />
            </DatePicker.Calendar>
        </DatePicker.Content>
    </DatePicker.Portal>
);

const TestPicker = (props: DatePickerRootProps) => (
    <DatePicker.Root aria-label="Visit" locale="en-US" today="2026-07-09" {...props}>
        <DatePicker.Input part="start" />
        {props.mode === 'range' && <DatePicker.Input part="end" />}
        <DatePicker.Trigger><svg /></DatePicker.Trigger>
        <DatePicker.Clear />
        <Popup />
    </DatePicker.Root>
);

const shown = () => Array.from(document.querySelectorAll('[role="spinbutton"]'), (node) => (node as HTMLInputElement).value || '_').join(' ');
// Role queries over a whole month are slow in jsdom.
const day = (label: string) => {
    const node = Array.from(document.querySelectorAll('[data-date]')).find((button) => button.getAttribute('aria-label')?.includes(label));
    if (!node) throw new Error(`no day ${label}`);
    return node;
};
const focused = () => document.activeElement?.getAttribute('data-date');
const trigger = () => document.querySelector('[data-slot="date-picker-trigger"]') as HTMLElement;
const root = () => document.querySelector('[data-slot="date-picker-root"]') as HTMLElement;
const dialog = () => screen.queryByRole('dialog');

describe('DatePicker popup', () => {
    test('opens on today, picks, closes and returns focus to the trigger', async() => {
        const user = userEvent.setup();
        const onValueChange = jest.fn();
        const onOpenChange = jest.fn((_open, _details) => {});
        render(<TestPicker onValueChange={onValueChange} onOpenChange={onOpenChange} />);
        expect(trigger()).toHaveAccessibleName('Choose date');
        await user.click(trigger());
        expect(dialog()).toHaveAccessibleName('Choose date');
        await waitFor(() => expect(focused()).toBe('2026-07-09'));
        await user.keyboard('{ArrowRight}{Enter}');
        expect(onValueChange).toHaveBeenCalledWith('2026-07-10', expect.objectContaining({ reason: 'item-press' }));
        await waitFor(() => expect(dialog()).toBeNull());
        await waitFor(() => expect(trigger()).toHaveFocus());
        expect(trigger()).toHaveAccessibleName('Change date, July 10, 2026');
        expect(shown()).toBe('07 10 2026');
        expect(onOpenChange.mock.calls.map(([open, details]) => [open, details.reason])).toEqual([[true, 'trigger-press'], [false, 'item-press']]);
    });

    test('picking the current date again closes it', async() => {
        const user = userEvent.setup();
        const onValueChange = jest.fn();
        render(<TestPicker defaultValue="2026-07-20" onValueChange={onValueChange} />);
        await user.click(trigger());
        await waitFor(() => expect(focused()).toBe('2026-07-20'));
        await user.keyboard('{Enter}');
        await waitFor(() => expect(dialog()).toBeNull());
        expect(onValueChange).not.toHaveBeenCalled();
    });

    test('Escape closes without a change; closeOnSelect={false} keeps it open', async() => {
        const user = userEvent.setup();
        const onValueChange = jest.fn();
        render(<TestPicker closeOnSelect={false} onValueChange={onValueChange} />);
        await user.click(trigger());
        await user.click(day('July 14,'));
        expect(dialog()).toBeInTheDocument();
        await user.keyboard('{Escape}');
        await waitFor(() => expect(dialog()).toBeNull());
        expect(onValueChange).toHaveBeenCalledTimes(1);
    });

    test('returns focus to the trigger when it started open', async() => {
        render(<TestPicker defaultOpen />);
        await waitFor(() => expect(focused()).toBe('2026-07-09'));
        fireEvent.keyDown(document.activeElement as Element, { key: 'Escape' });
        await waitFor(() => expect(dialog()).not.toBeInTheDocument());
        await waitFor(() => expect(trigger()).toHaveFocus());
    });

    test('Alt + Down opens it from the field', async() => {
        const user = userEvent.setup();
        render(<TestPicker defaultValue="2026-07-20" />);
        await user.click(screen.getByRole('spinbutton', { name: 'day' }));
        await user.keyboard('{Alt>}{ArrowDown}{/Alt}');
        expect(dialog()).toBeInTheDocument();
        expect(shown()).toBe('07 20 2026');
    });

    test('opens on what was typed', async() => {
        const user = userEvent.setup();
        render(<TestPicker />);
        await user.click(screen.getByRole('spinbutton', { name: 'month' }));
        await user.keyboard('12242027');
        await user.click(trigger());
        await waitFor(() => expect(focused()).toBe('2027-12-24'));
        expect(day('December 24,')).toHaveAttribute('aria-pressed', 'true');
    });

    test('controlled open, cancel() and actionsRef', async() => {
        const user = userEvent.setup();
        const actionsRef = React.createRef<{ close: () => void }>();
        const { rerender } = render(<TestPicker onOpenChange={(_open, details) => details.cancel()} />);
        await user.click(trigger());
        expect(dialog()).toBeNull();
        rerender(<TestPicker actionsRef={actionsRef} />);
        await user.click(trigger());
        expect(dialog()).toBeInTheDocument();
        act(() => actionsRef.current?.close());
        await waitFor(() => expect(dialog()).toBeNull());
    });

    test('disabled and readOnly don\'t open', async() => {
        const user = userEvent.setup();
        const { rerender } = render(<TestPicker readOnly />);
        await user.click(trigger());
        expect(trigger()).toBeDisabled();
        rerender(<TestPicker disabled defaultOpen />);
        expect(dialog()).toBeNull();
    });

    test('cancelling the value keeps the calendar open', async() => {
        const user = userEvent.setup();
        render(<TestPicker onValueChange={(_value, details) => details.cancel()} />);
        await user.click(trigger());
        await user.click(day('July 14,'));
        expect(dialog()).toBeInTheDocument();
        expect(shown()).toBe('_ _ _');
    });

    test('inside a Dialog, Escape closes only the calendar', async() => {
        const user = userEvent.setup();
        render(
            <Dialog.Root defaultOpen>
                <Dialog.Portal>
                    <Dialog.Content><Dialog.Title>Book</Dialog.Title><TestPicker /></Dialog.Content>
                </Dialog.Portal>
            </Dialog.Root>
        );
        await waitFor(() => expect(screen.getByRole('dialog', { name: 'Book' })).toBeInTheDocument());
        await user.click(trigger());
        await waitFor(() => expect(focused()).toBe('2026-07-09'));
        await user.keyboard('{Escape}');
        await waitFor(() => expect(document.querySelector('[data-slot="date-picker-content"]')).toBeNull());
        expect(screen.getByRole('dialog', { name: 'Book' })).toBeInTheDocument();
    });
});

describe('DatePicker range', () => {
    test('picks both ends in the calendar', async() => {
        const user = userEvent.setup();
        const onValueChange = jest.fn();
        render(<TestPicker mode="range" onValueChange={onValueChange} />);
        await user.click(trigger());
        await user.click(day('July 20,'));
        expect(dialog()).toBeInTheDocument();
        expect(shown()).toBe('_ _ _ _ _ _');
        await user.click(day('July 14,'));
        expect(onValueChange).toHaveBeenCalledTimes(1);
        expect(onValueChange).toHaveBeenCalledWith({ start: '2026-07-14', end: '2026-07-20' }, expect.anything());
        await waitFor(() => expect(dialog()).toBeNull());
        expect(shown()).toBe('07 14 2026 07 20 2026');
        expect(trigger().getAttribute('aria-label')).toMatch(/^Change dates, July 14.*20, 2026$/);
    });

    test('Escape gives up the half-picked range first, then closes', async() => {
        const user = userEvent.setup();
        render(<TestPicker mode="range" />);
        await user.click(trigger());
        await user.click(day('July 20,'));
        await user.keyboard('{Escape}');
        expect(dialog()).toBeInTheDocument();
        await user.keyboard('{Escape}');
        await waitFor(() => expect(dialog()).toBeNull());
    });

    test('each input edits its end and has its own name', async() => {
        const user = userEvent.setup();
        const onValueChange = jest.fn();
        render(<TestPicker mode="range" onValueChange={onValueChange} />);
        const end = screen.getByRole('group', { name: 'End date' });
        await user.click(within(screen.getByRole('group', { name: 'Start date' })).getByRole('spinbutton', { name: 'month' }));
        await user.keyboard('07092026');
        expect(onValueChange).toHaveBeenLastCalledWith({ start: '2026-07-09', end: null }, expect.anything());
        await user.click(within(end).getByRole('spinbutton', { name: 'month' }));
        await user.keyboard('07012026');
        expect(onValueChange).toHaveBeenLastCalledWith({ start: '2026-07-09', end: '2026-07-01' }, expect.anything());
        await user.click(document.body);
        // The end is before the start.
        expect(root()).toHaveAttribute('data-invalid');
        const input = document.querySelector('[data-slot="date-form-validation"]') as HTMLInputElement;
        expect(input.validity.rangeUnderflow).toBe(true);
        await user.click(within(end).getByRole('spinbutton', { name: 'day' }));
        await user.keyboard('15');
        expect(root()).not.toHaveAttribute('data-invalid');
    });

    test('typing a range of centuries stays quick', () => {
        const isDateUnavailable = jest.fn(() => false);
        render(<TestPicker mode="range" value={{ start: '0202-01-01', end: '2026-01-01' }} isDateUnavailable={isDateUnavailable} />);
        expect(isDateUnavailable.mock.calls.length).toBeLessThan(20000);
    });

    test('a typed range can\'t run over an unavailable day', () => {
        const isDateUnavailable = (date: string) => date === '2026-07-12';
        const value = { start: '2026-07-10', end: '2026-07-14' };
        const { rerender } = render(<TestPicker mode="range" value={value} isDateUnavailable={isDateUnavailable} />);
        const valid = () => (document.querySelector('[data-slot="date-form-validation"]') as HTMLInputElement).validity.valid;
        expect(valid()).toBe(false);
        rerender(<TestPicker mode="range" value={value} isDateUnavailable={isDateUnavailable} allowUnavailableInRange />);
        expect(valid()).toBe(true);
    });
});

describe('DatePicker without an input', () => {
    const ButtonPicker = (props: DatePickerRootProps) => (
        <DatePicker.Root locale="en-US" today="2026-07-09" {...props}>
            <DatePicker.Trigger><DatePicker.Value placeholder="Pick a date" /></DatePicker.Trigger>
            <Popup />
        </DatePicker.Root>
    );

    test('the button\'s text is its name', () => {
        const { rerender } = render(<ButtonPicker value={null} />);
        expect(trigger()).toHaveAccessibleName('Pick a date');
        rerender(<ButtonPicker value="2026-07-14" />);
        expect(trigger()).toHaveAccessibleName('Jul 14, 2026');
        rerender(<ButtonPicker mode="range" value={{ start: '2026-07-14', end: '2026-07-16' }} />);
        expect(trigger().textContent).toMatch(/^Jul 14\s–\s16, 2026$/);
    });

    test('still submits, validates and is focused by a Form', async() => {
        const user = userEvent.setup();
        const onFormSubmit = jest.fn();
        render(
            <Form onFormSubmit={onFormSubmit}>
                <Field.Root name="visit" required>
                    <Field.Label>Visit</Field.Label>
                    <ButtonPicker />
                    <Field.Error match="valueMissing">Pick a day.</Field.Error>
                </Field.Root>
                <button>Save</button>
            </Form>
        );
        await user.click(screen.getByRole('button', { name: 'Save' }));
        expect(await screen.findByText('Pick a day.')).toBeInTheDocument();
        expect(trigger()).toHaveFocus();
        await user.click(trigger());
        expect(dialog()).toHaveAccessibleName('Visit');
        await user.click(day('July 14,'));
        await waitFor(() => expect(screen.queryByText('Pick a day.')).toBeNull());
        await user.click(screen.getByRole('button', { name: 'Save' }));
        expect(onFormSubmit).toHaveBeenCalledWith({ visit: '2026-07-14' }, expect.anything());
    });
});

describe('DatePicker in forms', () => {
    const submitted = () => Object.fromEntries(new FormData(document.querySelector('form') as HTMLFormElement));

    test('a range submits as an interval, or as two fields', () => {
        const value = { start: '2026-07-10', end: '2026-07-14' };
        const { rerender } = render(<form><TestPicker mode="range" name="stay" value={value} /></form>);
        expect(submitted()).toEqual({ stay: '2026-07-10/2026-07-14' });
        rerender(<form><TestPicker mode="range" startName="from" endName="to" value={value} /></form>);
        expect(submitted()).toEqual({ from: '2026-07-10', to: '2026-07-14' });
        rerender(<form><TestPicker mode="range" name="stay" required value={null} /></form>);
        expect(submitted()).toEqual({ stay: '' });
        expect((document.querySelector('form') as HTMLFormElement).checkValidity()).toBe(false);
        rerender(<form><TestPicker mode="range" value={{ start: '2026-07-10', end: null }} /></form>);
        expect((document.querySelector('form') as HTMLFormElement).checkValidity()).toBe(false);
    });

    test('a reset restores the default', async() => {
        const user = userEvent.setup();
        render(<form><TestPicker name="visit" defaultValue="2026-07-20" /><button type="reset">Reset</button></form>);
        await user.click(screen.getByRole('button', { name: 'Clear' }));
        expect(submitted()).toEqual({ visit: '' });
        expect(screen.getByRole('spinbutton', { name: 'month' })).toHaveFocus();
        await user.click(screen.getByRole('button', { name: 'Reset' }));
        await waitFor(() => expect(submitted()).toEqual({ visit: '2026-07-20' }));
        expect(shown()).toBe('07 20 2026');
    });

    test('clearing drops half-typed segments too', async() => {
        const user = userEvent.setup();
        render(<TestPicker />);
        await user.click(screen.getByRole('spinbutton', { name: 'month' }));
        await user.keyboard('07');
        await user.click(screen.getByRole('button', { name: 'Clear' }));
        expect(shown()).toBe('_ _ _');
    });

    test('problems show after the user has left, not while the calendar is open', async() => {
        const user = userEvent.setup();
        render(<Field.Root required validationMode="onBlur"><Field.Label>Visit</Field.Label><TestPicker aria-label={undefined} /><Field.Error /></Field.Root>);
        await user.click(trigger());
        await waitFor(() => expect(focused()).toBe('2026-07-09'));
        expect(root()).not.toHaveAttribute('data-invalid');
        await user.keyboard('{Escape}');
        await waitFor(() => expect(trigger()).toHaveFocus());
        expect(root()).not.toHaveAttribute('data-invalid');
        await user.tab();
        await waitFor(() => expect(root()).toHaveAttribute('data-invalid'));
    });
});

test('StrictMode, classes and refs', async() => {
    const user = userEvent.setup();
    const ref = React.createRef<HTMLElement>();
    const { container } = render(
        <React.StrictMode>
            <Theme classNamespace="acme">
                <DatePicker.Root ref={ref} locale="en-US" today="2026-07-09" defaultValue="2026-07-20">
                    <DatePicker.Input />
                    <DatePicker.Trigger><svg /></DatePicker.Trigger>
                    <Popup />
                </DatePicker.Root>
            </Theme>
        </React.StrictMode>
    );
    expect(ref.current).toHaveClass('acme-date-picker-root');
    expect(container.querySelector('.acme-date-picker-segment')).toBeInTheDocument();
    await user.click(trigger());
    await waitFor(() => expect(focused()).toBe('2026-07-20'));
    expect(document.querySelector('.acme-date-picker-content')).toBeInTheDocument();
    expect(document.querySelector('.acme-calendar-day')).toBeInTheDocument();
    fireEvent.click(day('July 21,'));
    await waitFor(() => expect(dialog()).toBeNull());
    expect(shown()).toBe('07 21 2026');
});

describe('DatePicker with the consumer\'s own handlers', () => {
    const handlers = () => ({ onClick: jest.fn(), onKeyDown: jest.fn(), onFocus: jest.fn(), onBlur: jest.fn() });
    const Parts = ({ parts, defaultOpen }: { parts: Record<string, Record<string, unknown>>; defaultOpen?: boolean }) => (
        <DatePicker.Root aria-label="Visit" locale="en-US" today="2026-07-09" defaultValue="2026-07-09" defaultOpen={defaultOpen} {...parts.root}>
            <DatePicker.Input {...parts.input} />
            <DatePicker.Trigger {...parts.trigger}><svg /></DatePicker.Trigger>
            <DatePicker.Clear {...parts.clear} />
            <DatePicker.Portal>
                <DatePicker.Content {...parts.content}>
                    <DatePicker.Calendar {...parts.calendar}><Calendar.Grid /></DatePicker.Calendar>
                    <DatePicker.Close {...parts.close}>Close</DatePicker.Close>
                </DatePicker.Content>
            </DatePicker.Portal>
        </DatePicker.Root>
    );
    const part = (name: string) => document.querySelector(`[data-slot="${name}"]`) as HTMLElement;

    test('every part calls them and still works', async() => {
        const user = userEvent.setup();
        const slots: Record<string, string> = {
            root: 'date-picker-root', input: 'date-picker-input', trigger: 'date-picker-trigger', clear: 'date-picker-clear', content: 'date-picker-content', calendar: 'calendar-root', close: 'date-picker-close'
        };
        const parts = Object.fromEntries(Object.keys(slots).map((name) => [name, handlers()]));
        render(<Parts parts={parts} />);

        await user.click(trigger());
        await waitFor(() => expect(focused()).toBe('2026-07-09'));
        await user.click(part('date-picker-close'));
        await waitFor(() => expect(dialog()).not.toBeInTheDocument());
        await waitFor(() => expect(trigger()).toHaveFocus());
        // Alt + Down is the root's own key handler.
        await user.keyboard('{Alt>}{ArrowDown}{/Alt}');
        await waitFor(() => expect(focused()).toBe('2026-07-09'));
        await user.keyboard('{Escape}');
        await waitFor(() => expect(dialog()).not.toBeInTheDocument());
        await user.click(trigger());
        await waitFor(() => expect(focused()).toBe('2026-07-09'));
        Object.entries(slots).forEach(([name, slot]) => {
            const node = part(slot);
            fireEvent.keyDown(node, { key: 'a' });
            fireEvent.focus(node);
            fireEvent.blur(node);
            if (name !== 'clear' && name !== 'trigger' && name !== 'close') fireEvent.click(node);
        });
        fireEvent.click(day('July 14'));
        await waitFor(() => expect(dialog()).not.toBeInTheDocument());
        expect(shown()).toBe('07 14 2026');
        await user.click(part('date-picker-clear'));
        expect(shown()).toBe('_ _ _');
        Object.entries(parts).forEach(([name, set]) => Object.entries(set).forEach(([event, handler]) =>
            expect(`${name} ${event} ${handler.mock.calls.length > 0}`).toBe(`${name} ${event} true`)));
    });

    test('preventDefault() stops ours', () => {
        const stop = { onClick: (event: React.MouseEvent) => event.preventDefault() };
        const { unmount } = render(<Parts parts={{ trigger: stop, clear: stop }} />);
        fireEvent.click(trigger());
        expect(dialog()).not.toBeInTheDocument();
        fireEvent.click(part('date-picker-clear'));
        expect(shown()).toBe('07 09 2026');
        unmount();
        render(<Parts defaultOpen parts={{ close: stop }} />);
        fireEvent.click(part('date-picker-close'));
        expect(part('date-picker-content')).toHaveAttribute('data-state', 'open');
    });
});
