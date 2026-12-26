import React from 'react';
import { act, createEvent, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import NumberField from '../NumberField';
import { parseFormattedNumber, roundToFormat } from '../utils/numberFormat';

const usd: Intl.NumberFormatOptions = { style: 'currency', currency: 'USD' };

const Example = ({ area, ...props }: Partial<React.ComponentProps<typeof NumberField.Root>> & { area?: React.ComponentProps<typeof NumberField.ScrubArea> }) => (
    <NumberField.Root defaultValue={5} locale="en-US" {...props}>
        <NumberField.ScrubArea {...area}>Drag</NumberField.ScrubArea>
        <NumberField.Decrement><svg aria-hidden="true" /></NumberField.Decrement>
        <NumberField.Input aria-label="Qty" />
        <NumberField.Increment><svg aria-hidden="true" /></NumberField.Increment>
    </NumberField.Root>
);

const input = () => screen.getByRole('spinbutton', { name: 'Qty' });
const pointer = (target: Element, type: string, init: MouseEventInit & { pointerType?: string } = {}) => {
    const event = new MouseEvent(type, { bubbles: true, cancelable: true, button: 0, ...init });
    Object.defineProperty(event, 'pointerType', { value: init.pointerType ?? 'mouse' });
    act(() => { target.dispatchEvent(event); });
};

describe('NumberField stepper buttons', () => {
    test('icon buttons get a default name; their own text or label wins', () => {
        render(
            <NumberField.Root id="qty">
                <NumberField.Decrement />
                <NumberField.Increment><span>Add one</span></NumberField.Increment>
                <NumberField.Increment aria-label="More" />
            </NumberField.Root>
        );
        expect(screen.getByRole('button', { name: 'Decrease' })).toHaveAttribute('aria-controls', 'qty');
        expect(screen.getByRole('button', { name: 'Add one' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'More' })).toBeInTheDocument();
    });

    test('a mouse press focuses the input; a touch does not', () => {
        render(<Example />);
        const more = screen.getByRole('button', { name: 'Increase' });
        pointer(more, 'pointerdown', { pointerType: 'touch' });
        expect(input()).not.toHaveFocus();
        pointer(more, 'pointerdown');
        expect(input()).toHaveFocus();
    });

    test('Shift and Alt use the large and small steps', () => {
        render(<Example smallStep={0.5} />);
        const more = screen.getByRole('button', { name: 'Increase' });
        fireEvent.click(more, { shiftKey: true });
        expect(input()).toHaveValue(15);
        fireEvent.click(more, { altKey: true });
        expect(input()).toHaveValue(15.5);
    });

    test('a tap steps once, on click', () => {
        render(<Example />);
        const more = screen.getByRole('button', { name: 'Increase' });
        pointer(more, 'pointerdown', { pointerType: 'touch' });
        expect(input()).toHaveValue(5);
        pointer(more, 'pointerup', { pointerType: 'touch' });
        fireEvent.click(more, { detail: 1 });
        expect(input()).toHaveValue(6);
    });

    test('a finger held still repeats, and one that moves is scrolling', () => {
        jest.useFakeTimers();
        render(<Example />);
        const more = screen.getByRole('button', { name: 'Increase' });
        pointer(more, 'pointerdown', { pointerType: 'touch' });
        act(() => { jest.advanceTimersByTime(400 + 60 * 2); });
        pointer(more, 'pointerup', { pointerType: 'touch' });
        fireEvent.click(more, { detail: 1 });
        expect(input()).toHaveValue(7);

        pointer(more, 'pointerdown', { pointerType: 'touch' });
        pointer(more, 'pointermove', { pointerType: 'touch', clientY: 20 });
        act(() => { jest.advanceTimersByTime(1000); });
        expect(input()).toHaveValue(7);
        jest.useRealTimers();
    });
});

describe('NumberField wheel', () => {
    const wheel = (init: WheelEventInit) => {
        const event = createEvent.wheel(input(), init);
        fireEvent(input(), event);
        return event.defaultPrevented;
    };

    test('leaves pinch zoom and sideways scrolling to the page', () => {
        render(<Example allowWheelScrub />);
        input().focus();
        expect(wheel({ deltaY: -10, ctrlKey: true })).toBe(false);
        expect(wheel({ deltaY: -1, deltaX: 10 })).toBe(false);
        expect(input()).toHaveValue(5);
    });

    test('Shift works where the browser turns it into a sideways scroll', () => {
        render(<Example allowWheelScrub />);
        input().focus();
        expect(wheel({ deltaX: -10, shiftKey: true })).toBe(true);
        expect(input()).toHaveValue(15);
    });

    test('a read-only field lets the page scroll', () => {
        render(<Example allowWheelScrub readOnly />);
        input().focus();
        expect(wheel({ deltaY: -10 })).toBe(false);
    });
});

describe('NumberField typing with format', () => {
    test('ignores letters the format cannot hold', async() => {
        render(<Example format={usd} defaultValue="" />);
        await userEvent.type(input(), '1a2.b5');
        expect(input()).toHaveValue('12.5');
    });

    test('keeps the number from pasted text and says it was pasted', async() => {
        const reasons: string[] = [];
        render(<Example format={usd} defaultValue="" onValueChange={(_value, { reason }) => { reasons.push(reason); }} />);
        await userEvent.click(input());
        await userEvent.paste('Total: $1,200');
        await userEvent.tab();
        expect(input()).toHaveValue('$1,200.00');
        expect(reasons[0]).toBe('input-paste');
    });

    test('unit names stay typeable', async() => {
        render(<Example format={{ style: 'unit', unit: 'kilogram' }} defaultValue="" />);
        await userEvent.type(input(), '3 kg');
        expect(input()).toHaveValue('3 kg');
    });

    test('explicit rounding applies to the value on blur; default precision does not', async() => {
        const onValueCommit = jest.fn();
        const { unmount } = render(<Example format={{ ...usd, maximumFractionDigits: 1 }} defaultValue="" onValueCommit={onValueCommit} />);
        await userEvent.type(input(), '1.26');
        await userEvent.tab();
        expect(onValueCommit).toHaveBeenLastCalledWith(1.3);
        unmount();
        render(<Example format={usd} defaultValue="" onValueCommit={onValueCommit} />);
        await userEvent.type(input(), '1.268');
        await userEvent.tab();
        expect(onValueCommit).toHaveBeenLastCalledWith(1.268);
    });

    test('reads full-width and Han digits, and rounds percents at their own precision', () => {
        expect(parseFormattedNumber('－１，２３４．５', 'ja-JP', {})).toBe(-1234.5);
        expect(parseFormattedNumber('一二三', 'zh-CN', {})).toBe(123);
        expect(roundToFormat(0.12345, { style: 'percent', maximumFractionDigits: 1 })).toBe(0.123);
        expect(roundToFormat(-1234.56, { ...usd, currencySign: 'accounting', maximumFractionDigits: 0 })).toBe(-1235);
    });
});

describe('NumberField commits', () => {
    test('a value set from outside, then typed back, still commits', () => {
        const onValueCommit = jest.fn();
        const Controlled = () => {
            const [value, setValue] = React.useState<number | ''>(1);
            return <><Example value={value} onValueChange={(next) => setValue(next)} onValueCommit={onValueCommit} /><button onClick={() => setValue(0)}>Zero</button></>;
        };
        render(<Controlled />);
        fireEvent.change(input(), { target: { value: '5' } });
        fireEvent.blur(input());
        fireEvent.click(screen.getByText('Zero'));
        fireEvent.change(input(), { target: { value: '5' } });
        fireEvent.blur(input());
        expect(onValueCommit.mock.calls).toEqual([[5], [5]]);
    });

    test('a cancelled change is not committed', () => {
        const onValueCommit = jest.fn();
        render(<Example onValueChange={(_value, details) => details.cancel()} onValueCommit={onValueCommit} />);
        fireEvent.keyDown(input(), { key: 'ArrowUp' });
        fireEvent.blur(input());
        expect(input()).toHaveValue(5);
        expect(onValueCommit).not.toHaveBeenCalled();
    });

    test('details say what settled the value', () => {
        const reasons: string[] = [];
        render(<Example onValueCommit={(_value, { reason }) => { reasons.push(reason); }} />);
        fireEvent.keyDown(input(), { key: 'ArrowUp' });
        fireEvent.click(screen.getByRole('button', { name: 'Increase' }));
        fireEvent.change(input(), { target: { value: '20' } });
        fireEvent.blur(input());
        expect(reasons).toEqual(['keyboard', 'increment-press', 'input-blur']);
    });
});

describe('NumberField scrubbing', () => {
    test('one move is one change, however far it goes', () => {
        const onValueChange = jest.fn();
        render(<Example onValueChange={onValueChange} />);
        const area = screen.getByText('Drag');
        pointer(area, 'pointerdown');
        expect(input()).toHaveFocus();
        pointer(area, 'pointermove', { clientX: 20 });
        expect(onValueChange.mock.calls).toEqual([[15]]);
    });

    test('with snapOnStep the first of several steps lands on the grid', () => {
        render(<Example defaultValue={3} step={5} snapOnStep />);
        const area = screen.getByText('Drag');
        pointer(area, 'pointerdown');
        pointer(area, 'pointermove', { clientX: 6 });
        expect(input()).toHaveValue(15);
    });
});

test('step="any" steps by 1 and turns off step validation', () => {
    render(<Example defaultValue={1.5} step="any" />);
    expect(input()).toHaveAttribute('step', 'any');
    fireEvent.keyDown(input(), { key: 'ArrowUp' });
    expect(input()).toHaveValue(2.5);
});
