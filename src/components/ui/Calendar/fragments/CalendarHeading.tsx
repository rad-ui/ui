'use client';

import React, { forwardRef, ElementRef, ComponentPropsWithoutRef } from 'react';
import clsx from 'clsx';
import Primitive from '~/core/primitives/Primitive';
import { addToMonth } from '~/core/utils/dates/isoDate';
import { formatMonth } from '~/core/utils/dates/dateLocale';
import { CalendarMonthContext, useCalendarContext } from '../contexts/CalendarContext';

export type CalendarHeadingElement = ElementRef<typeof Primitive.div>;
export type CalendarHeadingProps = ComponentPropsWithoutRef<typeof Primitive.div>;

/** The month and year on show, such as "July 2026". Screen readers hear it when the month changes. */
const CalendarHeading = forwardRef<CalendarHeadingElement, CalendarHeadingProps>(({ className, children, ...props }, ref) => {
    const { rootClass, month, locale } = useCalendarContext('Heading');
    const index = React.useContext(CalendarMonthContext);
    return (
        <Primitive.div
            ref={ref}
            className={clsx(rootClass && `${rootClass}-heading`, className) || undefined}
            // The months move together, so hearing the first is enough.
            aria-live={index === 0 ? 'polite' : undefined}
            // Month names can differ slightly between a server's and a browser's language data.
            suppressHydrationWarning
            data-slot="calendar-heading"
            {...props}
        >
            {children ?? formatMonth(addToMonth(month, index), locale)}
        </Primitive.div>
    );
});

CalendarHeading.displayName = 'CalendarHeading';

export default CalendarHeading;
