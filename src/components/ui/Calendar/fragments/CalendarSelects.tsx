'use client';

import React, { forwardRef, ComponentPropsWithoutRef } from 'react';
import clsx from 'clsx';
import composeEventHandlers from '~/core/hooks/composeEventHandlers';
import { formatDigits, monthNames, unitNames } from '~/core/utils/dates/dateLocale';
import { addToMonth, clampDate, monthOf, splitDate } from '~/core/utils/dates/isoDate';
import { CalendarContextValue, CalendarMonthContext, useCalendarContext } from '../contexts/CalendarContext';

type SelectProps = Omit<ComponentPropsWithoutRef<'select'>, 'value' | 'defaultValue' | 'multiple' | 'children'>;

const useShownMonth = (part: string) => {
    const context = useCalendarContext(part);
    const index = React.useContext(CalendarMonthContext);
    const { year, month } = splitDate(`${addToMonth(context.month, index)}-01`);
    const show = (nextYear: number, nextMonth: number) => {
        const { min, max, setMonth }: CalendarContextValue = context;
        const target = clampDate(`${String(nextYear).padStart(4, '0')}-${String(nextMonth).padStart(2, '0')}-01`, min && `${monthOf(min)}-01`, max && `${monthOf(max)}-01`);
        setMonth(addToMonth(monthOf(target), -index));
    };
    return { context, year, month, show };
};

export type CalendarMonthSelectElement = HTMLSelectElement;
export type CalendarMonthSelectProps = SelectProps & {
    /** How month names are written. Defaults to `long`. */
    format?: 'long' | 'short';
};

/** A native select that jumps to a month of the year on show. */
export const CalendarMonthSelect = forwardRef<CalendarMonthSelectElement, CalendarMonthSelectProps>(({ className, format = 'long', onChange, disabled, ...props }, ref) => {
    const { context: { rootClass, locale, min, max, disabled: calendarDisabled }, year, month, show } = useShownMonth('MonthSelect');
    const isDisabled = disabled || calendarDisabled;
    return (
        <select
            ref={ref}
            aria-label={unitNames(locale).month}
            suppressHydrationWarning
            className={clsx(rootClass && `${rootClass}-month-select`, className) || undefined}
            {...props}
            disabled={isDisabled}
            data-disabled={isDisabled ? '' : undefined}
            data-slot="calendar-month-select"
            value={month}
            onChange={composeEventHandlers(onChange, (event: React.ChangeEvent<HTMLSelectElement>) => show(year, Number(event.target.value)))}
        >
            {monthNames(locale, format).map((name, index) => {
                const key = `${String(year).padStart(4, '0')}-${String(index + 1).padStart(2, '0')}`;
                const outOfBounds = Boolean((min && key < monthOf(min)) || (max && key > monthOf(max)));
                return <option key={key} value={index + 1} disabled={outOfBounds} suppressHydrationWarning>{name}</option>;
            })}
        </select>
    );
});
CalendarMonthSelect.displayName = 'CalendarMonthSelect';

export type CalendarYearSelectElement = HTMLSelectElement;
export type CalendarYearSelectProps = SelectProps & {
    /** First year offered. Defaults to the year of `min`, or 100 years ago. */
    fromYear?: number;
    /** Last year offered. Defaults to the year of `max`, or 10 years from now. */
    toYear?: number;
};

/** A native select that jumps to a year, keeping the month. */
export const CalendarYearSelect = forwardRef<CalendarYearSelectElement, CalendarYearSelectProps>(({ className, fromYear, toYear, onChange, disabled, ...props }, ref) => {
    const { context: { rootClass, locale, min, max, today, disabled: calendarDisabled }, year, month, show } = useShownMonth('YearSelect');
    const isDisabled = disabled || calendarDisabled;
    const thisYear = today ? splitDate(today).year : year;
    // The year on show is always offered, or the select would be blank.
    const first = Math.max(1, Math.min(year, fromYear ?? (min ? splitDate(min).year : thisYear - 100)));
    const last = Math.min(9999, Math.max(year, toYear ?? (max ? splitDate(max).year : thisYear + 10)));
    return (
        <select
            ref={ref}
            aria-label={unitNames(locale).year}
            suppressHydrationWarning
            className={clsx(rootClass && `${rootClass}-year-select`, className) || undefined}
            {...props}
            disabled={isDisabled}
            data-disabled={isDisabled ? '' : undefined}
            data-slot="calendar-year-select"
            value={year}
            onChange={composeEventHandlers(onChange, (event: React.ChangeEvent<HTMLSelectElement>) => show(Number(event.target.value), month))}
        >
            {Array.from({ length: last - first + 1 }, (_, index) => first + index).map((option) => (
                <option key={option} value={option}>{formatDigits(option, locale)}</option>
            ))}
        </select>
    );
});
CalendarYearSelect.displayName = 'CalendarYearSelect';
