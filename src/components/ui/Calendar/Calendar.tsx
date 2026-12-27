'use client';

import React, { forwardRef } from 'react';
import CalendarRoot, { CalendarRootElement, CalendarRootProps } from './fragments/CalendarRoot';
import CalendarHeader from './fragments/CalendarHeader';
import CalendarHeading from './fragments/CalendarHeading';
import { CalendarNext, CalendarPrevious } from './fragments/CalendarStepButton';
import { CalendarMonthSelect, CalendarYearSelect } from './fragments/CalendarSelects';
import CalendarMonth from './fragments/CalendarMonth';
import CalendarGrid from './fragments/CalendarGrid';
import CalendarWeekdays from './fragments/CalendarWeekdays';
import CalendarWeeks from './fragments/CalendarWeeks';
import CalendarDay from './fragments/CalendarDay';

type CalendarComponent = React.ForwardRefExoticComponent<CalendarRootProps & React.RefAttributes<CalendarRootElement>> & {
    Root: typeof CalendarRoot;
    Header: typeof CalendarHeader;
    Heading: typeof CalendarHeading;
    Previous: typeof CalendarPrevious;
    Next: typeof CalendarNext;
    MonthSelect: typeof CalendarMonthSelect;
    YearSelect: typeof CalendarYearSelect;
    Month: typeof CalendarMonth;
    Grid: typeof CalendarGrid;
    Weekdays: typeof CalendarWeekdays;
    Weeks: typeof CalendarWeeks;
    Day: typeof CalendarDay;
};

/** In preview: released, but its API may still change. */
const Calendar = forwardRef<CalendarRootElement, CalendarRootProps>((_props, _ref) => {
    console.warn('Direct usage of Calendar is not supported. Please use Calendar.Root, Calendar.Grid, etc. instead.');
    return null;
}) as CalendarComponent;

Calendar.displayName = 'Calendar';
Calendar.Root = CalendarRoot;
Calendar.Header = CalendarHeader;
Calendar.Heading = CalendarHeading;
Calendar.Previous = CalendarPrevious;
Calendar.Next = CalendarNext;
Calendar.MonthSelect = CalendarMonthSelect;
Calendar.YearSelect = CalendarYearSelect;
Calendar.Month = CalendarMonth;
Calendar.Grid = CalendarGrid;
Calendar.Weekdays = CalendarWeekdays;
Calendar.Weeks = CalendarWeeks;
Calendar.Day = CalendarDay;

export type { CalendarRootProps } from './fragments/CalendarRoot';
export type { CalendarHeaderProps } from './fragments/CalendarHeader';
export type { CalendarHeadingProps } from './fragments/CalendarHeading';
export type { CalendarStepButtonProps as CalendarPreviousProps, CalendarStepButtonProps as CalendarNextProps } from './fragments/CalendarStepButton';
export type { CalendarMonthSelectProps, CalendarYearSelectProps } from './fragments/CalendarSelects';
export type { CalendarMonthProps } from './fragments/CalendarMonth';
export type { CalendarGridProps } from './fragments/CalendarGrid';
export type { CalendarWeekdaysProps } from './fragments/CalendarWeekdays';
export type { CalendarWeeksProps } from './fragments/CalendarWeeks';
export type { CalendarDayProps } from './fragments/CalendarDay';
export type { CalendarDayState } from './contexts/CalendarContext';
export type { DateRange, ISODate, ISOMonth } from '~/core/utils/dates/isoDate';
export type { DateChangeDetails, DateChangeReason } from '~/core/utils/dates/dateChangeDetails';
// Dates are `YYYY-MM-DD` strings; these convert from and to a JavaScript Date.
export { dateToISO, isoToDate, isISODate, todayISO } from '~/core/utils/dates/isoDate';
// Named part exports let React Server Components use `import * as Calendar from '@radui/ui/Calendar'`;
// property access on the default export is undefined across the client boundary.
export {
    CalendarRoot as Root,
    CalendarHeader as Header,
    CalendarHeading as Heading,
    CalendarPrevious as Previous,
    CalendarNext as Next,
    CalendarMonthSelect as MonthSelect,
    CalendarYearSelect as YearSelect,
    CalendarMonth as Month,
    CalendarGrid as Grid,
    CalendarWeekdays as Weekdays,
    CalendarWeeks as Weeks,
    CalendarDay as Day
};

export default Calendar;
