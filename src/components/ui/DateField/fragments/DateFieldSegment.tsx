'use client';

import React, { forwardRef, ElementRef, ComponentPropsWithoutRef } from 'react';
import clsx from 'clsx';
import Primitive from '~/core/primitives/Primitive';
import composeEventHandlers from '~/core/hooks/composeEventHandlers';
import { mergeRefs } from '~/core/utils/mergeRefs';
import { DateUnit, formatDigits, monthNames, readDigits, unitNames } from '~/core/utils/dates/dateLocale';
import { DateFieldSegmentData, useDateFieldContext } from '../contexts/DateFieldContext';

export type DateFieldSegmentElement = ElementRef<typeof Primitive.input>;
export type DateFieldSegmentProps = Omit<ComponentPropsWithoutRef<typeof Primitive.input>, 'value' | 'defaultValue' | 'type'> & {
    /** The segment to show, from `DateField.Segments`. */
    segment: DateFieldSegmentData;
};

const LENGTH: Record<DateUnit, number> = { day: 2, month: 2, year: 4 };
/** Page Up and Page Down: a week, a quarter, a decade. */
const PAGE: Record<DateUnit, number> = { day: 7, month: 3, year: 10 };

/**
 * The characters typed into a settled segment. Its text is selected on focus, so they normally replace it;
 * if the selection was lost they arrive in front of, inside or behind it.
 */
const typedText = (before: string, after: string) => {
    if (after.length <= before.length) return after;
    let start = 0;
    while (start < before.length && before[start] === after[start]) start += 1;
    return after.slice(start, start + after.length - before.length);
};

/** One number of the date, or a separator between two. */
const DateFieldSegment = forwardRef<DateFieldSegmentElement, DateFieldSegmentProps>(({ segment, ...props }, ref) => {
    const { rootClass } = useDateFieldContext('Segment');
    if (segment.type === 'literal') {
        return <span aria-hidden="true" className={rootClass ? `${rootClass}-literal` : undefined} data-type="literal" data-slot="date-field-literal">{segment.text}</span>;
    }
    return <EditableSegment ref={ref} unit={segment.type} {...props} />;
});

type EditableSegmentProps = Omit<DateFieldSegmentProps, 'segment'> & { unit: DateUnit };

const EditableSegment = forwardRef<DateFieldSegmentElement, EditableSegmentProps>(({
    unit, className, style, onChange, onKeyDown, onFocus, onBlur, onPaste, onClick, onCompositionEnd, ...props
}, ref) => {
    const context = useDateFieldContext('Segment');
    const { rootClass, locale, layoutDir, units, parts, typing, placeholders, registerSegment, focusNeighbour, disabled, readOnly, required, invalid, describedBy, maxOf } = context;
    const register = React.useCallback((node: HTMLElement | null) => registerSegment(unit, node as HTMLInputElement | null), [registerSegment, unit]);
    const mergedRef = React.useMemo(() => mergeRefs(ref, register), [ref, register]);
    // Text an input method is still composing, shown as it is until it's done.
    const [composing, setComposing] = React.useState<string | null>(null);

    const length = LENGTH[unit];
    const number = parts[unit];
    const settled = number === null ? '' : formatDigits(number, locale, length);
    const typed = typing?.unit === unit ? Array.from(typing.digits).map((digit) => formatDigits(Number(digit), locale)).join('') : null;
    const text = typed ?? settled;

    const readInput = (raw: string, event: Event) => {
        const deleted = ((event as InputEvent).inputType ?? '').startsWith('delete');
        if (raw === '' || (deleted && typed === null)) {
            context.clearUnit(unit, event);
            return;
        }
        const all = readDigits(raw);
        // Autofill and some keyboards' clipboard buttons insert a whole date without a paste event.
        if (all.length > length && context.pasteText(raw, event)) return;
        const added = typed === null || !raw.startsWith(typed) ? typedText(text, raw) : raw.slice(typed.length);
        const digits = readDigits(added);
        if (digits || deleted) context.typeDigits(unit, all, digits, event);
        // Typing the separator moves on, for people who type "9/7/2026" straight through. After "09" the next
        // segment already has focus, with nothing typed in it yet, so its "/" is skipped.
        else if (typed && /^[\s./,-]$/.test(added)) focusNeighbour(unit, 1);
    };

    return (
        <Primitive.input
            ref={mergedRef}
            type="text"
            role="spinbutton"
            inputMode="numeric"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            enterKeyHint={unit === units[units.length - 1] ? 'done' : 'next'}
            size={length}
            placeholder={placeholders[unit]}
            aria-label={unitNames(locale)[unit]}
            aria-valuenow={number ?? undefined}
            aria-valuemin={1}
            aria-valuemax={maxOf(unit)}
            // A month is easier to follow by name.
            aria-valuetext={number === null ? undefined : unit === 'month' ? `${settled} – ${monthNames(locale)[number - 1]}` : settled}
            // Once is enough: the group has it too, but not every screen reader reads a group's description.
            aria-describedby={unit === units[0] ? describedBy : undefined}
            suppressHydrationWarning
            className={clsx(rootClass && `${rootClass}-segment`, className) || undefined}
            // Room for the digits without any styles; a theme can override it.
            style={style}
            {...props}
            aria-invalid={invalid || undefined}
            aria-required={required || undefined}
            disabled={disabled}
            readOnly={readOnly}
            data-type={unit}
            data-placeholder={text ? undefined : ''}
            data-invalid={invalid ? '' : undefined}
            data-disabled={disabled ? '' : undefined}
            data-readonly={readOnly ? '' : undefined}
            data-slot="date-field-segment"
            value={composing ?? text}
            onChange={composeEventHandlers(onChange, (event: React.ChangeEvent<HTMLInputElement>) => {
                const raw = event.target.value;
                if ((event.nativeEvent as InputEvent).isComposing) {
                    setComposing(raw);
                    return;
                }
                setComposing(null);
                readInput(raw, event.nativeEvent);
            })}
            onCompositionEnd={composeEventHandlers(onCompositionEnd, (event: React.CompositionEvent<HTMLInputElement>) => {
                if (composing === null) return;
                setComposing(null);
                readInput(event.currentTarget.value, event.nativeEvent);
            })}
            onPaste={composeEventHandlers(onPaste, (event: React.ClipboardEvent<HTMLInputElement>) => {
                const pasted = event.clipboardData.getData('text');
                event.preventDefault();
                if (context.pasteText(pasted, event.nativeEvent)) return;
                // Not a whole date: a lone number goes into this segment.
                const digits = readDigits(pasted);
                if (/^\s*\p{Nd}+\s*$/u.test(pasted) && digits.length <= length) {
                    context.settleTyping(event.nativeEvent);
                    context.typeDigits(unit, digits, digits, event.nativeEvent);
                }
            })}
            onFocus={composeEventHandlers(onFocus, (event: React.FocusEvent<HTMLInputElement>) => event.currentTarget.select())}
            onClick={composeEventHandlers(onClick, (event: React.MouseEvent<HTMLInputElement>) => {
                // A click puts a caret in the number; the segment is edited as a whole.
                if (typed === null) event.currentTarget.select();
            })}
            onBlur={composeEventHandlers(onBlur, (event: React.FocusEvent<HTMLInputElement>) => {
                setComposing(null);
                context.settleTyping(event.nativeEvent);
            })}
            onKeyDown={composeEventHandlers(onKeyDown, (event: React.KeyboardEvent<HTMLInputElement>) => {
                if (event.altKey || event.ctrlKey || event.metaKey || event.nativeEvent.isComposing) return;
                const native = event.nativeEvent;
                switch (event.key) {
                case 'ArrowUp':
                case 'ArrowDown':
                    event.preventDefault();
                    context.stepUnit(unit, event.key === 'ArrowUp' ? 1 : -1, native);
                    break;
                case 'PageUp':
                case 'PageDown':
                    event.preventDefault();
                    context.stepUnit(unit, event.key === 'PageUp' ? PAGE[unit] : -PAGE[unit], native);
                    break;
                case 'Home':
                case 'End':
                    event.preventDefault();
                    context.jumpUnit(unit, event.key === 'Home' ? 'min' : 'max', native);
                    break;
                case 'ArrowLeft':
                case 'ArrowRight':
                    // Selecting text with Shift stays the browser's.
                    if (event.shiftKey) break;
                    event.preventDefault();
                    focusNeighbour(unit, (event.key === 'ArrowRight') === (layoutDir === 'ltr') ? 1 : -1);
                    break;
                case 'Backspace':
                    if (text === '') {
                        event.preventDefault();
                        focusNeighbour(unit, -1);
                    }
                    break;
                case 'Enter':
                    // Finish a year still being typed before the form submits.
                    context.settleTyping(native);
                    break;
                }
            })}
        />
    );
});

EditableSegment.displayName = 'DateFieldEditableSegment';
DateFieldSegment.displayName = 'DateFieldSegment';

export default DateFieldSegment;
