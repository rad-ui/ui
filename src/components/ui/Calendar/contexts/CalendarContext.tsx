'use client';

import React from 'react';
import { DateRange, ISODate, ISOMonth } from '~/core/utils/dates/isoDate';

/** What a day looks like and can do, given to a `Calendar.Weeks` or `Calendar.Day` render function. */
export type CalendarDayState = {
    /** `YYYY-MM-DD`; empty for the few cells outside the years 1 to 9999. */
    date: ISODate;
    /** The day of the month in the locale's digits. */
    text: string;
    /** Picked, or inside the picked range. */
    selected: boolean;
    rangeStart: boolean;
    rangeEnd: boolean;
    /** Strictly between the two ends. */
    rangeMiddle: boolean;
    today: boolean;
    /** Can't be reached or picked: outside `min` and `max`, or the calendar is disabled. */
    disabled: boolean;
    /** Can be reached but not picked: `isDateUnavailable` returned true. */
    unavailable: boolean;
    /** Belongs to the previous or next month. */
    outside: boolean;
};

export type CalendarContextValue = {
    rootClass: string;
    locale: string;
    dir: 'ltr' | 'rtl';
    weekStartsOn: number;
    fixedWeeks: boolean;
    showOutsideDays: boolean;
    disabled: boolean;
    readOnly: boolean;
    today: ISODate | null;
    min?: ISODate;
    max?: ISODate;
    /** First month shown. */
    month: ISOMonth;
    setMonth: (month: ISOMonth) => void;
    canGoBack: boolean;
    canGoForward: boolean;
    /** The one day in the tab order. */
    tabStop: ISODate | null;
    getDayState: (date: ISODate, month: ISOMonth) => CalendarDayState;
    registerDay: (date: ISODate, node: HTMLElement | null) => void;
    pressDay: (date: ISODate, event: Event) => void;
    markFocused: (date: ISODate) => void;
    hoverDay: (date: ISODate | null) => void;
    handleDayKey: (date: ISODate, event: React.KeyboardEvent) => void;
};

const CalendarContext = React.createContext<CalendarContextValue | null>(null);

export const useCalendarContext = (part: string) => {
    const context = React.useContext(CalendarContext);
    if (!context) throw new Error(`Calendar.${part} must be rendered inside Calendar.Root.`);
    return context;
};

/** The month a `Calendar.Month` shows. Without one, parts belong to the first month. */
export const CalendarMonthContext = React.createContext(0);

/** How a DatePicker hears about picks (also of the date already picked) and finds the day to focus. */
export type CalendarPickerContextValue = {
    handlePick: (range: DateRange, event: Event) => void;
    tabStopRef: React.MutableRefObject<HTMLElement | null>;
};
export const CalendarPickerContext = React.createContext<CalendarPickerContextValue | null>(null);

export default CalendarContext;
