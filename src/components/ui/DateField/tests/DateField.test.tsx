import React from 'react';
import { act, createEvent, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DateField, { DateFieldRootProps } from '../DateField';
import Field from '~/components/ui/Field/Field';
import Form from '~/components/ui/Form/Form';
import Theme from '~/components/ui/Theme/Theme';

const TestField = (props: DateFieldRootProps) => (
    <DateField.Root aria-label="Birthday" locale="en-US" today="2026-07-09" {...props}>
        <DateField.Segments />
        <DateField.Clear />
    </DateField.Root>
);

const segment = (name: string) => screen.getByRole('spinbutton', { name }) as HTMLInputElement;
const shown = () => screen.getAllByRole('spinbutton').map((node) => (node as HTMLInputElement).value || '_').join(' ');
const values = (mock: jest.Mock) => mock.mock.calls.map(([value]) => value);
const paste = (target: Element, text: string) => {
    const event = createEvent.paste(target, { clipboardData: { getData: () => text } });
    fireEvent(target, event);
};

describe('DateField typing', () => {
    test('moves through the segments in the locale\'s order and reports the date once', async() => {
        const user = userEvent.setup();
        const onValueChange = jest.fn();
        render(<TestField onValueChange={onValueChange} />);
        await user.click(segment('month'));
        await user.keyboard('07092026');
        expect(shown()).toBe('07 09 2026');
        expect(onValueChange.mock.calls).toEqual([['2026-07-09', expect.objectContaining({ reason: 'input-change', event: expect.any(Event) })]]);
        expect(segment('year')).toHaveFocus();
    });

    test('a digit that can\'t start a longer number moves on; others wait', async() => {
        const user = userEvent.setup();
        render(<TestField />);
        await user.click(segment('month'));
        await user.keyboard('7');
        expect(segment('day')).toHaveFocus();
        await user.keyboard('3');
        expect(segment('day')).toHaveFocus();
        expect(segment('day')).toHaveValue('3');
        await user.keyboard('1');
        expect(segment('year')).toHaveFocus();
        expect(shown()).toBe('07 31 _');
    });

    test('a number that is too big starts over with its last digit', async() => {
        const user = userEvent.setup();
        render(<TestField />);
        await user.click(segment('month'));
        await user.keyboard('13');
        expect(shown()).toBe('03 _ _');
    });

    test('separators and arrows move between segments', async() => {
        const user = userEvent.setup();
        render(<TestField locale="en-GB" />);
        await user.click(segment('day'));
        await user.keyboard('9/7/26{Tab}');
        expect(shown()).toBe('09 07 2026');
        await user.click(segment('month'));
        await user.keyboard('{ArrowLeft}');
        expect(segment('day')).toHaveFocus();
        await user.keyboard('{ArrowRight}{ArrowRight}');
        expect(segment('year')).toHaveFocus();
    });

    test('a separator typed after a segment moved on by itself skips nothing', async() => {
        const user = userEvent.setup();
        render(<TestField locale="en-GB" defaultValue="2020-01-02" />);
        await user.click(segment('day'));
        await user.keyboard('09/07/2026');
        expect(shown()).toBe('09 07 2026');
    });

    test('retyping a year reports nothing until it is whole', async() => {
        const user = userEvent.setup();
        const onValueChange = jest.fn();
        render(<TestField defaultValue="2026-07-09" onValueChange={onValueChange} />);
        await user.click(segment('year'));
        await user.keyboard('198');
        expect(segment('year')).toHaveValue('198');
        expect(onValueChange).not.toHaveBeenCalled();
        await user.keyboard('5');
        expect(values(onValueChange)).toEqual(['1985-07-09']);
    });

    test('a two-digit year settles when the segment is left; three digits are no year', async() => {
        const user = userEvent.setup();
        const onValueChange = jest.fn();
        render(<TestField defaultValue="2026-07-09" onValueChange={onValueChange} />);
        await user.click(segment('year'));
        await user.keyboard('85{Tab}');
        expect(onValueChange).toHaveBeenLastCalledWith('1985-07-09', expect.objectContaining({ reason: 'input-blur' }));
        await user.click(segment('year'));
        await user.keyboard('202{Tab}');
        expect(shown()).toBe('07 09 _');
        expect(onValueChange).toHaveBeenLastCalledWith(null, expect.anything());
    });

    test('a year is settled before Enter submits', async() => {
        const user = userEvent.setup();
        const onSubmit = jest.fn((event: React.FormEvent<HTMLFormElement>) => {
            event.preventDefault();
            return new FormData(event.currentTarget).get('birthday');
        });
        render(<form onSubmit={onSubmit}><TestField name="birthday" defaultValue="2026-07-09" /><button>Save</button></form>);
        await user.click(segment('year'));
        await user.keyboard('85{Enter}');
        expect(onSubmit).toHaveReturnedWith('1985-07-09');
    });

    test.each([['01', '15'], ['10', '15'], ['15', '11'], ['15', '05'], ['05', '5']])('typing over %s with %s', async(before, typed) => {
        const user = userEvent.setup();
        render(<TestField defaultValue={`2026-07-${before}`} />);
        await user.click(segment('day'));
        await user.keyboard(typed);
        expect(shown()).toBe(`07 ${typed.padStart(2, '0')} 2026`);
    });

    test.each([['end', 2], ['start', 0], ['middle', 1]])('typing with the caret at the %s, not over a selection, starts a new number', async(_name, caret) => {
        const user = userEvent.setup();
        render(<TestField defaultValue="2026-07-22" />);
        await user.click(segment('day'));
        segment('day').setSelectionRange(caret, caret);
        await user.keyboard('9');
        expect(shown()).toBe('07 09 2026');
        await user.click(segment('month'));
        segment('month').setSelectionRange(2, 2);
        await user.keyboard('{Backspace}');
        expect(shown()).toBe('_ 09 2026');
    });

    test('ignores letters', async() => {
        const user = userEvent.setup();
        const onValueChange = jest.fn();
        render(<TestField defaultValue="2026-07-09" onValueChange={onValueChange} />);
        await user.click(segment('month'));
        await user.keyboard('ab');
        expect(shown()).toBe('07 09 2026');
        expect(onValueChange).not.toHaveBeenCalled();
    });

    test('keeps a day that doesn\'t exist as typed, without a value', async() => {
        const user = userEvent.setup();
        const onValueChange = jest.fn();
        const { container } = render(<TestField defaultValue="2026-01-30" onValueChange={onValueChange} />);
        const root = container.querySelector('[data-slot="date-field-root"]');
        await user.click(segment('month'));
        await user.keyboard('2');
        expect(shown()).toBe('02 30 2026');
        expect(values(onValueChange)).toEqual([null]);
        expect(root).not.toHaveAttribute('data-invalid');
        await user.click(document.body);
        expect(root).toHaveAttribute('data-invalid');
        await user.click(segment('day'));
        await user.keyboard('28');
        // Days and months count from the first digit, as in a native date input.
        expect(values(onValueChange)).toEqual([null, '2026-02-02', '2026-02-28']);
        expect(root).not.toHaveAttribute('data-invalid');
    });

    test('Android keyboards that report no key still work', () => {
        render(<TestField />);
        act(() => segment('month').focus());
        fireEvent.keyDown(segment('month'), { key: 'Unidentified', keyCode: 229 });
        fireEvent.change(segment('month'), { target: { value: '1' } });
        fireEvent.change(segment('month'), { target: { value: '12' } });
        expect(shown()).toBe('12 _ _');
        expect(segment('day')).toHaveFocus();
    });
});

describe('DateField keys', () => {
    test('arrows start at today, then step and wrap', async() => {
        const user = userEvent.setup();
        render(<TestField />);
        await user.click(segment('month'));
        await user.keyboard('{ArrowUp}');
        expect(shown()).toBe('07 _ _');
        await user.keyboard('{ArrowUp>6/}');
        expect(shown()).toBe('01 _ _');
        await user.keyboard('{ArrowDown}');
        expect(shown()).toBe('12 _ _');
    });

    test.each([
        ['day', '{PageUp}', '01 01 2026'],
        ['day', '{Home}', '01 01 2026'],
        ['day', '{End}', '01 31 2026'],
        ['month', '{PageUp}', '04 30 2026'],
        ['month', '{ArrowUp}', '02 28 2026'],
        ['month', '{End}', '12 31 2026'],
        ['year', '{PageDown}', '01 31 2016'],
        ['year', '{Home}', '01 31 2000'],
        ['year', '{End}', '01 31 2030']
    ])('%s %s from 31 January', async(unit, key, expected) => {
        const user = userEvent.setup();
        render(<TestField defaultValue="2026-01-31" min="2000-01-01" max="2030-12-31" />);
        await user.click(segment(unit));
        await user.keyboard(key);
        expect(shown()).toBe(expected);
    });

    test('a leap day moves to the 28th when the year has none', async() => {
        const user = userEvent.setup();
        const onValueChange = jest.fn();
        render(<TestField defaultValue="2024-02-29" onValueChange={onValueChange} />);
        await user.click(segment('year'));
        await user.keyboard('{ArrowUp}');
        expect(onValueChange).toHaveBeenLastCalledWith('2025-02-28', expect.objectContaining({ reason: 'keyboard' }));
    });

    test('Backspace empties a segment, then goes back', async() => {
        const user = userEvent.setup();
        const onValueChange = jest.fn();
        render(<TestField defaultValue="2026-07-09" onValueChange={onValueChange} />);
        await user.click(segment('day'));
        await user.keyboard('{Backspace}');
        expect(shown()).toBe('07 _ 2026');
        expect(onValueChange).toHaveBeenLastCalledWith(null, expect.objectContaining({ reason: 'input-clear' }));
        expect(segment('day')).toHaveFocus();
        await user.keyboard('{Backspace}');
        expect(segment('month')).toHaveFocus();
    });

    test('Backspace while typing takes back one digit', async() => {
        const user = userEvent.setup();
        render(<TestField />);
        await user.click(segment('year'));
        await user.keyboard('201{Backspace}');
        expect(segment('year')).toHaveValue('20');
        await user.keyboard('26');
        expect(shown()).toBe('_ _ 2026');
    });

    test('the clear button empties it and goes to the first segment', async() => {
        const user = userEvent.setup();
        const onValueChange = jest.fn();
        render(<TestField defaultValue="2026-07-09" onValueChange={onValueChange} />);
        await user.click(screen.getByRole('button', { name: 'Clear' }));
        expect(shown()).toBe('_ _ _');
        expect(onValueChange).toHaveBeenLastCalledWith(null, expect.objectContaining({ reason: 'clear-press' }));
        expect(segment('month')).toHaveFocus();
        expect(screen.queryByRole('button', { name: 'Clear' })).toBeNull();
    });

    test('readOnly and disabled don\'t change', async() => {
        const user = userEvent.setup();
        const onValueChange = jest.fn();
        const { rerender } = render(<TestField readOnly defaultValue="2026-07-09" onValueChange={onValueChange} />);
        await user.click(segment('day'));
        expect(segment('day')).toHaveFocus();
        await user.keyboard('5{ArrowUp}{Home}{Backspace}');
        paste(segment('day'), '2026-01-01');
        expect(shown()).toBe('07 09 2026');
        rerender(<TestField disabled defaultValue="2026-07-09" onValueChange={onValueChange} />);
        expect(segment('day')).toBeDisabled();
        expect(onValueChange).not.toHaveBeenCalled();
    });
});

describe('DateField paste', () => {
    test.each([['2026-12-05', '12 05 2026'], ['12/5/2026', '12 05 2026'], ['Dec 5, 2026', '12 05 2026'], ['2026-02-30', '_ _ _'], ['hello', '_ _ _'], ['11', '_ 11 _']])('%s', (text, expected) => {
        render(<TestField />);
        act(() => segment('day').focus());
        paste(segment('day'), text);
        expect(shown()).toBe(expected);
    });

    test('text inserted without a paste event counts too', () => {
        const onValueChange = jest.fn();
        render(<TestField onValueChange={onValueChange} />);
        fireEvent.change(segment('month'), { target: { value: '12/05/2026' } });
        expect(onValueChange).toHaveBeenCalledWith('2026-12-05', expect.objectContaining({ reason: 'input-paste' }));
    });
});

describe('DateField state', () => {
    test('controlled: shows the prop, whatever is typed', async() => {
        const user = userEvent.setup();
        const { rerender } = render(<TestField value="2026-07-09" onValueChange={() => {}} />);
        await user.click(segment('day'));
        await user.keyboard('15');
        expect(shown()).toBe('07 09 2026');
        rerender(<TestField value="2027-01-02" onValueChange={() => {}} />);
        expect(shown()).toBe('01 02 2027');
        rerender(<TestField value={null} onValueChange={() => {}} />);
        expect(shown()).toBe('_ _ _');
    });

    test('a value set from outside, or a reset, replaces digits still being typed', async() => {
        const user = userEvent.setup();
        const Form = ({ value }: { value?: string }) => <form aria-label="f"><TestField value={value} /></form>;
        const { rerender, unmount } = render(<Form value="2026-07-09" />);
        await user.click(segment('year'));
        await user.keyboard('20');
        expect(shown()).toBe('07 09 20');
        rerender(<Form value="2027-01-02" />);
        expect(shown()).toBe('01 02 2027');
        unmount();

        render(<Form />);
        await user.click(segment('month'));
        await user.keyboard('1');
        act(() => (screen.getByRole('form') as HTMLFormElement).reset());
        await waitFor(() => expect(shown()).toBe('_ _ _'));
    });

    test('controlled with state: partial edits survive the round trip through null', async() => {
        const user = userEvent.setup();
        const Controlled = () => {
            const [value, setValue] = React.useState<string | null>('2026-07-09');
            return <><TestField value={value} onValueChange={setValue} /><output>{String(value)}</output></>;
        };
        render(<React.StrictMode><Controlled /></React.StrictMode>);
        await user.click(segment('day'));
        await user.keyboard('{Backspace}');
        expect(shown()).toBe('07 _ 2026');
        expect(screen.getByRole('status')).toHaveTextContent('null');
        await user.keyboard('15');
        expect(screen.getByRole('status')).toHaveTextContent('2026-07-15');
    });

    test('cancel() keeps the date and the segments', async() => {
        const user = userEvent.setup();
        render(<TestField defaultValue="2026-07-09" onValueChange={(_value, details) => details.cancel()} />);
        await user.click(segment('day'));
        await user.keyboard('{ArrowUp}{Backspace}');
        expect(shown()).toBe('07 09 2026');
    });

    test('min, max and unavailable dates make it invalid once left, not while typing', async() => {
        const user = userEvent.setup();
        const { container, rerender } = render(<TestField min="2026-07-05" />);
        const root = container.querySelector('[data-slot="date-field-root"]');
        await user.click(segment('month'));
        await user.keyboard('07012026');
        expect(root).not.toHaveAttribute('data-invalid');
        await user.tab();
        await user.tab();
        expect(root).toHaveAttribute('data-invalid');
        expect(segment('day')).toHaveAttribute('aria-invalid', 'true');
        rerender(<TestField min="2026-06-01" />);
        expect(root).not.toHaveAttribute('data-invalid');
        rerender(<TestField isDateUnavailable={(date) => date === '2026-07-01'} />);
        expect(root).toHaveAttribute('data-invalid');
        rerender(<TestField invalid={false} min="2027-01-01" />);
        expect(root).not.toHaveAttribute('data-invalid');
    });
});

describe('DateField markup', () => {
    test('segments are labelled spinbuttons in a named group', () => {
        render(<TestField defaultValue="2024-02-09" required />);
        expect(screen.getByRole('group', { name: 'Birthday' })).toBeInTheDocument();
        expect(segment('month')).toHaveAttribute('aria-valuetext', '02 – February');
        expect(segment('month')).toHaveAttribute('aria-valuemax', '12');
        expect(segment('day')).toHaveAttribute('aria-valuemax', '29');
        expect(segment('day')).toHaveAttribute('aria-valuenow', '9');
        expect(segment('day')).toHaveAttribute('aria-required', 'true');
        expect(segment('day')).toHaveAttribute('inputmode', 'numeric');
    });

    test('uses the locale\'s names, order, digits and direction', async() => {
        const user = userEvent.setup();
        const onValueChange = jest.fn();
        const { container } = render(<TestField locale="ar-EG" dir="rtl" onValueChange={onValueChange} />);
        const [day, month, year] = screen.getAllByRole('spinbutton');
        expect([day, month, year].map((node) => node.getAttribute('data-type'))).toEqual(['day', 'month', 'year']);
        expect(container.querySelector('[data-slot="date-field-segments"]')).toHaveAttribute('dir', 'rtl');
        await user.click(day);
        // Typed in either script.
        await user.keyboard('٠٩07٢٠٢٦');
        expect(shown()).toBe('٠٩ ٠٧ ٢٠٢٦');
        expect(values(onValueChange)).toEqual(['2026-07-09']);
        await user.click(month);
        await user.keyboard('{ArrowLeft}');
        expect(year).toHaveFocus();
    });

    test('Hebrew writes dates left to right inside right-to-left text', async() => {
        const user = userEvent.setup();
        const { container } = render(<TestField locale="he" dir="rtl" />);
        expect(container.querySelector('[data-slot="date-field-segments"]')).toHaveAttribute('dir', 'ltr');
        const [day, month] = screen.getAllByRole('spinbutton');
        await user.click(day);
        await user.keyboard('{ArrowRight}');
        expect(month).toHaveFocus();
    });

    test('placeholders can be replaced', () => {
        render(<TestField placeholders={{ year: '----' }} />);
        expect(segment('year')).toHaveAttribute('placeholder', '----');
        expect(segment('day')).toHaveAttribute('placeholder', 'dd');
    });

    test('no classes by default, namespaced in a Theme', () => {
        const { container, unmount } = render(<TestField />);
        expect(container.querySelector('[class]')).toBeNull();
        unmount();
        render(<Theme classNamespace="acme"><TestField data-testid="root" /></Theme>);
        expect(screen.getByTestId('root')).toHaveClass('acme-date-field-root');
        expect(segment('day')).toHaveClass('acme-date-field-segment');
    });

    test('a press on a separator goes to the first empty segment', async() => {
        const user = userEvent.setup();
        render(<TestField />);
        await user.click(segment('month'));
        await user.keyboard('07');
        await user.click(document.body);
        await user.click(screen.getAllByText('/')[0]);
        expect(segment('day')).toHaveFocus();
    });
});

describe('DateField in forms', () => {
    const submitted = (form: HTMLFormElement) => Object.fromEntries(new FormData(form));

    test('submits YYYY-MM-DD, and nothing while disabled', () => {
        const { container, rerender } = render(<form><TestField name="birthday" defaultValue="2026-07-09" /></form>);
        const form = container.querySelector('form') as HTMLFormElement;
        expect(submitted(form)).toEqual({ birthday: '2026-07-09' });
        rerender(<form><TestField name="birthday" disabled defaultValue="2026-07-09" /></form>);
        expect(submitted(form)).toEqual({});
    });

    test('form points at a form elsewhere', () => {
        const { container } = render(<><form id="elsewhere" /><TestField name="birthday" form="elsewhere" defaultValue="2026-07-09" /></>);
        expect(submitted(container.querySelector('form') as HTMLFormElement)).toEqual({ birthday: '2026-07-09' });
    });

    test('a reset restores the default and drops half-typed input', async() => {
        const user = userEvent.setup();
        const onValueChange = jest.fn();
        const { container } = render(<form><TestField name="birthday" onValueChange={onValueChange} /><button type="reset">Reset</button></form>);
        await user.click(segment('month'));
        await user.keyboard('0712');
        await user.click(screen.getByRole('button', { name: 'Reset' }));
        await waitFor(() => expect(shown()).toBe('_ _ _'));
        await user.click(segment('month'));
        await user.keyboard('07092026');
        await user.click(screen.getByRole('button', { name: 'Reset' }));
        await waitFor(() => expect(shown()).toBe('_ _ _'));
        expect(onValueChange).toHaveBeenLastCalledWith(null, expect.objectContaining({ reason: 'form-reset' }));
        expect(container.querySelector('[data-invalid]')).toBeNull();
    });

    test.each<[string, DateFieldRootProps, keyof ValidityState]>([
        ['empty and required', { required: true }, 'valueMissing'],
        ['before min', { defaultValue: '2026-07-01', min: '2026-07-05' }, 'rangeUnderflow'],
        ['after max', { defaultValue: '2026-07-09', max: '2026-07-05' }, 'rangeOverflow'],
        ['unavailable', { defaultValue: '2026-07-09', isDateUnavailable: () => true }, 'patternMismatch']
    ])('blocks submission when %s', (_name, props, flag) => {
        const { container } = render(<form><TestField {...props} /></form>);
        const input = container.querySelector('[data-slot="date-form-validation"]') as HTMLInputElement;
        expect(input.validity[flag]).toBe(true);
        act(() => { expect((container.querySelector('form') as HTMLFormElement).checkValidity()).toBe(false); });
        expect(container.querySelector('[data-slot="date-field-root"]')).toHaveAttribute('data-invalid');
    });

    test('an unfinished date blocks submission even when not required', async() => {
        const user = userEvent.setup();
        const { container } = render(<form><TestField /></form>);
        const form = container.querySelector('form') as HTMLFormElement;
        expect(form.checkValidity()).toBe(true);
        await user.click(segment('month'));
        await user.keyboard('07');
        act(() => { expect(form.checkValidity()).toBe(false); });
    });

    test('takes label, name, description and errors from Field, and Form focuses it', async() => {
        const user = userEvent.setup();
        const onFormSubmit = jest.fn();
        render(
            <Form onFormSubmit={onFormSubmit}>
                <Field.Root name="birthday" required>
                    <Field.Label>Date of birth</Field.Label>
                    <DateField.Root locale="en-US" max="2026-07-09" />
                    <Field.Description>As in your passport.</Field.Description>
                    <Field.Error match="valueMissing">Enter a date.</Field.Error>
                    <Field.Error match="rangeOverflow">Not in the future.</Field.Error>
                </Field.Root>
                <button>Save</button>
            </Form>
        );
        const group = screen.getByRole('group', { name: 'Date of birth' });
        expect(group).toHaveAccessibleDescription('As in your passport.');
        await user.click(screen.getByText('Date of birth'));
        expect(segment('month')).toHaveFocus();

        await user.click(screen.getByRole('button', { name: 'Save' }));
        expect(await screen.findByText('Enter a date.')).toBeInTheDocument();
        expect(segment('month')).toHaveFocus();
        expect(group).toHaveAttribute('data-invalid');

        await user.keyboard('07102026');
        expect(await screen.findByText('Not in the future.')).toBeInTheDocument();
        await user.click(segment('day'));
        await user.keyboard('09');
        await waitFor(() => expect(screen.queryByText('Not in the future.')).toBeNull());
        await user.click(screen.getByRole('button', { name: 'Save' }));
        expect(onFormSubmit).toHaveBeenCalledWith({ birthday: '2026-07-09' }, expect.anything());
    });

    test('Field\'s own validate gets the date, and touched and dirty follow', async() => {
        const user = userEvent.setup();
        const validate = jest.fn((value: unknown) => (value === '2026-07-04' ? 'Closed that day.' : null));
        render(
            <Field.Root validate={validate} validationMode="onBlur" data-testid="field">
                <Field.Label>Visit</Field.Label>
                <DateField.Root locale="en-US" />
                <Field.Error />
            </Field.Root>
        );
        const field = screen.getByTestId('field');
        await user.click(segment('month'));
        expect(field).toHaveAttribute('data-focused');
        await user.keyboard('07042026');
        expect(field).toHaveAttribute('data-dirty');
        expect(field).not.toHaveAttribute('data-touched');
        await user.tab();
        expect(field).toHaveAttribute('data-touched');
        expect(await screen.findByText('Closed that day.')).toBeInTheDocument();
        expect(validate).toHaveBeenLastCalledWith('2026-07-04');
    });
});

describe('DateField with the consumer\'s own handlers', () => {
    const handlers = () => ({ onClick: jest.fn(), onKeyDown: jest.fn(), onFocus: jest.fn(), onBlur: jest.fn(), onPointerDown: jest.fn(), onMouseDown: jest.fn() });

    test('every part calls them and still works', async() => {
        const user = userEvent.setup();
        const parts = { root: handlers(), segments: handlers(), clear: handlers() };
        const own = { ...handlers(), onChange: jest.fn(), onPaste: jest.fn() };
        render(
            <DateField.Root aria-label="Birthday" locale="en-US" defaultValue="2026-07-09" max="2026-12-31" {...parts.root}>
                <DateField.Segments {...parts.segments}>{(data) => <DateField.Segment segment={data} {...own} />}</DateField.Segments>
                <DateField.Clear {...parts.clear} />
            </DateField.Root>
        );
        const literal = document.querySelector('[data-slot="date-field-literal"]') as HTMLElement;
        // The press on a separator keeps the browser from taking the focus away again.
        expect(fireEvent.mouseDown(literal)).toBe(false);
        await user.click(literal);
        expect(segment('month')).toHaveFocus();
        await user.click(segment('month'));
        await user.keyboard('{ArrowUp}');
        expect(shown()).toBe('08 09 2026');
        await user.keyboard('12');
        expect(segment('day')).toHaveFocus();
        paste(segment('day'), '2027-01-05');
        expect(shown()).toBe('01 05 2027');
        const clear = screen.getByRole('button', { name: 'Clear' });
        fireEvent.keyDown(clear, { key: 'a' });
        act(() => clear.focus());
        // Leaving the field worked too: the date is after `max`.
        act(() => clear.blur());
        expect(document.querySelector('[data-slot="date-field-root"]')).toHaveAttribute('data-invalid');
        await user.click(clear);
        expect(shown()).toBe('_ _ _');
        expect(segment('month')).toHaveFocus();
        Object.entries({ ...parts, segment: own }).forEach(([name, set]) => Object.entries(set).forEach(([event, handler]) =>
            expect(`${name} ${event} ${handler.mock.calls.length > 0}`).toBe(`${name} ${event} true`)));
    });

    test('preventDefault() stops ours', async() => {
        const stop = (event: React.SyntheticEvent) => event.preventDefault();
        render(
            <DateField.Root aria-label="Birthday" locale="en-US" defaultValue="2026-07-09">
                <DateField.Segments>{(data) => <DateField.Segment segment={data} onKeyDown={stop} />}</DateField.Segments>
                <DateField.Clear onClick={stop} />
            </DateField.Root>
        );
        fireEvent.keyDown(segment('month'), { key: 'ArrowUp' });
        fireEvent.click(screen.getByRole('button', { name: 'Clear' }));
        expect(shown()).toBe('07 09 2026');
    });
});
