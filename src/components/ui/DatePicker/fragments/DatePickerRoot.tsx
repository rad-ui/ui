'use client';

import React, { forwardRef, ElementRef, ComponentPropsWithoutRef } from 'react';
import clsx from 'clsx';
import Primitive from '~/core/primitives/Primitive';
import PopoverPrimitive from '~/core/primitives/Popover';
import composeEventHandlers from '~/core/hooks/composeEventHandlers';
import { useComponentClass } from '~/components/ui/Theme/useComponentClass';
import { useControllableState } from '~/core/hooks/useControllableState';
import { useDirection } from '~/core/hooks/useDirection';
import { useDateValue } from '~/core/hooks/useDateValue';
import { useLocale } from '~/core/hooks/useBrowserValue';
import { PopupActions, usePopupActions } from '~/core/hooks/usePopupActions';
import { stateData } from '~/core/utils/stateAttributes';
import { createOpenChangeDetails, callOpenChange, OpenChangeDetails } from '~/core/utils/openChangeDetails';
import { createDateChangeDetails } from '~/core/utils/dates/dateChangeDetails';
import { DateUnit } from '~/core/utils/dates/dateLocale';
import { addDays, ISODate } from '~/core/utils/dates/isoDate';
import type { CalendarRangeProps, CalendarSingleProps } from '~/components/ui/Calendar/fragments/CalendarRoot';
import { DateFieldStatus } from '~/components/ui/DateField/contexts/DateFieldContext';
import { DateCheck, useDateFormControl, useFieldDefaults } from '~/components/ui/DateField/hooks/useDateFormControl';
import DatePickerContext, { DatePickerContextValue, DatePickerInputHandle, DatePickerPart } from '../contexts/DatePickerContext';

const COMPONENT_NAME = 'DatePicker';
const noop = () => {};

type DatePickerSingleProps = CalendarSingleProps;
type DatePickerRangeProps = Omit<CalendarRangeProps, 'onValueChange'> & {
    /**
     * Called when either end changes, with details: `reason`, the `event`, and `cancel()`. Typing can leave
     * an end null, or the start after the end; the picker is invalid then.
     */
    onValueChange?: CalendarRangeProps['onValueChange'];
    /** Form field name of the start date. */
    startName?: string;
    /** Form field name of the end date. */
    endName?: string;
};

export type DatePickerRootElement = ElementRef<typeof Primitive.div>;
export type DatePickerRootProps = (DatePickerSingleProps | DatePickerRangeProps) & {
    /** First date accepted. */
    min?: ISODate;
    /** Last date accepted. */
    max?: ISODate;
    /** Dates in between that aren't accepted, such as booked days. */
    isDateUnavailable?: (date: ISODate) => boolean;
    /** Let a range run over unavailable dates, such as weekends. */
    allowUnavailableInRange?: boolean;
    /** BCP 47 language tag. Defaults to the browser's; set it when rendering on a server. */
    locale?: string;
    /** Today's date. Defaults to the browser's. */
    today?: ISODate;
    /** Text of empty segments. Defaults to the locale's, such as "dd", "mm" and "yyyy". */
    placeholders?: Partial<Record<DateUnit, string>>;
    /**
     * Form field name. The form gets `YYYY-MM-DD`; a range is sent as `YYYY-MM-DD/YYYY-MM-DD`, or as two
     * fields with `startName` and `endName`.
     */
    name?: string;
    /** `id` of a `<form>` elsewhere in the page that the date submits with. */
    form?: string;
    required?: boolean;
    disabled?: boolean;
    readOnly?: boolean;
    /** Forces the invalid state on or off. By default the picker works it out. */
    invalid?: boolean;
    open?: boolean;
    defaultOpen?: boolean;
    /** Called with the next open state and details: `reason`, the `event`, and `cancel()`. */
    onOpenChange?: (open: boolean, details: OpenChangeDetails) => void;
    /** Called after the open or close animations finish. */
    onOpenChangeComplete?: (open: boolean) => void;
    /** Close the calendar once a date, or both ends of a range, are picked. Defaults to true. */
    closeOnSelect?: boolean;
    /**
     * `'trap-focus'` (default) keeps focus and screen readers in the open calendar; pressing outside still
     * closes it. `true` also blocks the page behind. `false` lets Tab leave, which closes it.
     */
    modal?: boolean | 'trap-focus';
    /** Ref with `close()`, to close the calendar from code. */
    actionsRef?: React.Ref<PopupActions>;
    /** Overrides the generated root class. */
    customRootClass?: string;
} & Omit<ComponentPropsWithoutRef<typeof Primitive.div>, 'defaultValue' | 'onChange' | 'asChild'>;

type Statuses = Partial<Record<DatePickerPart, DateFieldStatus>>;

const DatePickerRoot = forwardRef<DatePickerRootElement, DatePickerRootProps>((allProps, ref) => {
    const {
        children,
        className,
        customRootClass = '',
        mode = 'single',
        value: valueProp,
        defaultValue,
        onValueChange,
        startName,
        endName,
        min,
        max,
        isDateUnavailable,
        allowUnavailableInRange = false,
        locale: localeProp,
        today,
        placeholders,
        name: nameProp,
        form,
        required: requiredProp,
        disabled: disabledProp,
        readOnly = false,
        invalid: invalidProp,
        open: openProp,
        defaultOpen = false,
        onOpenChange,
        onOpenChangeComplete,
        closeOnSelect = true,
        modal = 'trap-focus',
        actionsRef,
        onFocus,
        onBlur,
        onKeyDown,
        'aria-describedby': ariaDescribedBy,
        'aria-labelledby': ariaLabelledBy,
        ...props
    } = allProps as DatePickerRangeProps & Omit<DatePickerRootProps, keyof DatePickerRangeProps>;
    const isRange = mode === 'range';
    const rootClass = useComponentClass(customRootClass, COMPONENT_NAME);
    const dir = useDirection(props.dir);
    const locale = useLocale(localeProp);
    const { name, disabled, required } = useFieldDefaults({ name: nameProp, disabled: disabledProp, required: requiredProp });
    const { range, rangeRef, setRange, reset } = useDateValue({ mode, value: valueProp, defaultValue, onValueChange });
    const { start, end } = range;
    const [epoch, setEpoch] = React.useState(0);

    const rootRef = React.useRef<HTMLElement | null>(null);
    const triggerRef = React.useRef<HTMLElement | null>(null);
    const tabStopRef = React.useRef<HTMLElement | null>(null);
    const returnFocusRef = React.useRef<HTMLElement | null>(null);

    // --- Open state ---
    const [openState, setOpen] = useControllableState(openProp, defaultOpen, noop);
    const open = openState && !disabled && !readOnly;
    const requestOpen = (next: boolean, details: OpenChangeDetails) => {
        callOpenChange(onOpenChange, next, details);
        if (details.isCanceled) return;
        if (next) {
            const active = document.activeElement;
            returnFocusRef.current = active instanceof HTMLElement && active !== rootRef.current && rootRef.current?.contains(active) ? active : null;
        }
        setOpen(next);
    };
    usePopupActions(actionsRef, () => requestOpen(false, createOpenChangeDetails('imperative-action')));

    // --- Parts ---
    const inputsRef = React.useRef<Partial<Record<DatePickerPart, DatePickerInputHandle>>>({});
    const [statuses, setStatuses] = React.useState<Statuses>({});
    const registerInput = React.useCallback((part: DatePickerPart, handle: DatePickerInputHandle | null) => {
        if (handle) inputsRef.current[part] = handle;
        else {
            delete inputsRef.current[part];
            setStatuses(({ [part]: _removed, ...rest }) => rest);
        }
    }, []);
    const reportStatus = React.useCallback((part: DatePickerPart, status: DateFieldStatus) => {
        setStatuses((current) => (current[part] === status ? current : { ...current, [part]: status }));
    }, []);

    // --- Validation: the first problem found, start before end ---
    // Before an input has reported, and for an end without an input, the value says it all.
    const statusOf = (part: DatePickerPart): DateFieldStatus => statuses[part] ?? (range[part] ? 'complete' : 'empty');
    const unacceptable = (part: DatePickerPart, date: ISODate | null) => statusOf(part) === 'impossible' || Boolean(date && isDateUnavailable?.(date));
    const outOfBounds = (date: ISODate | null) => Boolean(date && ((min && date < min) || (max && date > max)));
    const crossesUnavailable = () => {
        if (!isRange || !start || !end || allowUnavailableInRange || !isDateUnavailable) return false;
        for (let date = addDays(start, 1); date < end; date = addDays(date, 1)) {
            if (isDateUnavailable(date)) return true;
        }
        return false;
    };
    const partCheck = (part: DatePickerPart, date: ISODate | null): DateCheck => ({ date, min, max, incomplete: statusOf(part) === 'incomplete', unacceptable: unacceptable(part, date) });
    const startCheck = partCheck('start', start);
    const startFails = startCheck.incomplete || startCheck.unacceptable || outOfBounds(start);
    let check = startCheck;
    if (isRange && !startFails) {
        check = partCheck('end', end);
        // One end alone isn't a range.
        if (Boolean(start) !== Boolean(end)) check.incomplete = true;
        // The end can't come before the start; the browser words it as "must be … or later".
        if (start && end && (!min || start > min)) check.min = start;
        if (crossesUnavailable()) check.unacceptable = true;
    }
    const problemPart: DatePickerPart = isRange && !startFails ? 'end' : 'start';

    const hasTyping = Object.values(statuses).some((status) => status !== 'empty');
    const hasContent = Boolean(start || end) || hasTyping;

    const focusControl = () => {
        const inputs = inputsRef.current;
        const target = inputs[rangeRef.current.start === null ? 'start' : problemPart] ?? inputs.start ?? inputs.end;
        if (target) target.focus();
        else triggerRef.current?.focus();
    };

    const interval = isRange ? (start || end ? `${start ?? ''}/${end ?? ''}` : '') : start ?? '';
    const control = useDateFormControl({
        value: isRange ? range : start,
        valueKey: `${statusOf('start')}|${statusOf('end')}|${interval}`,
        filled: hasContent,
        check,
        entries: [
            { name, value: interval },
            ...(isRange ? [{ name: startName, value: start ?? '' }, { name: endName, value: end ?? '' }] : [])
        ],
        form,
        invalid: invalidProp,
        disabled,
        readOnly,
        required,
        focus: focusControl,
        reset: () => {
            setEpoch((current) => current + 1);
            reset(createDateChangeDetails('form-reset'));
        }
    });
    const { invalid } = control;
    const onLeaveRef = React.useRef(control.onLeave);
    onLeaveRef.current = control.onLeave;
    const describedBy = [ariaDescribedBy, control.describedBy].filter(Boolean).join(' ') || undefined;

    const context: DatePickerContextValue = {
        rootClass,
        mode,
        range,
        setRange,
        rangeRef,
        locale,
        localeProp,
        dir,
        min,
        max,
        isDateUnavailable,
        allowUnavailableInRange,
        today,
        placeholders,
        disabled,
        readOnly,
        required,
        invalid,
        describedBy,
        labelId: ariaLabelledBy ?? control.labelId,
        open,
        epoch,
        hasContent,
        clear: (event) => {
            if (setRange({ start: null, end: null }, createDateChangeDetails('clear-press', event))) setEpoch((current) => current + 1);
        },
        registerInput,
        reportStatus,
        focusControl,
        triggerRef,
        returnFocusRef,
        handlePick: (_range, event) => {
            if (closeOnSelect) requestOpen(false, createOpenChangeDetails('item-press', event));
        },
        tabStopRef
    };

    const setRootRef = React.useCallback((node: HTMLElement | null) => {
        rootRef.current = node;
        if (typeof ref === 'function') ref(node);
        else if (ref) ref.current = node;
    }, [ref]);

    return (
        <DatePickerContext.Provider value={context}>
            <PopoverPrimitive.Root
                open={open}
                onOpenChange={(next, details) => requestOpen(next, details)}
                onOpenChangeComplete={(next) => {
                    onOpenChangeComplete?.(next);
                    // Pressing outside closes the calendar and may leave the control in the same move. Focus
                    // goes back to the trigger after this, so look once that's done.
                    if (!next) setTimeout(() => {
                        if (rootRef.current && !rootRef.current.contains(document.activeElement)) onLeaveRef.current();
                    });
                }}
                modal={modal}
            >
                <PopoverPrimitive.Anchor asChild>
                    <Primitive.div
                        ref={setRootRef}
                        role="group"
                        className={clsx(rootClass && `${rootClass}-root`, className) || undefined}
                        {...control.stateAttributes}
                        {...props}
                        dir={props.dir ?? (dir === 'rtl' ? 'rtl' : undefined)}
                        aria-labelledby={ariaLabelledBy ?? (props['aria-label'] ? undefined : control.labelId)}
                        aria-describedby={describedBy}
                        aria-disabled={disabled || undefined}
                        data-slot="date-picker-root"
                        {...stateData(open ? 'open' : 'closed')}
                        data-mode={mode}
                        data-disabled={disabled ? '' : undefined}
                        data-readonly={readOnly ? '' : undefined}
                        data-required={required ? '' : undefined}
                        data-invalid={invalid ? '' : undefined}
                        data-filled={hasContent ? '' : undefined}
                        // Events from the calendar bubble here through the React tree, even from a portal.
                        onFocus={composeEventHandlers(onFocus, control.onEnter)}
                        onBlur={composeEventHandlers(onBlur, (event: React.FocusEvent<HTMLDivElement>) => {
                            if (!open && !event.currentTarget.contains(event.relatedTarget as Node | null)) control.onLeave();
                        })}
                        onKeyDown={composeEventHandlers(onKeyDown, (event: React.KeyboardEvent<HTMLDivElement>) => {
                            // Alt + Down opens it from the field, as in a native date input.
                            if (open || disabled || readOnly || !event.altKey || event.key !== 'ArrowDown') return;
                            event.preventDefault();
                            requestOpen(true, createOpenChangeDetails('trigger-press', event.nativeEvent));
                        })}
                    >
                        {children}
                        {control.inputs}
                    </Primitive.div>
                </PopoverPrimitive.Anchor>
            </PopoverPrimitive.Root>
        </DatePickerContext.Provider>
    );
});

DatePickerRoot.displayName = COMPONENT_NAME;

export default DatePickerRoot;

