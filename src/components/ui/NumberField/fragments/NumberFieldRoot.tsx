import React, { forwardRef, ElementRef, ComponentPropsWithoutRef, useRef } from 'react';
import { useControllableState } from '~/core/hooks/useControllableState';
import { useFormReset } from '~/core/hooks/useFormReset';
import { callWithDetails, createValueChangeDetails, ValueChangeDetails, ValueCommitDetails } from '~/core/utils/changeDetails';
import { roundToFormat } from '../utils/numberFormat';
import NumberFieldContext, { NumberFieldChangeSource, NumberFieldContextType } from '../contexts/NumberFieldContext';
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
    /**
     * Called on every change. A two-parameter handler also gets details: the `reason`
     * (`input-change`, `keyboard`, `increment-press`, `wheel`, `scrub`...), the DOM `event`,
     * and `cancel()` to keep the current value.
     */
    onValueChange?: (value: number | '', details: ValueChangeDetails) => void
    /**
     * Amount added or removed by ArrowUp/ArrowDown and the stepper buttons. Defaults to 1.
     * `"any"` also steps by 1, but accepts any typed number in form validation.
     */
    step?: number | 'any'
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
    locale?: Intl.LocalesArgument
    /** Let the mouse wheel step the value while the input is focused. */
    allowWheelScrub?: boolean
    /**
     * Called with the settled value: on blur or Enter after typing, when a stepper button or
     * scrub is released, and right away for keyboard steps. Fires only when the value changed.
     * A two-parameter handler also gets the `reason` and DOM `event`.
     */
    onValueCommit?: (value: number | '', details: ValueCommitDetails) => void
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

const isValidStep = (value: number | 'any' | undefined): value is number => {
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

    const visibleInputRef = useRef<HTMLInputElement | null>(null);
    const [syncCount, setSyncCount] = React.useState(0);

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

    // The value before the first change since the last commit, so a commit only fires on a real change.
    const uncommittedFromRef = useRef<{ value: number | '' } | null>(null);
    const onValueCommitRef = useRef(onValueCommit);
    onValueCommitRef.current = onValueCommit;

    /** Returns whether the value changed (false too when `onValueChange` cancelled it). */
    const change = (next: number | '', { reason, event }: NumberFieldChangeSource) => {
        const previous = valueRef.current;
        if (next === previous) return false;
        if (!setInputValue(next, createValueChangeDetails(reason, event))) return false;
        valueRef.current = next;
        uncommittedFromRef.current ??= { value: previous };
        return true;
    };

    // For changes that aren't typed: the input shows the new value instead of the typed text.
    const changeAndSync = (next: number | '', source: NumberFieldChangeSource) => {
        if (!change(next, source)) return false;
        setSyncCount((count) => count + 1);
        return true;
    };

    // Typing is not clamped per keystroke (that makes multi-digit entry impossible,
    // e.g. typing "50" with min=10). The value is clamped when it is committed
    // on blur / Enter, and native min/max attributes surface out-of-range state.
    const handleOnChange: NumberFieldContextType['handleOnChange'] = (input, source) => {
        if (input !== '' && !Number.isFinite(input)) return;
        change(input, source);
    };

    const notifyCommit: NumberFieldContextType['notifyCommit'] = ({ reason, event }) => {
        const uncommittedFrom = uncommittedFromRef.current;
        uncommittedFromRef.current = null;
        if (!uncommittedFrom || uncommittedFrom.value === valueRef.current) return;
        callWithDetails(onValueCommitRef.current, valueRef.current, { reason, event });
    };

    const commitValue: NumberFieldContextType['commitValue'] = (source, typed = false) => {
        const current = valueRef.current;
        if (current !== '') {
            const rounded = typed && format ? roundToFormat(current, format) : current;
            change(allowOutOfRange ? rounded : clamp(rounded), source);
        }
        notifyCommit(source);
    };

    const handleStep: NumberFieldContextType['handleStep'] = ({ type, direction, count = 1, ...source }) => {
        if (disabled || readOnly) return false;
        const size = type === 'large' ? resolvedLargeStep : type === 'fine' ? resolvedSmallStep : resolvedStep;
        const amount = direction === 'decrement' ? -size : size;

        const current = valueRef.current;
        let next: number;
        if (current === '') {
            // Start from 0 (clamped into range) rather than an arbitrary offset.
            next = clamp(clamp(amount) + amount * (count - 1));
        } else {
            const base = min ?? 0;
            const offset = (current - base) / size;
            const onGrid = Math.abs(offset - Math.round(offset)) < 1e-9;
            const raw = snapOnStep && !onGrid
                // Off the grid: the first step lands on the next grid line in that direction.
                ? base + (amount > 0 ? Math.ceil(offset) : Math.floor(offset)) * size + amount * (count - 1)
                // The first step can land on a bound (from outside the range); the rest count from there.
                : clamp(current + amount) + amount * (count - 1);
            next = clamp(roundToPrecision(raw, current, resolvedStep, resolvedLargeStep, resolvedSmallStep, min));
        }
        return changeAndSync(next, source);
    };

    const setToBound: NumberFieldContextType['setToBound'] = (bound, source) => {
        if (disabled || readOnly) return;
        const target = bound === 'min' ? min : max;
        if (target !== undefined) changeAndSync(target, source);
    };

    // Return to the default value when the owning form resets, like a native input.
    const defaultValueRef = useRef(defaultValue);
    useFormReset(() => visibleInputRef.current?.form, () => {
        changeAndSync(defaultValueRef.current, { reason: 'form-reset' });
        uncommittedFromRef.current = null;
        // Typed text that never became a value (a lone "-") goes too.
        setSyncCount((count) => count + 1);
    }, [form]);

    const focusInput = () => {
        const input = visibleInputRef.current;
        if (!input || input.ownerDocument.activeElement === input) return;
        input.focus({ preventScroll: true });
        // Focus from code puts the caret at the start in some browsers. Number inputs have no caret API.
        if (input.type === 'text') input.setSelectionRange(input.value.length, input.value.length);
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
        syncCount,
        canIncrement,
        canDecrement,
        id,
        name,
        min,
        max,
        step: step === 'any' ? 'any' : resolvedStep,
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
        visibleInputRef,
        focusInput,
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
