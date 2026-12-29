'use client';

import React, { forwardRef, ElementRef, ComponentPropsWithoutRef } from 'react';
import clsx from 'clsx';
import Primitive from '~/core/primitives/Primitive';
import { formatDate, formatDateRange } from '~/core/utils/dates/dateLocale';
import { useDatePickerContext } from '../contexts/DatePickerContext';

export type DatePickerValueElement = ElementRef<typeof Primitive.span>;
export type DatePickerValueProps = Omit<ComponentPropsWithoutRef<typeof Primitive.span>, 'children' | 'asChild'> & {
    /** Shown while there's no date. */
    placeholder?: React.ReactNode;
    /** How the date is written. Defaults to `{ dateStyle: 'medium' }`, such as "9 Jul 2026". */
    format?: Intl.DateTimeFormatOptions;
};

const DEFAULT_FORMAT: Intl.DateTimeFormatOptions = { dateStyle: 'medium' };

/** The picked date as text, for a picker that's only a button. */
const DatePickerValue = forwardRef<DatePickerValueElement, DatePickerValueProps>(({ className, placeholder, format = DEFAULT_FORMAT, ...props }, ref) => {
    const { rootClass, mode, range: { start, end }, locale } = useDatePickerContext('Value');
    let text: string | null = start && formatDate(start, locale, format);
    if (mode === 'range' && start && end) {
        text = end >= start ? formatDateRange(start, end, locale, format) : `${text} – ${formatDate(end, locale, format)}`;
    } else if (mode === 'range' && (start || end)) {
        text = start ? `${text} –` : `– ${formatDate(end as string, locale, format)}`;
    }
    return (
        <Primitive.span
            ref={ref}
            suppressHydrationWarning
            className={clsx(rootClass && `${rootClass}-value`, className) || undefined}
            {...props}
            data-placeholder={text ? undefined : ''}
            data-slot="date-picker-value"
        >
            {text ?? placeholder}
        </Primitive.span>
    );
});

DatePickerValue.displayName = 'DatePickerValue';

export default DatePickerValue;
