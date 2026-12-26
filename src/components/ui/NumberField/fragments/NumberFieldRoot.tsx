import React, { forwardRef, ElementRef, ComponentPropsWithoutRef, useRef } from 'react';
import { useControllableState } from '~/core/hooks/useControllableState';
import NumberFieldContext, { NumberFieldContextType } from '../contexts/NumberFieldContext';
import { useComponentClass } from '~/components/ui/Theme/useComponentClass';
import clsx from 'clsx';
import FieldContext, { useFieldInteraction } from '~/components/ui/Field/contexts/FieldContext';

const COMPONENT_NAME = 'NumberField';

export type NumberFieldRootElement = ElementRef<'div'>;
export type NumberFieldRootProps = {
    customRootClass?: string
    name?: string
    defaultValue?: number | ''
    value?: number | ''
    onValueChange?: (value: number | '') => void
    /** Amount added or removed by ArrowUp/ArrowDown and the stepper buttons. Defaults to 1. */
    step?: number
    /** Amount used by Shift+Arrow and PageUp/PageDown. Defaults to `step * 10`. */
    largeStep?: number
    /** Amount used by Alt/Option+Arrow, for fine adjustments. Defaults to `step / 10`. */
    smallStep?: number
    min?: number
    max?: number
    disabled?: boolean
    readOnly?: boolean
    required?: boolean
    invalid?: boolean
    /**
     * Display the value with Intl.NumberFormat, such as currency, percent or
     * unit. The input becomes a text field that accepts formatted typing; the
     * value stays a plain number (a percent of 25% is 0.25).
     */
    format?: Intl.NumberFormatOptions
    /** Locale for `format`. Defaults to the browser's. */
    locale?: string
    /** Let the mouse wheel step the value while the input is focused. */
    allowWheelScrub?: boolean
    /**
     * Called with the settled value: on blur or Enter after typing, when a stepper button or
     * scrub is released, and right away for keyboard steps. Fires only when the value changed.
     */
    onValueCommit?: (value: number | '') => void
    /** Keep typed values outside `min`/`max` instead of clamping them on blur. Buttons and keys still stop at the bounds. */
    allowOutOfRange?: boolean
    /** Stepping first lands on the nearest multiple of the step (counted from `min`), then moves by whole steps. */
    snapOnStep?: boolean
    /** `id` of a `<form>` elsewhere in the page that the value submits with. */
    form?: string
    /** Ref to the input that submits the value (the hidden one with `format`). */
    inputRef?: React.Ref<HTMLInputElement>
} & ComponentPropsWithoutRef<'div'>;

const countDecimals = (value: number | undefined): number => {
    if (value === undefined || !Number.isFinite(value)) return 0;
    const text = String(value);
    const exponentMatch = /e-(\d+)$/i.exec(text);
    if (exponentMatch) {
        const [mantissa] = text.split(/e/i);
        const mantissaDecimals = (mantissa.split('.')[1] || '').length;
        return mantissaDecimals + Number(exponentMatch[1]);
    }
    return (text.split('.')[1] || '').length;
};

const isValidStep = (value: number | undefined): value is number => {
    return typeof value === 'number' && Number.isFinite(value) && value > 0;
};

const NumberFieldRoot = forwardRef<NumberFieldRootElement, NumberFieldRootProps>(({ children, customRootClass = '', name: nameProp, defaultValue = '', value, onValueChange, onValueCommit, largeStep, smallStep, step, min, max, disabled: disabledProp, readOnly, required: requiredProp, invalid: invalidProp, format, locale, allowWheelScrub = false, allowOutOfRange = false, snapOnStep = false, form, inputRef, id: idProp, className = '', onFocus, onBlur, ...props }, ref) => {
    // Inside Field.Root, the input takes the field's id, name and state.
    const field = React.useContext(FieldContext);
    const id = idProp ?? field?.controlId;
    const name = nameProp ?? field?.name;
    const disabled = disabledProp ?? (field?.disabled || undefined);
    const required = requiredProp ?? (field?.required || undefined);
    const invalid = invalidProp ?? (field?.invalid || undefined);
    const rootClass = useComponentClass(customRootClass, COMPONENT_NAME);
    const [inputValue, setInputValue] = useControllableState<number | ''>(
        value,
        defaultValue,
        onValueChange);
    const fieldInteraction = useFieldInteraction(inputValue, inputValue !== '' && inputValue != null);

    const resolvedStep = isValidStep(step) ? step : 1;
    const resolvedLargeStep = isValidStep(largeStep) ? largeStep : resolvedStep * 10;
    const resolvedSmallStep = isValidStep(smallStep) ? smallStep : resolvedStep / 10;

    // Latest value, readable from timers (press-and-hold) without stale closures.
    const valueRef = useRef<number | ''>(inputValue);
    valueRef.current = inputValue;

    const [stepCount, setStepCount] = React.useState(0);

    const clamp = (input: number) => {
        let next = input;
        if (max !== undefined && next > max) next = max;
        if (min !== undefined && next < min) next = min;
        return next;
    };

    const roundToPrecision = (input: number, ...references: Array<number | undefined>) => {
        const decimals = Math.min(
            Math.max(...references.map(countDecimals)),
            15
        );
        return Number(input.toFixed(decimals));
    };

    const commit = (next: number | '') => {
        if (next === valueRef.current) return;
        valueRef.current = next;
        setInputValue(next);
    };

    // Typing is not clamped per keystroke (that makes multi-digit entry impossible,
    // e.g. typing "50" with min=10). The value is clamped when it is committed
    // on blur / Enter, and native min/max attributes surface out-of-range state.
    const handleOnChange = (input: number | '') => {
        if (input !== '' && !Number.isFinite(input)) return;
        commit(input);
    };

    // The last value reported to onValueCommit, so a commit only fires on a real change.
    const lastCommittedRef = useRef<number | ''>(inputValue);
    const onValueCommitRef = useRef(onValueCommit);
    onValueCommitRef.current = onValueCommit;
    const notifyCommit = () => {
        const current = valueRef.current;
        if (current === lastCommittedRef.current) return;
        lastCommittedRef.current = current;
        onValueCommitRef.current?.(current);
    };

    const commitValue = () => {
        const current = valueRef.current;
        if (current !== '' && !allowOutOfRange) commit(clamp(current));
        notifyCommit();
    };

    const handleStep: NumberFieldContextType['handleStep'] = ({ type, direction }) => {
        if (disabled || readOnly) return false;
        let amount = type === 'large' ? resolvedLargeStep : type === 'fine' ? resolvedSmallStep : resolvedStep;
        if (direction === 'decrement') amount *= -1;

        const current = valueRef.current;
        let next: number;
        if (current === '') {
            // Start from 0 (clamped into range) rather than an arbitrary offset.
            next = clamp(0 + amount);
        } else {
            const base = min ?? 0;
            const unit = Math.abs(amount);
            const offset = (current - base) / unit;
            const onGrid = Math.abs(offset - Math.round(offset)) < 1e-9;
            const raw = snapOnStep && !onGrid
                // Off the grid: the first press lands on the next grid line in that direction.
                ? base + (amount > 0 ? Math.ceil(offset) : Math.floor(offset)) * unit
                : current + amount;
            next = clamp(roundToPrecision(raw, current, resolvedStep, resolvedLargeStep, resolvedSmallStep, min));
        }

        if (next === current) return false;
        commit(next);
        setStepCount((count) => count + 1);
        return true;
    };

    const setToBound: NumberFieldContextType['setToBound'] = (bound) => {
        if (disabled || readOnly) return;
        const target = bound === 'min' ? min : max;
        if (target === undefined) return;
        commit(target);
        setStepCount((count) => count + 1);
    };

    const canIncrement = !disabled && !readOnly && (max === undefined || inputValue === '' || inputValue < max);
    const canDecrement = !disabled && !readOnly && (min === undefined || inputValue === '' || inputValue > min);

    const [scrubbing, setScrubbing] = React.useState(false);
    const contextValues: NumberFieldContextType = {
        scrubbing,
        setScrubbing,
        inputValue,
        handleOnChange,
        handleStep,
        commitValue,
        setToBound,
        notifyCommit,
        stepCount,
        canIncrement,
        canDecrement,
        id,
        name,
        min,
        max,
        step: resolvedStep,
        disabled,
        readOnly,
        required,
        invalid,
        rootClass,
        format,
        locale,
        allowWheelScrub,
        allowOutOfRange,
        form,
        inputRef,
        fieldStateAttributes: fieldInteraction.stateAttributes
    };

    return (
        <div
            ref={ref}
            className={clsx(rootClass && `${rootClass}-root`, className)}
            {...fieldInteraction.stateAttributes}
            {...props}
            onFocus={(event) => {
                onFocus?.(event);
                fieldInteraction.onFocus();
            }}
            onBlur={(event) => {
                onBlur?.(event);
                // Moving between the input and the stepper buttons stays inside the field.
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) fieldInteraction.onBlur();
            }}
            data-slot="number-field-root"
            data-disabled={disabled ? '' : undefined}
            data-readonly={readOnly ? '' : undefined}
            data-required={required ? '' : undefined}
            data-invalid={invalid ? '' : undefined}
            data-scrubbing={scrubbing ? '' : undefined}
        >
            <NumberFieldContext.Provider value={contextValues}>
                {children}
            </NumberFieldContext.Provider>
        </div>
    );
});

NumberFieldRoot.displayName = COMPONENT_NAME;

export default NumberFieldRoot;
