'use client';

import React, { forwardRef, ElementRef, ComponentPropsWithoutRef } from 'react';
import clsx from 'clsx';
import Primitive from '~/core/primitives/Primitive';
import { addToMonth } from '~/core/utils/dates/isoDate';
import { formatMonth } from '~/core/utils/dates/dateLocale';
import { CalendarMonthContext, useCalendarContext } from '../contexts/CalendarContext';
import CalendarWeekdays from './CalendarWeekdays';
import CalendarWeeks from './CalendarWeeks';

export type CalendarGridElement = ElementRef<typeof Primitive.table>;
export type CalendarGridProps = ComponentPropsWithoutRef<typeof Primitive.table>;

/** The month as a table. Renders the weekday names and the weeks unless given its own children. */
const CalendarGrid = forwardRef<CalendarGridElement, CalendarGridProps>(({ className, children, ...props }, ref) => {
    const { rootClass, month, locale, readOnly, disabled, dir } = useCalendarContext('Grid');
    const index = React.useContext(CalendarMonthContext);
    return (
        <Primitive.table
            ref={ref}
            role="grid"
            aria-label={props['aria-labelledby'] ? undefined : formatMonth(addToMonth(month, index), locale)}
            aria-readonly={readOnly || undefined}
            aria-disabled={disabled || undefined}
            suppressHydrationWarning
            className={clsx(rootClass && `${rootClass}-grid`, className) || undefined}
            // The columns run the way the arrow keys do, also when only a DirectionProvider sets the direction.
            dir={dir}
            {...props}
            data-slot="calendar-grid"
        >
            {children ?? (
                <>
                    <CalendarWeekdays />
                    <CalendarWeeks />
                </>
            )}
        </Primitive.table>
    );
});

CalendarGrid.displayName = 'CalendarGrid';

export default CalendarGrid;
