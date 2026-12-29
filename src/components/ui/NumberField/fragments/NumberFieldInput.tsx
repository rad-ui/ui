import React, { useContext, forwardRef, ElementRef, ComponentPropsWithoutRef } from 'react';
import NumberFieldContext, { getStepType } from '../contexts/NumberFieldContext';
import clsx from 'clsx';
import { KEYBOARD_KEYS } from '~/core/utils/keyboard';
import { createCharacterFilter, formatNumber, parseFormattedNumber } from '../utils/numberFormat';
import FieldContext from '~/components/ui/Field/contexts/FieldContext';
import { mergeRefs } from '~/core/utils/mergeRefs';
import type { ValueChangeReason } from '~/core/utils/changeDetails';

export type NumberFieldInputElement = ElementRef<'input'>;
export type NumberFieldInputProps = ComponentPropsWithoutRef<'input'>;

const typingReason = (event: React.ChangeEvent<HTMLInputElement>): ValueChangeReason => {
    if ((event.nativeEvent as InputEvent).inputType === 'insertFromPaste') return 'input-paste';
    return event.target.value.trim() === '' ? 'input-clear' : 'input-change';
};

const isIOS = () => /iP(hone|ad|od)/.test(navigator.userAgent) ||
    // iPadOS reports itself as a Mac.
    (navigator.userAgent.includes('Mac') && navigator.maxTouchPoints > 1);

const NumberFieldInput = forwardRef<NumberFieldInputElement, NumberFieldInputProps>(({ className, onKeyDown, onChange, onBlur, 'aria-invalid': ariaInvalid, ...props }, ref) => {
    const context = useContext(NumberFieldContext);
    // With `format`, the text the user is typing, shown until they leave the field or
    // the value is stepped (by a button, the wheel or a scrub, which keep the input focused).
    const [draft, setDraft] = React.useState<{ text: string; syncCount: number } | null>(null);
    const field = useContext(FieldContext);
    const localInputRef = React.useRef<HTMLInputElement | null>(null);
    const inputRef = context?.visibleInputRef ?? localInputRef;
    const mergedRef = React.useMemo(() => mergeRefs(ref, inputRef), [ref, inputRef]);
    // Without `format` the visible input is the one that submits, so it takes the root's inputRef too.
    const namedRef = React.useMemo(() => mergeRefs(ref, inputRef, context?.inputRef), [ref, inputRef, context?.inputRef]);
    const handleStepRef = React.useRef(context?.handleStep);
    handleStepRef.current = context?.handleStep;
    const notifyCommitRef = React.useRef(context?.notifyCommit);
    notifyCommitRef.current = context?.notifyCommit;
    const wheelEnabled = Boolean(context?.allowWheelScrub && !context.disabled && !context.readOnly);

    // The wheel steps the value only while the input is focused, so scrolling the
    // page past it doesn't change anything. A non-passive listener can stop the
    // page from scrolling at the same time.
    React.useEffect(() => {
        const input = inputRef.current;
        if (!input || !wheelEnabled) return;
        const handleWheel = (event: WheelEvent) => {
            // Ctrl + wheel is a pinch zoom.
            if (event.ctrlKey || input.ownerDocument.activeElement !== input) return;
            const isSideways = Math.abs(event.deltaX) > Math.abs(event.deltaY);
            // Some browsers turn Shift + wheel into a sideways scroll; without Shift, let the page have it.
            const delta = isSideways && event.shiftKey ? event.deltaX : event.deltaY;
            if (delta === 0 || (isSideways && !event.shiftKey)) return;
            event.preventDefault();
            const source = { reason: 'wheel', event } as const;
            handleStepRef.current?.({ direction: delta < 0 ? 'increment' : 'decrement', type: getStepType(event), ...source });
            notifyCommitRef.current?.(source);
        };
        input.addEventListener('wheel', handleWheel, { passive: false });
        return () => input.removeEventListener('wheel', handleWheel);
    }, [wheelEnabled, inputRef]);

    const { format: contextFormat, locale: contextLocale } = context ?? {};
    const formatKey = contextFormat && JSON.stringify([contextLocale, contextFormat]);
    const isAllowedCharacter = React.useMemo(
        () => (contextFormat ? createCharacterFilter(contextLocale, contextFormat) : () => true),
        // eslint-disable-next-line react-hooks/exhaustive-deps -- inline `format` objects are compared by content
        [formatKey]
    );

    // The iOS number pads have no minus key. Set after mount, so the server's markup matches.
    const allowsNegative = context?.min === undefined || context.min < 0 || Boolean(context.allowOutOfRange);
    const [needsTextKeyboard, setNeedsTextKeyboard] = React.useState(false);
    React.useEffect(() => {
        setNeedsTextKeyboard(allowsNegative && isIOS());
    }, [allowsNegative]);

    if (!context) {
        console.error('NumberFieldInput must be used within a NumberField');
        return null;
    }
    const {
        inputValue,
        handleOnChange,
        handleStep,
        commitValue,
        notifyCommit,
        syncCount,
        setToBound,
        id,
        name,
        min,
        max,
        step,
        disabled,
        readOnly,
        required,
        invalid,
        rootClass,
        format,
        locale,
        allowWheelScrub
    } = context;

    const isEditable = !disabled && !readOnly;
    // A step after typing replaces the typed text, so the value is no longer a typed one.
    const isDraftShown = draft !== null && draft.syncCount === syncCount;

    const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
        onKeyDown?.(event);
        if (event.defaultPrevented || !isEditable) return;
        const isPlainCharacter = event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey;
        // Stopping a letter here, rather than undoing it after, keeps the caret where it is.
        if (isPlainCharacter && !event.nativeEvent.isComposing && !isAllowedCharacter(event.key)) {
            event.preventDefault();
            return;
        }
        const source = { reason: 'keyboard', event: event.nativeEvent } as const;
        // Keys that change the value show the newly formatted value.
        if (format && [KEYBOARD_KEYS.ARROW_UP, KEYBOARD_KEYS.ARROW_DOWN, 'PageUp', 'PageDown', 'Home', 'End', 'Enter'].includes(event.key)) {
            setDraft(null);
        }

        // Keyboard steps settle at once, so they commit right away.
        const commitAfter = [KEYBOARD_KEYS.ARROW_UP, KEYBOARD_KEYS.ARROW_DOWN, 'PageUp', 'PageDown', 'Home', 'End'].includes(event.key);

        switch (event.key) {
        case KEYBOARD_KEYS.ARROW_UP:
            event.preventDefault();
            handleStep({ direction: 'increment', type: getStepType(event), ...source });
            break;
        case KEYBOARD_KEYS.ARROW_DOWN:
            event.preventDefault();
            handleStep({ direction: 'decrement', type: getStepType(event), ...source });
            break;
        case 'PageUp':
            event.preventDefault();
            handleStep({ direction: 'increment', type: 'large', ...source });
            break;
        case 'PageDown':
            event.preventDefault();
            handleStep({ direction: 'decrement', type: 'large', ...source });
            break;
        case 'Home':
            if (min !== undefined) {
                event.preventDefault();
                setToBound('min', source);
            }
            break;
        case 'End':
            if (max !== undefined) {
                event.preventDefault();
                setToBound('max', source);
            }
            break;
        case 'Enter':
            // Clamp before an implicit form submission; do not prevent submission.
            commitValue({ reason: 'input-blur', event: event.nativeEvent }, isDraftShown);
            break;
        }
        if (commitAfter) notifyCommit(source);
    };

    const sharedAttributes = {
        ...context.fieldStateAttributes,
        'aria-invalid': ariaInvalid ?? (invalid ? true : undefined),
        'aria-describedby': [props['aria-describedby'], field?.describedBy].filter(Boolean).join(' ') || undefined,
        'data-slot': 'number-field-input',
        'data-disabled': disabled ? '' : undefined,
        'data-readonly': readOnly ? '' : undefined,
        'data-required': required ? '' : undefined,
        'data-invalid': invalid ? '' : undefined,
        className: clsx(rootClass && `${rootClass}-input`, className)
    };

    if (format) {
        const formatted = formatNumber(inputValue, locale, format);
        return (
            <>
                <input
                    ref={mergedRef}
                    type="text"
                    role="spinbutton"
                    inputMode={needsTextKeyboard ? 'text' : format.maximumFractionDigits === 0 ? 'numeric' : 'decimal'}
                    autoComplete="off"
                    autoCorrect="off"
                    spellCheck={false}
                    form={context.form}
                    id={id}
                    disabled={disabled}
                    readOnly={readOnly}
                    required={required}
                    aria-valuenow={inputValue === '' ? undefined : inputValue}
                    aria-valuemin={min}
                    aria-valuemax={max}
                    aria-valuetext={formatted || undefined}
                    {...props}
                    {...sharedAttributes}
                    value={isDraftShown ? draft.text : formatted}
                    onKeyDown={handleKeyDown}
                    onChange={(event) => {
                        onChange?.(event);
                        if (event.defaultPrevented) return;
                        const isComposing = (event.nativeEvent as InputEvent).isComposing;
                        // Pasted text can bring words along ("Total: $1,200"): keep what the format can hold.
                        const text = isComposing ? event.target.value : Array.from(event.target.value).filter(isAllowedCharacter).join('');
                        setDraft({ text, syncCount });
                        const parsed = parseFormattedNumber(text, locale, format);
                        if (parsed !== null) handleOnChange(parsed, { reason: typingReason(event), event: event.nativeEvent });
                    }}
                    onBlur={(event) => {
                        if (isEditable) commitValue({ reason: 'input-blur', event: event.nativeEvent }, isDraftShown);
                        setDraft(null);
                        onBlur?.(event);
                    }}
                />
                {/* The visible text is formatted; forms submit the plain number. */}
                {name && <input ref={context.inputRef} type="hidden" name={name} form={context.form} value={inputValue} disabled={disabled} />}
            </>
        );
    }

    return (
        <input
            ref={namedRef}
            type="number"
            id={id}
            name={name}
            form={context.form}
            min={context.allowOutOfRange ? undefined : min}
            max={context.allowOutOfRange ? undefined : max}
            step={step}
            disabled={disabled}
            readOnly={readOnly}
            required={required}
            {...context.fieldStateAttributes}
            {...props}
            aria-invalid={ariaInvalid ?? (invalid ? true : undefined)}
            aria-describedby={[props['aria-describedby'], field?.describedBy].filter(Boolean).join(' ') || undefined}
            data-slot="number-field-input"
            data-disabled={disabled ? '' : undefined}
            data-readonly={readOnly ? '' : undefined}
            data-required={required ? '' : undefined}
            data-invalid={invalid ? '' : undefined}
            value={inputValue === '' ? '' : inputValue}
            onKeyDown={handleKeyDown}
            onChange={(event) => {
                onChange?.(event);
                const val = event.target.value;
                handleOnChange(val === '' ? '' : Number(val), { reason: typingReason(event), event: event.nativeEvent });
            }}
            onBlur={(event) => {
                if (isEditable) commitValue({ reason: 'input-blur', event: event.nativeEvent });
                onBlur?.(event);
            }}
            className={clsx(rootClass && `${rootClass}-input`, className)}
        />
    );
});

NumberFieldInput.displayName = 'NumberFieldInput';

export default NumberFieldInput;
