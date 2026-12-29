'use client';

import React, { forwardRef, ElementRef, ComponentPropsWithoutRef } from 'react';
import clsx from 'clsx';
import Primitive from '~/core/primitives/Primitive';
import { useCalendarContext } from '../contexts/CalendarContext';

export type CalendarHeaderElement = ElementRef<typeof Primitive.div>;
export type CalendarHeaderProps = ComponentPropsWithoutRef<typeof Primitive.div>;

/** Row for the heading and the previous and next buttons. */
const CalendarHeader = forwardRef<CalendarHeaderElement, CalendarHeaderProps>(({ className, ...props }, ref) => {
    const { rootClass } = useCalendarContext('Header');
    return <Primitive.div ref={ref} className={clsx(rootClass && `${rootClass}-header`, className) || undefined} data-slot="calendar-header" {...props} />;
});

CalendarHeader.displayName = 'CalendarHeader';

export default CalendarHeader;
