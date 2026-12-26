'use client';

import React, { forwardRef } from 'react';
import clsx from 'clsx';
import PopoverPrimitive from '~/core/primitives/Popover';
import { mergeRefs } from '~/core/utils/mergeRefs';
import { formatDate, formatDateRange } from '~/core/utils/dates/dateLocale';
import { useDatePickerContext } from '../contexts/DatePickerContext';

export type DatePickerTriggerElement = React.ElementRef<typeof PopoverPrimitive.Trigger>;
export type DatePickerTriggerProps = React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Trigger>;

/** Opens the calendar. An icon alone is named "Choose date", then "Change date" with the date; text names itself. */
const DatePickerTrigger = forwardRef<DatePickerTriggerElement, DatePickerTriggerProps>(({ className, disabled: disabledProp, children, ...props }, ref) => {
    const { rootClass, mode, range: { start, end }, locale, disabled, readOnly, triggerRef } = useDatePickerContext('Trigger');
    const mergedRef = React.useMemo(() => mergeRefs<any>(ref, triggerRef), [ref, triggerRef]);
    const isDisabled = disabledProp || disabled || readOnly;

    let label: string | undefined;
    // A name that leaves out the button's visible text would break voice control.
    if (!hasText(children) && !props['aria-label'] && !props['aria-labelledby']) {
        const noun = mode === 'range' ? 'dates' : 'date';
        const current = start && (mode === 'range' && end && end >= start
            ? formatDateRange(start, end, locale, { dateStyle: 'long' })
            : formatDate(start, locale, { dateStyle: 'long' }));
        label = current ? `Change ${noun}, ${current}` : `Choose ${noun}`;
    }

    return (
        <PopoverPrimitive.Trigger
            ref={mergedRef}
            aria-label={label}
            suppressHydrationWarning
            className={clsx(rootClass && `${rootClass}-trigger`, className) || undefined}
            data-slot="date-picker-trigger"
            {...props}
            disabled={isDisabled}
        >
            {children}
        </PopoverPrimitive.Trigger>
    );
});

/** Whether children include text or a `DatePicker.Value`; other elements are taken for icons. */
const hasText = (children: React.ReactNode): boolean => React.Children.toArray(children).some((child) => {
    if (typeof child === 'string') return child.trim() !== '';
    if (typeof child === 'number') return true;
    if (!React.isValidElement(child)) return false;
    if ((child.type as { displayName?: string }).displayName === 'DatePickerValue') return true;
    const props = child.props as { children?: React.ReactNode; 'aria-hidden'?: unknown };
    if (props['aria-hidden'] === true || props['aria-hidden'] === 'true' || child.type === 'svg') return false;
    return hasText(props.children);
});

DatePickerTrigger.displayName = 'DatePickerTrigger';

export default DatePickerTrigger;
