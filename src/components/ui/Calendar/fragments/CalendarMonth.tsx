'use client';

import React, { forwardRef, ElementRef, ComponentPropsWithoutRef } from 'react';
import clsx from 'clsx';
import Primitive from '~/core/primitives/Primitive';
import { addToMonth } from '~/core/utils/dates/isoDate';
import { CalendarMonthContext, useCalendarContext } from '../contexts/CalendarContext';

export type CalendarMonthElement = ElementRef<typeof Primitive.div>;
export type CalendarMonthProps = ComponentPropsWithoutRef<typeof Primitive.div> & {
    /** Which of the shown months this is, from 0 to `numberOfMonths - 1`. */
    index?: number;
};

/** One of several months. The heading, selects and grid inside belong to it. */
const CalendarMonth = forwardRef<CalendarMonthElement, CalendarMonthProps>(({ className, index = 0, ...props }, ref) => {
    const { rootClass, month } = useCalendarContext('Month');
    return (
        <CalendarMonthContext.Provider value={index}>
            <Primitive.div
                ref={ref}
                className={clsx(rootClass && `${rootClass}-month`, className) || undefined}
                {...props}
                data-slot="calendar-month"
                data-month={addToMonth(month, index)}
            />
        </CalendarMonthContext.Provider>
    );
});

CalendarMonth.displayName = 'CalendarMonth';

export default CalendarMonth;
