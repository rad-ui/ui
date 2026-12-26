'use client';

import React, { forwardRef, ElementRef, ComponentPropsWithoutRef } from 'react';
import clsx from 'clsx';
import Primitive from '~/core/primitives/Primitive';
import { addToMonth, weeksOf } from '~/core/utils/dates/isoDate';
import { CalendarDayState, CalendarMonthContext, useCalendarContext } from '../contexts/CalendarContext';
import CalendarDay from './CalendarDay';

export type CalendarWeeksElement = ElementRef<typeof Primitive.tbody>;
export type CalendarWeeksProps = Omit<ComponentPropsWithoutRef<typeof Primitive.tbody>, 'children' | 'asChild'> & {
    /** Renders one day: return a `Calendar.Day` with the same `day`. */
    children?: (day: CalendarDayState) => React.ReactNode;
};

/** The weeks of the month, one row each. */
const CalendarWeeks = forwardRef<CalendarWeeksElement, CalendarWeeksProps>(({ className, children, ...props }, ref) => {
    const { rootClass, month, weekStartsOn, fixedWeeks, getDayState } = useCalendarContext('Weeks');
    const shownMonth = addToMonth(month, React.useContext(CalendarMonthContext));
    return (
        <Primitive.tbody ref={ref} className={clsx(rootClass && `${rootClass}-weeks`, className) || undefined} {...props} data-slot="calendar-weeks">
            {/* Keyed by position, so changing the month reuses the buttons and the focused one stays in the page. */}
            {weeksOf(shownMonth, weekStartsOn, fixedWeeks).map((week, weekIndex) => (
                <tr key={weekIndex} className={rootClass ? `${rootClass}-week` : undefined} data-slot="calendar-week">
                    {week.map((date, dayIndex) => {
                        const day = getDayState(date, shownMonth);
                        return <React.Fragment key={dayIndex}>{children ? children(day) : <CalendarDay day={day} />}</React.Fragment>;
                    })}
                </tr>
            ))}
        </Primitive.tbody>
    );
});

CalendarWeeks.displayName = 'CalendarWeeks';

export default CalendarWeeks;
