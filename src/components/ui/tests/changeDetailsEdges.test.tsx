import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Checkbox from '../Checkbox/Checkbox';
import Combobox from '../Combobox/Combobox';
import NumberField from '../NumberField/NumberField';
import { parseFormattedNumber } from '../NumberField/utils/numberFormat';
import OTPField from '../OTPField/OTPField';
import RadioGroup from '../RadioGroup/RadioGroup';
import Slider from '../Slider/Slider';
import Tabs from '../Tabs/Tabs';
import ToggleGroup from '../ToggleGroup/ToggleGroup';
import type { ValueChangeDetails } from '~/core/utils/changeDetails';

const cancelReset = (_value: unknown, details: ValueChangeDetails) => {
    if (details.reason === 'form-reset') details.cancel();
};

const reset = async() => {
    const form = screen.getByTestId('form') as HTMLFormElement;
    await act(async() => {
        form.reset();
        await new Promise((resolve) => setTimeout(resolve, 10));
    });
    return form;
};

const chips = (props: Record<string, unknown> = {}) => (
    <Combobox.Root multiple defaultValue={['a', 'b']} {...props}>
        <Combobox.Chips />
        <Combobox.Trigger>Pick</Combobox.Trigger>
        <Combobox.Portal>
            <Combobox.Content>
                <Combobox.Item value="a">Apple</Combobox.Item>
                <Combobox.Item value="b">Banana</Combobox.Item>
            </Combobox.Content>
        </Combobox.Portal>
    </Combobox.Root>
);

describe('Combobox chips', () => {
    test('removing a chip works when the list has its own anchor', async() => {
        render(chips({ anchor: () => document.documentElement }));
        await userEvent.click(screen.getByRole('button', { name: 'Remove Apple' }));
        expect(screen.getByRole('button', { name: 'Remove Banana' })).toHaveFocus();
        await userEvent.click(screen.getByRole('button', { name: 'Remove Banana' }));
        expect(screen.getByRole('combobox')).toHaveFocus();
    });
});

describe('Combobox chips with your own rendering', () => {
    test('remove does nothing while read-only', async() => {
        const onValueChange = jest.fn();
        render(
            <Combobox.Root multiple readOnly defaultValue={['a']} onValueChange={onValueChange}>
                <Combobox.Chips>{(chip) => <button type="button" onClick={chip.remove}>Drop {chip.label}</button>}</Combobox.Chips>
            </Combobox.Root>
        );
        await userEvent.click(screen.getByRole('button', { name: 'Drop a' }));
        expect(onValueChange).not.toHaveBeenCalled();
        expect(screen.getByRole('button', { name: 'Drop a' })).toBeInTheDocument();
    });
});

describe('Tabs', () => {
    test('a mouse press reports item-press once, an arrow key reports keyboard', async() => {
        const reasons: string[] = [];
        render(
            <Tabs.Root defaultValue="one" onValueChange={(_value: string, details: ValueChangeDetails) => { reasons.push(details.reason); }}>
                <Tabs.List>
                    <Tabs.Trigger value="one">One</Tabs.Trigger>
                    <Tabs.Trigger value="two">Two</Tabs.Trigger>
                </Tabs.List>
            </Tabs.Root>
        );
        await userEvent.click(screen.getByRole('tab', { name: 'Two' }));
        expect(reasons).toEqual(['item-press']);
        await userEvent.keyboard('{ArrowLeft}');
        expect(reasons).toEqual(['item-press', 'keyboard']);
        expect(screen.getByRole('tab', { name: 'One' })).toHaveAttribute('aria-selected', 'true');
    });

    test('a cancelled press asks once', async() => {
        const onValueChange = jest.fn((_value: string, details: ValueChangeDetails) => details.cancel());
        render(
            <Tabs.Root defaultValue="one" onValueChange={(value: string, details: ValueChangeDetails) => onValueChange(value, details)}>
                <Tabs.List>
                    <Tabs.Trigger value="one">One</Tabs.Trigger>
                    <Tabs.Trigger value="two">Two</Tabs.Trigger>
                </Tabs.List>
            </Tabs.Root>
        );
        await userEvent.click(screen.getByRole('tab', { name: 'Two' }));
        expect(onValueChange).toHaveBeenCalledTimes(1);
        expect(screen.getByRole('tab', { name: 'One' })).toHaveAttribute('aria-selected', 'true');
    });
});

describe('ToggleGroup.Item', () => {
    test('onPressedChange follows the group', async() => {
        const onPressedChange = jest.fn();
        render(
            <ToggleGroup.Root type="multiple" defaultValue={['b']}>
                <ToggleGroup.Item value="b" onPressedChange={onPressedChange}>B</ToggleGroup.Item>
            </ToggleGroup.Root>
        );
        await userEvent.click(screen.getByRole('button', { name: 'B' }));
        expect(onPressedChange).toHaveBeenLastCalledWith(false);
        expect(screen.getByRole('button', { name: 'B' })).toHaveAttribute('aria-pressed', 'false');
    });
});

describe('NumberField', () => {
    test('reads the decimal separator and digits of unusual formats', () => {
        const stripped = { minimumFractionDigits: 2, maximumFractionDigits: 2, roundingIncrement: 10, trailingZeroDisplay: 'stripIfInteger' } as Intl.NumberFormatOptions;
        expect(parseFormattedNumber('12,5', 'de-DE', stripped)).toBe(12.5);
        // Two runs of ten digits next to each other in Unicode; this is 123 in the second one.
        expect(parseFormattedNumber(String.fromCodePoint(0x116DB, 0x116DC, 0x116DD), 'en-US', {})).toBe(123);
    });

    const number = () => screen.getByRole('spinbutton');

    test('a fine step after typing is not rounded on blur', async() => {
        const commits: unknown[] = [];
        render(
            <NumberField.Root defaultValue="" locale="en-US" format={{ maximumFractionDigits: 0 }} onValueChange={(value) => { commits.push(value); }}>
                <NumberField.Input aria-label="Qty" />
                <NumberField.Increment>+</NumberField.Increment>
            </NumberField.Root>
        );
        await userEvent.type(number(), '1');
        fireEvent.click(screen.getByRole('button', { name: '+' }), { altKey: true, detail: 0 });
        fireEvent.blur(number());
        expect(commits).toEqual([1, 1.1]);
    });

    test('a counted step clamps the first one, like single steps do', () => {
        const values: unknown[] = [];
        render(
            <NumberField.Root defaultValue="" min={10} onValueChange={(value) => { values.push(value); }}>
                <NumberField.ScrubArea data-testid="scrub" pixelSensitivity={1}>Drag</NumberField.ScrubArea>
                <NumberField.Input aria-label="Qty" />
            </NumberField.Root>
        );
        const area = screen.getByTestId('scrub');
        fireEvent(area, new MouseEvent('pointerdown', { bubbles: true, cancelable: true, button: 0, clientX: 0 }));
        fireEvent(area, new MouseEvent('pointermove', { bubbles: true, clientX: 10 }));
        expect(values).toEqual([19]);
    });
});

describe('Slider', () => {
    test('a thumb disabled while it is dragged stops', () => {
        const Example = ({ locked }: { locked: boolean }) => (
            <Slider.Root defaultValue={[20, 80]} data-testid="slider">
                <Slider.Track>
                    <Slider.Range />
                    <Slider.Thumb index={0} disabled={locked} aria-label="Low" />
                    <Slider.Thumb index={1} aria-label="High" />
                </Slider.Track>
            </Slider.Root>
        );
        const { rerender } = render(<Example locked={false} />);
        const root = screen.getByTestId('slider');
        root.getBoundingClientRect = () => ({ left: 0, right: 100, width: 100, top: 0, bottom: 10, height: 10, x: 0, y: 0, toJSON: () => ({}) });
        const low = screen.getByRole('slider', { name: 'Low' });
        fireEvent(low, new MouseEvent('pointerdown', { bubbles: true, cancelable: true, button: 0, clientX: 20 }));
        fireEvent(document, new MouseEvent('pointermove', { bubbles: true, cancelable: true, clientX: 30 }));
        expect(low).toHaveAttribute('aria-valuenow', '30');
        rerender(<Example locked />);
        fireEvent(document, new MouseEvent('pointermove', { bubbles: true, cancelable: true, clientX: 50 }));
        expect(low).toHaveAttribute('aria-valuenow', '30');
    });
});

describe('a cancelled form reset keeps what forms submit', () => {
    test('Checkbox', async() => {
        render(
            <form data-testid="form">
                <Checkbox.Root name="terms" onCheckedChange={cancelReset}><Checkbox.Indicator /></Checkbox.Root>
            </form>
        );
        await userEvent.click(screen.getByRole('checkbox'));
        const form = await reset();
        expect(screen.getByRole('checkbox')).toHaveAttribute('aria-checked', 'true');
        expect(new FormData(form).get('terms')).toBe('on');
    });

    test('RadioGroup', async() => {
        render(
            <form data-testid="form">
                <RadioGroup.Root required onValueChange={cancelReset}>
                    <RadioGroup.Item value="a">A</RadioGroup.Item>
                </RadioGroup.Root>
            </form>
        );
        await userEvent.click(screen.getByRole('radio', { name: 'A' }));
        const form = await reset();
        expect(form.checkValidity()).toBe(true);
    });

    test('Combobox with several values', async() => {
        render(<form data-testid="form">{chips({ name: 'fruit', defaultValue: [], onValueChange: cancelReset })}</form>);
        await userEvent.click(screen.getByRole('combobox'));
        await userEvent.click(await screen.findByRole('option', { name: 'Apple' }));
        const form = await reset();
        expect(new FormData(form).getAll('fruit')).toEqual(['a']);
    });

    test('OTPField', async() => {
        render(
            <form data-testid="form">
                <OTPField.Root length={4} name="code" onValueChange={cancelReset}>
                    {[0, 1, 2, 3].map((slot) => <OTPField.Input key={slot} aria-label={`Slot ${slot + 1}`} />)}
                </OTPField.Root>
            </form>
        );
        await userEvent.click(screen.getByLabelText('Slot 1'));
        await userEvent.keyboard('12');
        const form = await reset();
        fireEvent.change(screen.getByLabelText('Slot 1'), { target: { value: '9' } });
        expect(new FormData(form).get('code')).toBe('92');
    });
});

describe('object values', () => {
    // The same children each time, so only the value changes.
    const children = <Combobox.Trigger>Pick</Combobox.Trigger>;
    const list = (props: Record<string, unknown>) => <Combobox.Root {...props}>{children}</Combobox.Root>;
    const options = { itemToStringValue: (user: any) => String(user.id), itemToStringLabel: (user: any) => user.name };

    test('the trigger follows a selected object whose label changed', () => {
        const { rerender } = render(list({ ...options, value: { id: 1, name: 'Ada' } }));
        expect(screen.getByRole('combobox')).toHaveTextContent('Ada');
        rerender(list({ ...options, value: { id: 1, name: 'Grace' } }));
        expect(screen.getByRole('combobox')).toHaveTextContent('Grace');
    });

    test('string and object options never share an id', async() => {
        render(
            <Combobox.Root>
                <Combobox.Trigger>Pick</Combobox.Trigger>
                <Combobox.Portal>
                    <Combobox.Content>
                        <Combobox.Item value="1">One</Combobox.Item>
                        <Combobox.Item value={{ value: 'x', label: 'Two' }}>Two</Combobox.Item>
                    </Combobox.Content>
                </Combobox.Portal>
            </Combobox.Root>
        );
        await userEvent.click(screen.getByRole('combobox'));
        const ids = (await screen.findAllByRole('option')).map((option) => option.id);
        expect(new Set(ids).size).toBe(2);
    });
});
