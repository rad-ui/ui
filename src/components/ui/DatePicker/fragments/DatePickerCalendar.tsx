'use client';

import React, { forwardRef } from 'react';
import CalendarRoot, { CalendarBaseProps, CalendarRootElement, CalendarRootProps } from '~/components/ui/Calendar/fragments/CalendarRoot';
import { CalendarPickerContext } from '~/components/ui/Calendar/contexts/CalendarContext';
import { useDatePickerContext } from '../contexts/DatePickerContext';

export type DatePickerCalendarElement = CalendarRootElement;
/** `Calendar.Root`'s props, without those the picker sets itself. */
export type DatePickerCalendarProps =
    Omit<CalendarBaseProps, 'min' | 'max' | 'isDateUnavailable' | 'allowUnavailableInRange' | 'locale' | 'today' | 'disabled' | 'readOnly' | 'autoFocus'> &
    Omit<React.ComponentPropsWithoutRef<'div'>, 'defaultValue' | 'onChange' | 'autoFocus'>;

/** A `Calendar.Root` that shows and picks the picker's date. Put `Calendar` parts inside. */
const DatePickerCalendar = forwardRef<DatePickerCalendarElement, DatePickerCalendarProps>((props, ref) => {
    const { mode, range, setRange, min, max, isDateUnavailable, allowUnavailableInRange, localeProp, today, disabled, readOnly, dir, onPick, tabStopRef } = useDatePickerContext('Calendar');
    const onPickRef = React.useRef(onPick);
    onPickRef.current = onPick;
    const picker = React.useMemo(() => ({
        onPick: ((picked, event) => onPickRef.current(picked, event)) as typeof onPick,
        tabStopRef
    }), [tabStopRef]);

    const shared = { min, max, isDateUnavailable, allowUnavailableInRange, locale: localeProp, today, disabled, readOnly, dir, ...props };
    const calendarProps: CalendarRootProps = mode === 'range'
        // A range typed the wrong way round has nothing sensible to show.
        ? { ...shared, mode, value: range.start && range.end && range.start > range.end ? null : range, onValueChange: setRange }
        : { ...shared, mode, value: range.start, onValueChange: (date, details) => { setRange({ start: date, end: date }, details); } };

    return (
        <CalendarPickerContext.Provider value={picker}>
            <CalendarRoot ref={ref} {...calendarProps} />
        </CalendarPickerContext.Provider>
    );
});

DatePickerCalendar.displayName = 'DatePickerCalendar';

export default DatePickerCalendar;
