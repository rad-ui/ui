import React from 'react';
import FieldContext, { useFieldInteraction } from '~/components/ui/Field/contexts/FieldContext';
import useLayoutEffect from '~/core/hooks/useLayoutEffect';
import { useFormReset } from '~/core/hooks/useFormReset';
import { DateRange, ISODate } from '~/core/utils/dates/isoDate';
import { visuallyHiddenStyle } from '~/core/utils/dates/visuallyHiddenStyle';

/** What the browser should check. It gives the messages, in the user's language. */
export type DateCheck = {
    /** The date to check against `min` and `max`. */
    date: ISODate | null;
    min?: ISODate;
    max?: ISODate;
    /** Something is entered but it isn't a whole date yet: reported like an empty required field. */
    incomplete?: boolean;
    /** The input can't be accepted: no such day, or an unavailable one. */
    unacceptable?: boolean;
};

type DateFormControlOptions = {
    /** The value a Field's `validate` gets. */
    value: ISODate | DateRange | null;
    /** Changes whenever `value` or `check` does. */
    valueKey: string;
    filled: boolean;
    check: DateCheck;
    /** One hidden input each, holding what the form submits. */
    entries: Array<{ name: string | undefined; value: string }>;
    form?: string;
    invalid?: boolean;
    disabled: boolean;
    readOnly: boolean;
    required: boolean;
    focus: () => void;
    reset: () => void;
};

const isOutside = ({ date, min, max }: DateCheck) => Boolean(date && ((min && date < min) || (max && date > max)));

/**
 * Connects a date control made of several inputs to forms and to a surrounding Field.
 *
 * Forms get the date from hidden inputs. A second, visually hidden input takes part in the browser's
 * validation: a native date input reads the same `YYYY-MM-DD`, `min` and `max`, so `required` and the
 * bounds behave, and are worded, as they are natively. It's also what a label points at; it passes focus on.
 */
export const useDateFormControl = ({ value, valueKey, filled, check, entries, form, invalid: invalidProp, disabled, readOnly, required, focus, reset }: DateFormControlOptions) => {
    const field = React.useContext(FieldContext);
    const generatedId = React.useId();
    const interaction = useFieldInteraction(valueKey, filled);
    const inputRef = React.useRef<HTMLInputElement | null>(null);
    // Outside a Field, problems show once the user has left the control or tried to submit.
    const [shown, setShown] = React.useState<'none' | 'left' | 'submitted'>('none');

    const valueRef = React.useRef(value);
    valueRef.current = value;
    const controlRef = field?.controlRef;
    const controlValueRef = field?.controlValueRef;
    const setInput = React.useCallback((node: HTMLInputElement | null) => {
        inputRef.current = node;
        if (controlRef) controlRef.current = node;
    }, [controlRef]);
    useLayoutEffect(() => {
        if (!controlValueRef) return;
        controlValueRef.current = () => valueRef.current;
        return () => { controlValueRef.current = null; };
    }, [controlValueRef]);

    // Check silently on mount, like Field.Control, so a `validate` error blocks native submission.
    const validate = field?.validate;
    React.useEffect(() => { validate?.(false); }, [validate]);

    const lastKeyRef = React.useRef(valueKey);
    const validityShown = field?.validityShown;
    const validationMode = field?.validationMode;
    const validateDebounced = field?.validateDebounced;
    const clearFormError = field?.clearFormError;
    const fieldName = field?.name;
    React.useEffect(() => {
        if (lastKeyRef.current === valueKey) return;
        lastKeyRef.current = valueKey;
        if (fieldName) clearFormError?.(fieldName);
        validateDebounced?.(validationMode === 'onChange' || Boolean(validityShown));
    }, [valueKey, fieldName, clearFormError, validateDebounced, validationMode, validityShown]);

    const resetRef = React.useRef(reset);
    resetRef.current = reset;
    useFormReset(() => inputRef.current?.form, () => {
        setShown('none');
        resetRef.current();
    }, [form]);

    const missing = required && !filled;
    const hasProblem = Boolean(check.incomplete || check.unacceptable || isOutside(check));
    const invalid = invalidProp ?? (field
        ? field.invalid
        : !disabled && !readOnly && ((shown !== 'none' && hasProblem) || (shown === 'submitted' && missing)));

    const checked = check.unacceptable
        // `-` never matches the pattern.
        ? { type: 'text', value: '-', pattern: '\\d{4}-\\d{2}-\\d{2}' }
        : check.incomplete || missing
            ? { type: 'date', value: '', required: true }
            : { type: 'date', value: check.date ?? '', min: check.min, max: check.max, required };

    const inputs = (
        <>
            {entries.map((entry) => entry.name && (
                <input key={entry.name} type="hidden" name={entry.name} form={form} value={entry.value} disabled={disabled} data-slot="date-form-value" />
            ))}
            <input
                ref={setInput}
                id={field?.controlId ?? `${generatedId}-control`}
                {...checked}
                form={form}
                disabled={disabled}
                readOnly={readOnly}
                aria-hidden="true"
                tabIndex={-1}
                autoComplete="off"
                style={visuallyHiddenStyle}
                data-slot="date-form-validation"
                onChange={() => {}}
                onFocus={focus}
                onInvalid={() => {
                    setShown('submitted');
                    if (field) {
                        field.setTouched(true);
                        field.validate(true);
                    }
                }}
            />
        </>
    );

    return {
        invalid: Boolean(invalid),
        inputs,
        stateAttributes: field?.stateAttributes ?? null,
        labelId: field?.labelId,
        describedBy: field?.describedBy,
        /** Focus came into the control. */
        onEnter: interaction.onFocus,
        /** Focus left the control as a whole. */
        onLeave: () => {
            setShown((current) => (current === 'none' ? 'left' : current));
            interaction.onBlur();
            if (field) field.validate(field.validationMode === 'onBlur' || field.validityShown);
        }
    };
};

/** A Field's name, disabled and required state, for props left out on the control itself. */
export const useFieldDefaults = <P extends { name?: string; disabled?: boolean; required?: boolean }>(props: P) => {
    const field = React.useContext(FieldContext);
    return {
        name: props.name ?? field?.name,
        disabled: Boolean(props.disabled ?? field?.disabled),
        required: Boolean(props.required ?? field?.required)
    };
};
