import React from 'react';
import NumberField from '../NumberField';
import SandboxEditor from '~/components/tools/SandboxEditor/SandboxEditor';

export default {
    title: 'Components/NumberField',
    component: NumberField
};

export const Basic = () => (
    <SandboxEditor>
        <NumberField.Root defaultValue={5} step={1} min={-10} max={110} largeStep={5}>
            <NumberField.Decrement>-</NumberField.Decrement>
            <NumberField.Input />
            <NumberField.Increment>+</NumberField.Increment>
        </NumberField.Root>
    </SandboxEditor>
);

export const Controlled = () => {
    const [value, setValue] = React.useState<number | ''>(3);
    return (
        <SandboxEditor>
            <NumberField.Root value={value} onValueChange={setValue} defaultValue={3} step={1} min={0} max={10} largeStep={5}>
                <NumberField.Decrement>-</NumberField.Decrement>
                <NumberField.Input />
                <NumberField.Increment>+</NumberField.Increment>
            </NumberField.Root>
            <div style={{ marginTop: 8 }}>Current value: {value}</div>
        </SandboxEditor>
    );
};

export const FormExample = () => {
    const [fieldValue, setFieldValue] = React.useState<number | ''>(2);
    const [submitted, setSubmitted] = React.useState<number | null>(null);
    return (
        <SandboxEditor>
            <form
                onSubmit={e => {
                    e.preventDefault();
                    setSubmitted(fieldValue === '' ? null : fieldValue);
                }}
            >
                <NumberField.Root name="quantity" value={fieldValue} onValueChange={setFieldValue} defaultValue={2} step={1} min={0} max={10} largeStep={5}>
                    <NumberField.Decrement>-</NumberField.Decrement>
                    <NumberField.Input />
                    <NumberField.Increment>+</NumberField.Increment>

                </NumberField.Root>
                <button type="submit" style={{ marginTop: 8 }}>Submit</button>
            </form>
            {submitted !== null && (
                <div style={{ marginTop: 8 }}>Submitted value: {submitted}</div>
            )}
        </SandboxEditor>
    );
};

export const ScrubArea = () => (
    <SandboxEditor>
        <NumberField.Root defaultValue={240} step={1} min={0} max={1200} largeStep={10}>
            <NumberField.ScrubArea>W</NumberField.ScrubArea>
            <NumberField.Decrement>-</NumberField.Decrement>
            <NumberField.Input aria-label="Width" />
            <NumberField.Increment>+</NumberField.Increment>
        </NumberField.Root>
    </SandboxEditor>
);

export const Formatted = () => (
    <SandboxEditor>
        <div className="flex flex-col gap-4">
            <NumberField.Root defaultValue={1299.5} step={10} format={{ style: 'currency', currency: 'USD' }} locale="en-US">
                <NumberField.Decrement>-</NumberField.Decrement>
                <NumberField.Input aria-label="Price" />
                <NumberField.Increment>+</NumberField.Increment>
            </NumberField.Root>
            <NumberField.Root defaultValue={0.15} step={0.01} min={0} max={1} format={{ style: 'percent' }}>
                <NumberField.Decrement>-</NumberField.Decrement>
                <NumberField.Input aria-label="Discount" />
                <NumberField.Increment>+</NumberField.Increment>
            </NumberField.Root>
        </div>
    </SandboxEditor>
);

export const GroupAndScrubCursor = () => (
    <SandboxEditor>
        <NumberField.Root defaultValue={120} min={0} max={1000}>
            <NumberField.ScrubArea style={{ cursor: 'ew-resize', userSelect: 'none' }}>
                Width
                <NumberField.ScrubAreaCursor style={{ fontSize: 18 }}>↔</NumberField.ScrubAreaCursor>
            </NumberField.ScrubArea>
            <NumberField.Group style={{ display: 'inline-flex', border: '1px solid currentColor', borderRadius: 6 }}>
                <NumberField.Decrement>-</NumberField.Decrement>
                <NumberField.Input aria-label="Width" />
                <NumberField.Increment>+</NumberField.Increment>
            </NumberField.Group>
        </NumberField.Root>
    </SandboxEditor>
);
