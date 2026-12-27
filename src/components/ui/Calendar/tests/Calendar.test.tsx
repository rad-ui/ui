import React from 'react';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import Calendar, { CalendarRootProps } from '../Calendar';
import Theme from '~/components/ui/Theme/Theme';
import DirectionProvider from '~/components/ui/DirectionProvider/DirectionProvider';

const TestCalendar = ({ months = 1, ...props }: CalendarRootProps & { months?: number }) => (
    <Calendar.Root locale="en-US" today="2026-07-09" numberOfMonths={months} {...props}>
        <Calendar.Previous>‹</Calendar.Previous>
        <Calendar.Next>›</Calendar.Next>
        {Array.from({ length: months }, (_, index) => (
            <Calendar.Month key={index} index={index}>
                <Calendar.Heading />
                <Calendar.Grid />
            </Calendar.Month>
        ))}
    </Calendar.Root>
);

// Role queries over a whole month are slow in jsdom.
const day = (label: string) => {
    const node = Array.from(document.querySelectorAll<HTMLElement>('[data-date]')).find((button) => button.getAttribute('aria-label')?.includes(label));
    if (!node) throw new Error(`no day ${label}`);
    return node;
};
const focused = () => document.activeElement?.getAttribute('data-date');
const press = (key: string, init = {}) => fireEvent.keyDown(document.activeElement as Element, { key, ...init });
const focusDay = (label: string) => act(() => day(label).focus());

describe('Calendar', () => {
    test('shows the month of the value, of defaultMonth, or of today', () => {
        const { unmount } = render(<TestCalendar />);
        expect(screen.getByRole('grid', { name: 'July 2026' })).toBeInTheDocument();
        unmount();
        const second = render(<TestCalendar defaultValue="2024-02-29" />);
        expect(screen.getByRole('grid', { name: 'February 2024' })).toBeInTheDocument();
        second.unmount();
        render(<TestCalendar defaultValue="2024-02-29" defaultMonth="2025-05" />);
        expect(screen.getByRole('grid', { name: 'May 2025' })).toBeInTheDocument();
    });

    test('marks today and the picked day', () => {
        render(<TestCalendar defaultValue="2026-07-20" />);
        expect(day('July 9,')).toHaveAttribute('aria-current', 'date');
        expect(day('July 20,')).toHaveAttribute('aria-pressed', 'true');
        expect(day('July 20,').closest('td')).toHaveAttribute('aria-selected', 'true');
        expect(day('July 20,')).toHaveAttribute('data-selected');
    });

    test('has one day in the tab order: the picked one, or today', () => {
        const { container, rerender } = render(<TestCalendar value={null} />);
        const stops = () => Array.from(container.querySelectorAll('[data-date][tabindex="0"]'), (node) => node.getAttribute('data-date'));
        expect(stops()).toEqual(['2026-07-09']);
        rerender(<TestCalendar value="2026-07-20" />);
        expect(stops()).toEqual(['2026-07-20']);
        fireEvent.click(screen.getByRole('button', { name: 'Next month' }));
        expect(stops()).toEqual(['2026-08-01']);
    });

    test('picks a day with details', () => {
        const onValueChange = jest.fn();
        render(<TestCalendar onValueChange={onValueChange} />);
        fireEvent.click(day('July 14,'));
        expect(onValueChange).toHaveBeenCalledTimes(1);
        expect(onValueChange).toHaveBeenCalledWith('2026-07-14', expect.objectContaining({ reason: 'item-press', event: expect.any(Event) }));
        // The same day again is no change.
        fireEvent.click(day('July 14,'));
        expect(onValueChange).toHaveBeenCalledTimes(1);
    });

    test('cancel() keeps the old date', () => {
        render(<TestCalendar defaultValue="2026-07-01" onValueChange={(_value, details) => details.cancel()} />);
        fireEvent.click(day('July 14,'));
        expect(day('July 14,')).toHaveAttribute('aria-pressed', 'false');
        expect(day('July 1,')).toHaveAttribute('aria-pressed', 'true');
    });

    test('a controlled value only changes through the prop', () => {
        const { rerender } = render(<TestCalendar value="2026-07-01" onValueChange={() => {}} />);
        fireEvent.click(day('July 14,'));
        expect(day('July 14,')).toHaveAttribute('aria-pressed', 'false');
        rerender(<TestCalendar value="2026-07-14" onValueChange={() => {}} />);
        expect(day('July 14,')).toHaveAttribute('aria-pressed', 'true');
        rerender(<TestCalendar value={null} onValueChange={() => {}} />);
        expect(day('July 14,')).toHaveAttribute('aria-pressed', 'false');
    });

    test('a new controlled value brings its month into view', () => {
        const { rerender } = render(<TestCalendar value="2026-07-01" />);
        rerender(<TestCalendar value="2027-01-31" />);
        expect(screen.getByRole('grid', { name: 'January 2027' })).toBeInTheDocument();
        // Browsing away isn't undone by an unrelated render.
        fireEvent.click(screen.getByRole('button', { name: 'Next month' }));
        rerender(<TestCalendar value="2027-01-31" />);
        expect(screen.getByRole('grid', { name: 'February 2027' })).toBeInTheDocument();
    });

    test('warns about a value that is not a date and treats it as empty', () => {
        const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
        const { container } = render(<TestCalendar value="2026-07-09T00:00:00.000Z" />);
        expect(warn).toHaveBeenCalledWith(expect.stringContaining('YYYY-MM-DD'));
        expect(container.querySelector('[data-selected]')).toBeNull();
        warn.mockRestore();
    });
});

describe('Calendar keyboard', () => {
    test.each([
        ['ArrowRight', {}, '2026-07-10'],
        ['ArrowLeft', {}, '2026-07-08'],
        ['ArrowDown', {}, '2026-07-16'],
        ['ArrowUp', {}, '2026-07-02'],
        ['Home', {}, '2026-07-05'],
        ['End', {}, '2026-07-11'],
        ['PageDown', {}, '2026-08-09'],
        ['PageUp', {}, '2026-06-09'],
        ['PageDown', { shiftKey: true }, '2027-07-09'],
        ['PageUp', { shiftKey: true }, '2025-07-09']
    ])('%s %p', (key, init, expected) => {
        render(<TestCalendar />);
        focusDay('July 9,');
        press(key, init);
        expect(focused()).toBe(expected);
    });

    test('crosses months, and month ends without the day take the last one', () => {
        render(<TestCalendar defaultValue="2026-01-31" />);
        focusDay('January 31,');
        press('PageDown');
        expect(focused()).toBe('2026-02-28');
        press('ArrowRight');
        expect(focused()).toBe('2026-03-01');
        expect(screen.getByRole('grid', { name: 'March 2026' })).toBeInTheDocument();
    });

    test('a leap day keeps to February a year on', () => {
        render(<TestCalendar defaultValue="2024-02-29" />);
        focusDay('February 29,');
        press('PageDown', { shiftKey: true });
        expect(focused()).toBe('2025-02-28');
    });

    test('Home and End follow the first day of the week', () => {
        render(<TestCalendar weekStartsOn={1} />);
        focusDay('July 9,');
        press('Home');
        expect(focused()).toBe('2026-07-06');
        press('End');
        expect(focused()).toBe('2026-07-12');
    });

    test('leaves shortcuts with modifiers to the browser', () => {
        render(<TestCalendar />);
        focusDay('July 9,');
        expect(press('ArrowLeft', { altKey: true })).toBe(true);
        expect(focused()).toBe('2026-07-09');
    });

    test.each([['prop', (node: React.ReactNode) => node, { dir: 'rtl' as const }], ['provider', (node: React.ReactNode) => <DirectionProvider dir="rtl">{node}</DirectionProvider>, {}]])(
        'left and right swap in RTL (%s)', (_name, wrap, props) => {
            render(<>{wrap(<TestCalendar {...props} />)}</>);
            focusDay('July 9,');
            press('ArrowLeft');
            expect(focused()).toBe('2026-07-10');
            press('ArrowRight');
            expect(focused()).toBe('2026-07-09');
            expect(screen.getByRole('grid')).toHaveAttribute('dir', 'rtl');
        });

    test('a consumer\'s preventDefault stops the move', () => {
        render(
            <Calendar.Root locale="en-US" today="2026-07-09">
                <Calendar.Grid>
                    <Calendar.Weeks>{(state) => <Calendar.Day day={state} onKeyDown={(event) => event.preventDefault()} />}</Calendar.Weeks>
                </Calendar.Grid>
            </Calendar.Root>
        );
        focusDay('July 9,');
        press('ArrowRight');
        expect(focused()).toBe('2026-07-09');
    });
});

describe('Calendar limits', () => {
    test('days outside min and max are disabled, and focus stops at them', () => {
        const onValueChange = jest.fn();
        render(<TestCalendar min="2026-07-05" max="2026-07-20" onValueChange={onValueChange} />);
        expect(day('July 4,')).toBeDisabled();
        expect(day('July 5,')).toBeEnabled();
        expect(day('July 20,')).toBeEnabled();
        expect(day('July 21,')).toBeDisabled();
        focusDay('July 9,');
        press('PageDown');
        expect(focused()).toBe('2026-07-20');
        press('PageUp');
        expect(focused()).toBe('2026-07-05');
        fireEvent.click(day('July 21,'));
        expect(onValueChange).not.toHaveBeenCalled();
    });

    test('previous and next stop at the limits without losing focus', () => {
        render(<TestCalendar min="2026-06-15" max="2026-08-15" />);
        const next = screen.getByRole('button', { name: 'Next month' });
        act(() => next.focus());
        fireEvent.click(next);
        expect(next).toHaveAttribute('aria-disabled', 'true');
        expect(next).toHaveFocus();
        fireEvent.click(next);
        expect(screen.getByRole('grid', { name: 'August 2026' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Previous month' })).not.toHaveAttribute('aria-disabled');
    });

    test('opens on the nearest month when today is out of range', () => {
        const { container } = render(<TestCalendar min="2027-03-10" />);
        expect(screen.getByRole('grid', { name: 'March 2027' })).toBeInTheDocument();
        expect(container.querySelector('[data-date][tabindex="0"]')).toHaveAttribute('data-date', '2027-03-10');
    });

    test('unavailable days can be reached but not picked', () => {
        const onValueChange = jest.fn();
        render(<TestCalendar isDateUnavailable={(date) => date === '2026-07-10'} onValueChange={onValueChange} />);
        focusDay('July 9,');
        press('ArrowRight');
        expect(focused()).toBe('2026-07-10');
        expect(day('July 10,')).toHaveAttribute('aria-disabled', 'true');
        expect(day('July 10,')).toBeEnabled();
        fireEvent.click(day('July 10,'));
        expect(onValueChange).not.toHaveBeenCalled();
    });

    test('readOnly browses but does not pick; disabled does neither', () => {
        const onValueChange = jest.fn();
        const { rerender, container } = render(<TestCalendar readOnly onValueChange={onValueChange} />);
        fireEvent.click(day('July 14,'));
        focusDay('July 9,');
        press('ArrowRight');
        expect(focused()).toBe('2026-07-10');
        rerender(<TestCalendar disabled onValueChange={onValueChange} />);
        expect(day('July 14,')).toBeDisabled();
        expect(container.querySelector('[data-date][tabindex="0"]')).toBeNull();
        fireEvent.click(screen.getByRole('button', { name: 'Next month' }));
        expect(screen.getByRole('grid', { name: 'July 2026' })).toBeInTheDocument();
        expect(onValueChange).not.toHaveBeenCalled();
    });
});

describe('Calendar range', () => {
    const picked = (container: HTMLElement) => Array.from(container.querySelectorAll('button[data-selected]'), (node) => node.getAttribute('data-date')?.slice(-2)).join(' ');

    test('two presses make a range, in either order', () => {
        const onValueChange = jest.fn();
        const { container } = render(<TestCalendar mode="range" onValueChange={onValueChange} />);
        fireEvent.click(day('July 14,'));
        expect(onValueChange).not.toHaveBeenCalled();
        fireEvent.click(day('July 11,'));
        expect(onValueChange).toHaveBeenCalledWith({ start: '2026-07-11', end: '2026-07-14' }, expect.objectContaining({ reason: 'item-press' }));
        expect(picked(container)).toBe('11 12 13 14');
        expect(day('July 11,')).toHaveAttribute('data-range-start');
        expect(day('July 14,')).toHaveAttribute('data-range-end');
        expect(day('July 12,')).toHaveAttribute('data-range-middle');
    });

    test('a range can be one day', () => {
        const onValueChange = jest.fn();
        render(<TestCalendar mode="range" onValueChange={onValueChange} />);
        fireEvent.click(day('July 14,'));
        fireEvent.click(day('July 14,'));
        expect(onValueChange).toHaveBeenCalledWith({ start: '2026-07-14', end: '2026-07-14' }, expect.anything());
    });

    test('hovering and the arrow keys preview the range', () => {
        const { container } = render(<TestCalendar mode="range" />);
        fireEvent.click(day('July 14,'));
        fireEvent.pointerEnter(day('July 16,'));
        expect(picked(container)).toBe('14 15 16');
        expect(container.querySelector('[data-slot="calendar-root"]')).toHaveAttribute('data-selecting');
        press('ArrowLeft');
        expect(focused()).toBe('2026-07-13');
        expect(picked(container)).toBe('13 14');
        fireEvent.click(document.activeElement as Element);
        expect(container.querySelector('[data-slot="calendar-root"]')).not.toHaveAttribute('data-selecting');
        expect(picked(container)).toBe('13 14');
    });

    test('Escape gives up a range being picked and keeps the old one', () => {
        const onKeyDown = jest.fn();
        const { container } = render(<div onKeyDown={onKeyDown}><TestCalendar mode="range" defaultValue={{ start: '2026-07-01', end: '2026-07-03' }} /></div>);
        fireEvent.click(day('July 14,'));
        press('Escape');
        expect(picked(container)).toBe('01 02 03');
        expect(onKeyDown).not.toHaveBeenCalled();
        // Nothing left to give up: the next one goes on to a popup around it.
        press('Escape');
        expect(onKeyDown).toHaveBeenCalledTimes(1);
    });

    test('stops at an unavailable day unless told otherwise', () => {
        const isDateUnavailable = (date: string) => date === '2026-07-17';
        const { container, unmount } = render(<TestCalendar mode="range" isDateUnavailable={isDateUnavailable} />);
        fireEvent.click(day('July 14,'));
        expect(day('July 16,')).toBeEnabled();
        expect(day('July 18,')).toBeDisabled();
        press('ArrowDown');
        expect(focused()).toBe('2026-07-16');
        expect(picked(container)).toBe('14 15 16');
        unmount();

        const onValueChange = jest.fn();
        render(<TestCalendar mode="range" isDateUnavailable={isDateUnavailable} allowUnavailableInRange onValueChange={onValueChange} />);
        fireEvent.click(day('July 14,'));
        fireEvent.click(day('July 20,'));
        expect(onValueChange).toHaveBeenCalledWith({ start: '2026-07-14', end: '2026-07-20' }, expect.anything());
    });

    test('announces the ends as they are picked', () => {
        render(<TestCalendar mode="range" />);
        fireEvent.click(day('July 14,'));
        expect(screen.getByRole('status')).toHaveTextContent('Tuesday, July 14, 2026');
        fireEvent.click(day('July 16,'));
        expect(screen.getByRole('status').textContent).toMatch(/July 14.*July 16/);
    });

    test('spans months', () => {
        const onValueChange = jest.fn();
        render(<TestCalendar months={2} mode="range" onValueChange={onValueChange} />);
        fireEvent.click(day('July 30,'));
        fireEvent.click(day('August 2,'));
        expect(onValueChange).toHaveBeenCalledWith({ start: '2026-07-30', end: '2026-08-02' }, expect.anything());
    });
});

describe('Calendar months', () => {
    test('shows several, and moves only when focus leaves them', () => {
        const onMonthChange = jest.fn();
        render(<TestCalendar months={2} onMonthChange={onMonthChange} />);
        expect(screen.getAllByRole('grid').map((grid) => grid.getAttribute('aria-label'))).toEqual(['July 2026', 'August 2026']);
        focusDay('July 31,');
        press('ArrowRight');
        expect(focused()).toBe('2026-08-01');
        expect(onMonthChange).not.toHaveBeenCalled();
        press('PageDown');
        expect(focused()).toBe('2026-09-01');
        expect(onMonthChange).toHaveBeenCalledWith('2026-08');
        expect(screen.getAllByRole('grid').map((grid) => grid.getAttribute('aria-label'))).toEqual(['August 2026', 'September 2026']);
    });

    test('picking a day in the second month keeps both months where they are', () => {
        const onMonthChange = jest.fn();
        const { rerender } = render(<TestCalendar months={2} onMonthChange={onMonthChange} />);
        const months = () => Array.from(document.querySelectorAll('[data-month]'), (node) => node.getAttribute('data-month'));
        fireEvent.click(day('August 5'));
        expect(months()).toEqual(['2026-07', '2026-08']);
        // Nor does the clock passing into another month.
        rerender(<TestCalendar months={2} onMonthChange={onMonthChange} today="2026-09-01" />);
        expect(months()).toEqual(['2026-07', '2026-08']);
        expect(onMonthChange).not.toHaveBeenCalled();
    });

    test('a day that was pressed or reached earlier doesn\'t take focus back later', () => {
        render(<TestCalendar readOnly max="2026-08-09" />);
        const browse = () => {
            const [previous, next] = [screen.getByLabelText('Previous month'), screen.getByLabelText('Next month')];
            act(() => next.focus());
            fireEvent.click(next);
            act(() => previous.focus());
            fireEvent.click(previous);
            expect(previous).toHaveFocus();
        };
        focusDay('July 9');
        fireEvent.click(day('July 9'));
        browse();
        // At the limit an arrow has nowhere to go.
        focusDay('July 9');
        press('PageDown');
        expect(focused()).toBe('2026-08-09');
        press('ArrowDown');
        const previous = screen.getByLabelText('Previous month');
        act(() => previous.focus());
        fireEvent.click(previous);
        browse();
    });

    test('a controlled month waits for the prop', () => {
        const onMonthChange = jest.fn();
        const { rerender } = render(<TestCalendar month="2026-07" onMonthChange={onMonthChange} />);
        fireEvent.click(screen.getByRole('button', { name: 'Next month' }));
        expect(onMonthChange).toHaveBeenCalledWith('2026-08');
        expect(screen.getByRole('grid', { name: 'July 2026' })).toBeInTheDocument();
        rerender(<TestCalendar month="2026-08" onMonthChange={onMonthChange} />);
        expect(screen.getByRole('grid', { name: 'August 2026' })).toBeInTheDocument();
    });

    test('month and year selects jump, within the limits', () => {
        render(
            <Calendar.Root locale="en-US" today="2026-07-09" min="2025-03-10" max="2027-05-20">
                <Calendar.MonthSelect />
                <Calendar.YearSelect />
                <Calendar.Grid />
            </Calendar.Root>
        );
        const month = screen.getByRole('combobox', { name: 'month' });
        const year = screen.getByRole('combobox', { name: 'year' });
        expect(within(year).getAllByRole('option').map((option) => option.textContent)).toEqual(['2025', '2026', '2027']);
        fireEvent.change(month, { target: { value: '12' } });
        expect(screen.getByRole('grid', { name: 'December 2026' })).toBeInTheDocument();
        // December 2027 is past the end.
        fireEvent.change(year, { target: { value: '2027' } });
        expect(screen.getByRole('grid', { name: 'May 2027' })).toBeInTheDocument();
        expect(within(month).getByRole('option', { name: 'June' })).toBeDisabled();
        fireEvent.change(year, { target: { value: '2025' } });
        fireEvent.change(month, { target: { value: '3' } });
        expect(within(month).getByRole('option', { name: 'February' })).toBeDisabled();
    });
});

describe('Calendar locale', () => {
    const headers = () => screen.getAllByRole('columnheader').map((header) => header.getAttribute('aria-label'));

    test('names, digits and first day come from the locale', () => {
        const { unmount } = render(<TestCalendar locale="de" />);
        expect(headers()[0]).toBe('Montag');
        expect(screen.getByRole('grid', { name: 'Juli 2026' })).toBeInTheDocument();
        unmount();
        render(<TestCalendar locale="ar-EG" dir="rtl" />);
        expect(headers()[0]).toBe('السبت');
        expect(document.querySelector('[data-date="2026-07-09"]')).toHaveTextContent('٩');
    });

    test('defaults to the browser\'s', () => {
        render(<Calendar.Root defaultMonth="2026-07"><Calendar.Grid /></Calendar.Root>);
        expect(headers()[0]).toBe('Sunday');
    });

    test('today follows the clock when not given', () => {
        jest.useFakeTimers({ now: new Date(2025, 1, 3, 23, 59) });
        try {
            const { container } = render(<Calendar.Root locale="en-US"><Calendar.Grid /></Calendar.Root>);
            expect(container.querySelector('[aria-current="date"]')).toHaveAttribute('data-date', '2025-02-03');
            // The page comes back the next day.
            jest.setSystemTime(new Date(2025, 1, 4, 8));
            act(() => { document.dispatchEvent(new Event('visibilitychange')); });
            expect(container.querySelector('[aria-current="date"]')).toHaveAttribute('data-date', '2025-02-04');
        } finally {
            jest.useRealTimers();
        }
    });
});

describe('Calendar parts', () => {
    test('renders no classes on its own, and namespaced ones in a Theme', () => {
        const { container, unmount } = render(<TestCalendar />);
        expect(container.querySelector('[class]')).toBeNull();
        expect(container.querySelector('[style=""]')).toBeNull();
        unmount();
        render(<Theme classNamespace="acme"><TestCalendar data-testid="root" /></Theme>);
        expect(screen.getByTestId('root')).toHaveClass('acme-calendar-root');
        expect(day('July 9,')).toHaveClass('acme-calendar-day');
        expect(screen.getByRole('grid')).toHaveClass('acme-calendar-grid');
    });

    test('days can be rendered with extra content', () => {
        render(
            <Calendar.Root locale="en-US" today="2026-07-09">
                <Calendar.Grid>
                    <Calendar.Weekdays format="narrow" />
                    <Calendar.Weeks>{(state) => <Calendar.Day day={state}>{state.text}<small>£9</small></Calendar.Day>}</Calendar.Weeks>
                </Calendar.Grid>
            </Calendar.Root>
        );
        expect(day('July 9,')).toHaveTextContent('9£9');
        expect(screen.getByRole('columnheader', { name: 'Thursday' })).toHaveTextContent('T');
    });

    test('showOutsideDays fills the first and last week with plain text', () => {
        const { container } = render(<TestCalendar showOutsideDays fixedWeeks />);
        const outside = Array.from(container.querySelectorAll('td[data-outside]'), (cell) => cell.textContent);
        expect(outside).toEqual(['28', '29', '30', '1', '2', '3', '4', '5', '6', '7', '8']);
        expect(container.querySelectorAll('tbody tr')).toHaveLength(6);
        expect(container.querySelector('td[data-outside] button')).toBeNull();
    });

    test('forwards refs', () => {
        const root = React.createRef<HTMLElement>();
        const heading = React.createRef<HTMLElement>();
        render(
            <Calendar.Root ref={root} locale="en-US" today="2026-07-09">
                <Calendar.Heading ref={heading} asChild><h2>July</h2></Calendar.Heading>
            </Calendar.Root>
        );
        expect(root.current).toHaveAttribute('data-slot', 'calendar-root');
        expect(heading.current?.tagName).toBe('H2');
    });

    test('autoFocus lands on the selected day, also in StrictMode', () => {
        render(<React.StrictMode><TestCalendar autoFocus defaultValue="2026-07-20" /></React.StrictMode>);
        expect(focused()).toBe('2026-07-20');
        press('ArrowRight');
        expect(focused()).toBe('2026-07-21');
    });

    test('parts outside a Root say so', () => {
        const error = jest.spyOn(console, 'error').mockImplementation(() => {});
        expect(() => render(<Calendar.Grid />)).toThrow('Calendar.Grid must be rendered inside Calendar.Root.');
        error.mockRestore();
    });
});

describe('Calendar with the consumer\'s own handlers', () => {
    const handlers = () => ({ onClick: jest.fn(), onKeyDown: jest.fn(), onFocus: jest.fn(), onBlur: jest.fn(), onPointerEnter: jest.fn(), onPointerLeave: jest.fn() });
    const names = ['root', 'header', 'heading', 'previous', 'next', 'month-select', 'year-select', 'month', 'grid', 'weekdays', 'weeks', 'day'];

    const renderAll = (parts: Record<string, ReturnType<typeof handlers>>, props: Partial<CalendarRootProps> = {}) => render(
        <Calendar.Root {...({ locale: 'en-US', today: '2026-07-09', ...props } as CalendarRootProps)} {...parts.root}>
            <Calendar.Header {...parts.header}>
                <Calendar.Previous {...parts.previous}>‹</Calendar.Previous>
                <Calendar.Heading {...parts.heading} />
                <Calendar.MonthSelect {...parts['month-select']} />
                <Calendar.YearSelect {...parts['year-select']} />
                <Calendar.Next {...parts.next}>›</Calendar.Next>
            </Calendar.Header>
            <Calendar.Month {...parts.month}>
                <Calendar.Grid {...parts.grid}>
                    <Calendar.Weekdays {...parts.weekdays} />
                    <Calendar.Weeks {...parts.weeks}>{(state) => <Calendar.Day day={state} {...parts.day} />}</Calendar.Weeks>
                </Calendar.Grid>
            </Calendar.Month>
        </Calendar.Root>
    );
    const all = () => Object.fromEntries(names.map((name) => [name, handlers()]));
    const part = (name: string) => document.querySelector(`[data-slot="calendar-${name}"]`) as HTMLElement;

    test('every part calls them', () => {
        const parts = all();
        renderAll(parts);
        names.forEach((name) => {
            const node = part(name);
            fireEvent.click(node);
            fireEvent.keyDown(node, { key: 'a' });
            fireEvent.focus(node);
            fireEvent.blur(node);
            fireEvent.pointerEnter(node);
            fireEvent.pointerLeave(node);
            Object.entries(parts[name]).forEach(([event, handler]) => expect(`${name} ${event} ${handler.mock.calls.length > 0}`).toBe(`${name} ${event} true`));
        });
    });

    test('and still works: keys, hover, picking, Escape, previous and next', () => {
        const onValueChange = jest.fn();
        renderAll(all(), { mode: 'range', onValueChange });
        focusDay('July 9');
        press('ArrowRight');
        expect(focused()).toBe('2026-07-10');
        fireEvent.click(day('July 10'));
        fireEvent.pointerEnter(day('July 12'));
        expect(document.querySelectorAll('button[data-selected]')).toHaveLength(3);
        fireEvent.pointerLeave(part('root'));
        expect(document.querySelectorAll('button[data-selected]')).toHaveLength(1);
        press('Escape');
        expect(document.querySelectorAll('button[data-selected]')).toHaveLength(0);
        fireEvent.click(day('July 10'));
        fireEvent.click(day('July 12'));
        expect(onValueChange).toHaveBeenCalledWith({ start: '2026-07-10', end: '2026-07-12' }, expect.objectContaining({ reason: 'item-press' }));
        fireEvent.click(part('next'));
        expect(part('heading')).toHaveTextContent('August 2026');
        fireEvent.click(part('previous'));
        expect(part('heading')).toHaveTextContent('July 2026');
        fireEvent.change(part('month-select'), { target: { value: '3' } });
        expect(part('heading')).toHaveTextContent('March 2026');
    });

    test('preventDefault() stops ours', () => {
        const parts = all();
        const onValueChange = jest.fn();
        const stop = (event: { preventDefault: () => void }) => event.preventDefault();
        parts.next.onClick.mockImplementation(stop);
        parts.day.onClick.mockImplementation(stop);
        renderAll(parts, { onValueChange });
        fireEvent.click(part('next'));
        fireEvent.click(day('July 10'));
        expect(part('heading')).toHaveTextContent('July 2026');
        expect(onValueChange).not.toHaveBeenCalled();
    });
});
