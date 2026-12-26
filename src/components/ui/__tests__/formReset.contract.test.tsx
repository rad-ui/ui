import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import NumberField from '../NumberField/NumberField';
import OTPField from '../OTPField/OTPField';
import Slider from '../Slider/Slider';

// Like native inputs, these return to their default when the owning form resets,
// also with `form` pointing at a form elsewhere, and not when the reset is cancelled.

const number = (form?: string) => (
    <NumberField.Root name="n" form={form} defaultValue={3}><NumberField.Input aria-label="Field" /></NumberField.Root>
);
const formatted = (form?: string) => (
    <NumberField.Root name="n" form={form} defaultValue={3} format={{ style: 'currency', currency: 'USD' }} locale="en-US"><NumberField.Input aria-label="Field" /></NumberField.Root>
);
const slider = (form?: string) => <Slider.Root name="n" form={form} defaultValue={3}><Slider.Thumb aria-label="Field" /></Slider.Root>;
const otp = (form?: string) => <OTPField.Root name="n" form={form} length={2} defaultValue="3"><OTPField.Input aria-label="Field" /><OTPField.Input /></OTPField.Root>;

const step = (role: string, key: string) => async() => { fireEvent.keyDown(screen.getByRole(role, { name: 'Field' }), { key }); };
const cases: Array<[string, (form?: string) => React.ReactElement, () => Promise<void>, string]> = [
    ['NumberField', number, step('spinbutton', 'ArrowUp'), '4'],
    ['NumberField with format', formatted, async() => {
        const input = screen.getByRole('spinbutton');
        await userEvent.clear(input);
        await userEvent.type(input, '9');
    }, '9'],
    ['Slider', slider, step('slider', 'ArrowRight'), '4'],
    ['OTPField', otp, async() => { await userEvent.type(screen.getByRole('textbox', { name: 'Field' }), '8'); }, '8']
];

const reset = (form: HTMLFormElement) => act(async() => {
    form.reset();
    await new Promise((resolve) => setTimeout(resolve));
});
const submitted = (form: HTMLFormElement) => new FormData(form).get('n');

describe.each(cases)('%s form reset', (_name, element, edit, edited) => {
    test('returns to the default value', async() => {
        const { container } = render(<form>{element()}</form>);
        const form = container.querySelector('form') as HTMLFormElement;
        await edit();
        expect(submitted(form)).toBe(edited);
        await reset(form);
        expect(submitted(form)).toBe('3');
    });

    test('follows a form elsewhere in the page', async() => {
        const { container } = render(<><form id="elsewhere" />{element('elsewhere')}</>);
        const form = container.querySelector('form') as HTMLFormElement;
        await edit();
        await reset(form);
        expect(submitted(form)).toBe('3');
    });

    test('ignores a cancelled reset', async() => {
        const { container } = render(<form onReset={(event) => event.preventDefault()}>{element()}</form>);
        const form = container.querySelector('form') as HTMLFormElement;
        await edit();
        await reset(form);
        expect(submitted(form)).toBe(edited);
    });
});

test('a formatted NumberField drops half-typed text on reset', async() => {
    const { container } = render(<form>{formatted()}</form>);
    const input = screen.getByRole('spinbutton');
    await userEvent.clear(input);
    await userEvent.type(input, '-');
    await reset(container.querySelector('form') as HTMLFormElement);
    expect(input).toHaveValue('$3.00');
});
