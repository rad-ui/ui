import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import NumberField from '../NumberField';
import { parseFormattedNumber } from '../utils/numberFormat';

const usd: Intl.NumberFormatOptions = { style: 'currency', currency: 'USD' };

const Price = (props: React.ComponentProps<typeof NumberField.Root>) => (
    <NumberField.Root format={usd} locale="en-US" {...props}>
        <NumberField.ScrubArea data-testid="scrub">Price</NumberField.ScrubArea>
        <NumberField.Decrement>-</NumberField.Decrement>
        <NumberField.Input aria-label="Price" />
        <NumberField.Increment>+</NumberField.Increment>
    </NumberField.Root>
);

const typeInto = async(text: string) => {
    const input = screen.getByRole('spinbutton');
    await userEvent.clear(input);
    await userEvent.type(input, text);
    return input;
};

describe('NumberField format: stepping after typing', () => {
    test('a stepper button shows the stepped value while the input keeps focus', async() => {
        render(<Price />);
        const input = await typeInto('5');
        await userEvent.click(screen.getByText('+'));
        expect(input).toHaveFocus();
        expect(input).toHaveAttribute('aria-valuenow', '6');
        expect(input).toHaveValue('$6.00');
    });

    test('the wheel shows the stepped value', async() => {
        render(<Price allowWheelScrub />);
        const input = await typeInto('5');
        fireEvent.wheel(input, { deltaY: -10 });
        expect(input).toHaveValue('$6.00');
    });

    test('scrubbing shows the stepped value', async() => {
        render(<Price />);
        const input = await typeInto('5');
        const scrub = screen.getByTestId('scrub');
        fireEvent(scrub, new MouseEvent('pointerdown', { bubbles: true, cancelable: true, button: 0, clientX: 0 }));
        fireEvent(scrub, new MouseEvent('pointermove', { bubbles: true, clientX: 4 }));
        expect(input).toHaveValue('$7.00');
    });

    test('typing after a step shows what is typed', async() => {
        render(<Price />);
        const input = await typeInto('5');
        await userEvent.click(screen.getByText('+'));
        await typeInto('12.5');
        expect(input).toHaveValue('12.5');
        await userEvent.tab();
        expect(input).toHaveValue('$12.50');
    });
});

describe('NumberField format: reading typed numbers', () => {
    test('understands the locale decimal separator when the format shows no decimals', () => {
        expect(parseFormattedNumber('12,5', 'de-DE', { style: 'percent' })).toBe(0.125);
        expect(parseFormattedNumber('12,5', 'de-DE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })).toBe(12.5);
        expect(parseFormattedNumber('1.234,5', 'de-DE', { maximumFractionDigits: 0 })).toBe(1234.5);
    });

    test('percent has no floating point noise', () => {
        expect(parseFormattedNumber('1.1', 'en-US', { style: 'percent', maximumFractionDigits: 1 })).toBe(0.011);
        expect(parseFormattedNumber('-55.3%', 'en-US', { style: 'percent', maximumFractionDigits: 1 })).toBe(-0.553);
    });

    test('keeps the minus sign when it follows the currency', () => {
        const eur: Intl.NumberFormatOptions = { style: 'currency', currency: 'EUR' };
        const text = new Intl.NumberFormat('nl-NL', eur).format(-12);
        expect(parseFormattedNumber(text, 'nl-NL', eur)).toBe(-12);
    });

    test.each(['bn-BD', 'mr-IN', 'ar-EG', 'fa-IR'])('reads back its own output in %s, which has its own digits', (locale) => {
        const text = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(-1234.5);
        expect(parseFormattedNumber(text, locale, { maximumFractionDigits: 1 })).toBe(-1234.5);
        expect(parseFormattedNumber('42', locale, {})).toBe(42);
    });
});
