'use client';

import React from 'react';
import useLayoutEffect from '~/core/hooks/useLayoutEffect';

export type FieldDescriptionKind = 'description' | 'error';

/** The ValidityState flags a Field.Error can `match`. */
export type FieldValidityKey =
    | 'badInput'
    | 'customError'
    | 'patternMismatch'
    | 'rangeOverflow'
    | 'rangeUnderflow'
    | 'stepMismatch'
    | 'tooLong'
    | 'tooShort'
    | 'typeMismatch'
    | 'valueMissing';

export type FieldValidityState = Record<FieldValidityKey, boolean> & { valid: boolean };

export type FieldValidityData = {
    /** A snapshot of the control's ValidityState, or null before the first check. */
    state: FieldValidityState | null;
    /** Messages from `validate`, or the browser's validation message. */
    errors: string[];
    /** The value that was checked. */
    value: unknown;
};

export type FieldValidationMode = 'onSubmit' | 'onBlur' | 'onChange';

export type FieldContextValue = {
    rootClass: string;
    /** The id the control renders with; Label points at it with htmlFor. */
    controlId: string;
    /** A Control with its own id reports it so the Label still points at it. */
    setControlId: (id: string | undefined) => void;
    /** Ids of mounted Description and Error parts, in mount order, for aria-describedby. */
    describedBy: string | undefined;
    registerDescription: (id: string, kind: FieldDescriptionKind) => () => void;
    name?: string;
    invalid: boolean;
    disabled: boolean;
    required: boolean;
    touched: boolean;
    dirty: boolean;
    focused: boolean;
    /** The control holds a value: non-empty text, a checked box or a picked option. */
    filled: boolean;
    setTouched: (touched: boolean) => void;
    setDirty: (dirty: boolean) => void;
    setFocused: (focused: boolean) => void;
    setFilled: (filled: boolean) => void;
    /** Latest validation result, checked silently on every change. */
    validity: FieldValidityData;
    /** True once the result should be shown (after blur, change or submit, per `validationMode`). */
    validityShown: boolean;
    validationMode: FieldValidationMode;
    /** Runs native and custom validation; `show` reveals the result. Returns whether the field is valid. */
    validate: (show?: boolean) => boolean;
    /** `validate` after the root's `validationDebounceTime`. */
    validateDebounced: (show?: boolean) => void;
    /** True while an async `validate` is pending. */
    validating: boolean;
    /** Messages Field.Error shows by default: Form errors first, then validation errors. */
    errorMessages: string[];
    /** Clears this field's Form error once the user edits it. */
    clearFormError?: (name: string) => void;
    /** The control element, registered by Field.Control (or a group's validation input). */
    controlRef: React.MutableRefObject<HTMLElement | null>;
    /** Reads the value `validate` gets, for controls whose element value isn't it (checkbox and radio groups). */
    controlValueRef: React.MutableRefObject<(() => unknown) | null>;
    /** Id of the root-level Field.Label, so a group control can point aria-labelledby at it. */
    labelId: string | undefined;
    setLabelId: (id: string | undefined) => void;
    /** True inside Field.Item: the context describes one item of a checkbox or radio group. */
    item: boolean;
    /** Shared data-* state, spread on every part so each can be styled on its own. */
    stateAttributes: Record<string, string>;
};

const FieldContext = React.createContext<FieldContextValue | null>(null);

export const useFieldContext = (part: string): FieldContextValue => {
    const context = React.useContext(FieldContext);
    if (!context) {
        throw new Error(`Field.${part} must be rendered inside Field.Root.`);
    }
    return context;
};

const sameValue = (a: unknown, b: unknown) =>
    Object.is(a, b) || (Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((item, index) => Object.is(item, b[index])));

/**
 * For Rad UI controls other than Field.Control (Checkbox, Switch, Select, NumberField):
 * reports focus, blur, edits and whether the control is filled to the surrounding
 * Field, so `data-focused`, `data-touched`, `data-dirty` and `data-filled` follow it.
 * Spread `stateAttributes` on the control and call the handlers from its own.
 * Outside a Field it does nothing.
 */
export const useFieldInteraction = (value: unknown, filled: boolean) => {
    const field = React.useContext(FieldContext);
    const setFilled = field?.setFilled;
    const setDirty = field?.setDirty;
    const setFocused = field?.setFocused;
    const setTouched = field?.setTouched;
    const initialRef = React.useRef(value);
    const lastRef = React.useRef(value);

    useLayoutEffect(() => {
        setFilled?.(filled);
    }, [setFilled, filled]);

    React.useEffect(() => {
        if (sameValue(lastRef.current, value)) return;
        lastRef.current = value;
        // Back at the starting value (a reset) clears dirty; any other edit sets it.
        setDirty?.(!sameValue(initialRef.current, value));
    }, [setDirty, value]);

    const onFocus = React.useCallback(() => setFocused?.(true), [setFocused]);
    const onBlur = React.useCallback(() => {
        setFocused?.(false);
        setTouched?.(true);
    }, [setFocused, setTouched]);

    return { stateAttributes: field?.stateAttributes ?? null, onFocus, onBlur };
};

/**
 * For a checkbox or radio group item (RadioGroup.Item, CheckboxGroup.Trigger) inside
 * Field.Item: takes the item's id (so the item's Field.Label points at it), its
 * descriptions and its disabled state. Outside a Field.Item it returns the props unchanged.
 */
export const useFieldItemControlProps = <P extends { id?: string; disabled?: boolean; 'aria-describedby'?: string }>(props: P): P => {
    const field = React.useContext(FieldContext);
    if (!field?.item) return props;
    return {
        ...props,
        id: props.id ?? field.controlId,
        disabled: props.disabled ?? (field.disabled || undefined),
        'aria-describedby': [props['aria-describedby'], field.describedBy].filter(Boolean).join(' ') || undefined
    };
};

const hiddenValidationInputStyle: React.CSSProperties = {
    position: 'absolute',
    width: 1,
    height: 1,
    margin: 0,
    padding: 0,
    border: 0,
    opacity: 0,
    pointerEvents: 'none'
};

type FieldGroupProps = {
    name?: string;
    disabled?: boolean;
    required?: boolean;
    'aria-describedby'?: string;
    'aria-invalid'?: boolean | 'true' | 'false' | 'grammar' | 'spelling';
    'aria-labelledby'?: string;
    'aria-label'?: string;
    onFocus?: React.FocusEventHandler<HTMLElement>;
    onBlur?: React.FocusEventHandler<HTMLElement>;
};

/**
 * Connects a checkbox or radio group root to the surrounding Field: the group takes
 * the field's name, disabled, required, label, descriptions and invalid state; edits,
 * focus and blur drive the field's state and validation like Field.Control does.
 *
 * Returns the props to spread on the group root, a change handler to call with the
 * new value, and `validationInput`, a hidden input to render inside the root so
 * `required` and `validate` run through the browser's constraint validation.
 * Outside a Field it returns the props unchanged and renders no input.
 */
export const useFieldGroup = <P extends FieldGroupProps>(props: P, value: string | string[]) => {
    const field = React.useContext(FieldContext);
    const filled = Array.isArray(value) ? value.length > 0 : value !== '' && value != null;
    const interaction = useFieldInteraction(value, filled);
    const valueRef = React.useRef(value);
    valueRef.current = value;
    const rootRef = React.useRef<HTMLElement | null>(null);

    const controlValueRef = field?.controlValueRef;
    const validate = field?.validate;
    useLayoutEffect(() => {
        if (!controlValueRef) return;
        controlValueRef.current = () => valueRef.current;
        return () => { controlValueRef.current = null; };
    }, [controlValueRef]);

    // Check silently on mount, like Field.Control, so a `validate` error blocks native submission.
    React.useEffect(() => { validate?.(false); }, [validate]);

    // Re-check after every change of value, showing the result per the field's validation mode.
    const lastValueRef = React.useRef(value);
    const validityShown = field?.validityShown;
    const validationMode = field?.validationMode;
    const validateDebounced = field?.validateDebounced;
    const clearFormError = field?.clearFormError;
    const fieldName = props.name ?? field?.name;
    React.useEffect(() => {
        if (lastValueRef.current === value) return;
        lastValueRef.current = value;
        if (fieldName) clearFormError?.(fieldName);
        validateDebounced?.(validationMode === 'onChange' || Boolean(validityShown));
    }, [value, fieldName, clearFormError, validateDebounced, validationMode, validityShown]);

    if (!field) return { groupProps: props, rootRef, validationInput: null };

    const disabled = props.disabled ?? field.disabled;
    const required = props.required ?? field.required;
    const groupProps: P = {
        ...props,
        name: fieldName,
        disabled: disabled || undefined,
        required: required || undefined,
        'aria-describedby': [props['aria-describedby'], field.describedBy].filter(Boolean).join(' ') || undefined,
        'aria-invalid': props['aria-invalid'] ?? (field.invalid || undefined),
        'aria-labelledby': props['aria-labelledby'] ?? (props['aria-label'] ? undefined : field.labelId),
        onFocus: (event: React.FocusEvent<HTMLElement>) => {
            props.onFocus?.(event);
            interaction.onFocus();
        },
        onBlur: (event: React.FocusEvent<HTMLElement>) => {
            props.onBlur?.(event);
            // Moving between items stays inside the group: not a blur of the field.
            if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
            interaction.onBlur();
            field.validate(field.validationMode === 'onBlur' || field.validityShown);
        }
    };

    const stringValue = Array.isArray(value) ? value.join(',') : (value ?? '');
    const validationInput = (
        <input
            ref={(node) => { field.controlRef.current = node; }}
            aria-hidden="true"
            tabIndex={-1}
            value={stringValue}
            required={required || undefined}
            disabled={disabled || undefined}
            onChange={() => {}}
            // A Form focuses the first invalid control: send focus to the checked item, or the first one.
            onFocus={() => {
                const root = rootRef.current;
                const target = root?.querySelector<HTMLElement>('[aria-checked="true"]:not([disabled]), [data-state="checked"]:not([disabled])') ??
                    root?.querySelector<HTMLElement>('button:not([disabled]), [role="radio"]:not([aria-disabled="true"]), [role="checkbox"]:not([aria-disabled="true"])');
                target?.focus();
            }}
            onInvalid={() => {
                field.setTouched(true);
                field.validate(true);
            }}
            style={hiddenValidationInputStyle}
            data-slot="field-group-validation"
        />
    );

    return { groupProps, rootRef, validationInput };
};

export const useFieldDescription = (id: string, kind: FieldDescriptionKind) => {
    const { registerDescription } = useFieldContext(kind === 'error' ? 'Error' : 'Description');
    useLayoutEffect(() => registerDescription(id, kind), [registerDescription, id, kind]);
};

export default FieldContext;

type FieldControlProps = {
    id?: string;
    name?: string;
    disabled?: boolean;
    required?: boolean;
    'aria-describedby'?: string;
    'aria-invalid'?: boolean | 'true' | 'false' | 'grammar' | 'spelling';
};

/**
 * Lets a Rad UI control (Checkbox, Switch, Select, NumberField) placed inside
 * Field.Root pick up the field's id (so Field.Label points at it), name,
 * disabled, required, description and invalid state. Its own props win.
 * Outside a Field it returns the props unchanged.
 */
export const useFieldControlProps = <P extends FieldControlProps>(props: P): P => {
    const field = React.useContext(FieldContext);
    if (!field) return props;
    return {
        ...props,
        id: props.id ?? field.controlId,
        name: props.name ?? field.name,
        disabled: props.disabled ?? (field.disabled || undefined),
        required: props.required ?? (field.required || undefined),
        'aria-describedby': [props['aria-describedby'], field.describedBy].filter(Boolean).join(' ') || undefined,
        'aria-invalid': props['aria-invalid'] ?? (field.invalid || undefined)
    };
};
