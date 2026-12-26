'use client';

import React, { forwardRef, ElementRef, ComponentPropsWithoutRef } from 'react';
import clsx from 'clsx';
import Primitive from '~/core/primitives/Primitive';
import { weekdayNames } from '~/core/utils/dates/dateLocale';
import { useCalendarContext } from '../contexts/CalendarContext';

export type CalendarWeekdaysElement = ElementRef<typeof Primitive.thead>;
export type CalendarWeekdaysProps = Omit<ComponentPropsWithoutRef<typeof Primitive.thead>, 'children'> & {
    /** How the names are written: "Thursday", "Thu" (default) or "T". Screen readers always get the full name. */
    format?: 'long' | 'short' | 'narrow';
};

/** The row of weekday names, starting on the first day of the week. */
const CalendarWeekdays = forwardRef<CalendarWeekdaysElement, CalendarWeekdaysProps>(({ className, format = 'short', ...props }, ref) => {
    const { rootClass, locale, weekStartsOn } = useCalendarContext('Weekdays');
    const names = weekdayNames(locale, format);
    const longNames = weekdayNames(locale, 'long');
    return (
        <Primitive.thead ref={ref} className={clsx(rootClass && `${rootClass}-weekdays`, className) || undefined} {...props} data-slot="calendar-weekdays">
            <tr>
                {Array.from({ length: 7 }, (_, index) => (weekStartsOn + index) % 7).map((day) => (
                    <th
                        key={day}
                        scope="col"
                        aria-label={longNames[day]}
                        suppressHydrationWarning
                        className={rootClass ? `${rootClass}-weekday` : undefined}
                        data-slot="calendar-weekday"
                    >
                        {names[day]}
                    </th>
                ))}
            </tr>
        </Primitive.thead>
    );
});

CalendarWeekdays.displayName = 'CalendarWeekdays';

export default CalendarWeekdays;
