'use client';

import React, { forwardRef, ElementRef, ComponentPropsWithoutRef } from 'react';
import clsx from 'clsx';
import Primitive from '~/core/primitives/Primitive';
import composeEventHandlers from '~/core/hooks/composeEventHandlers';
import { mergeRefs } from '~/core/utils/mergeRefs';
import { formatDate } from '~/core/utils/dates/dateLocale';
import { CalendarDayState, useCalendarContext } from '../contexts/CalendarContext';

export type CalendarDayElement = ElementRef<typeof Primitive.button>;
export type CalendarDayProps = Omit<ComponentPropsWithoutRef<typeof Primitive.button>, 'children' | 'disabled'> & {
    /** The day to show, from `Calendar.Weeks`. */
    day: CalendarDayState;
    /** What the button shows. Defaults to the day of the month. */
    children?: React.ReactNode;
};

/** A table cell with the button for one day. Days of other months render an empty cell, or plain text with `showOutsideDays`. */
const CalendarDay = forwardRef<CalendarDayElement, CalendarDayProps>(({ day, className, children, onClick, onFocus, onKeyDown, onPointerEnter, ...props }, ref) => {
    const { rootClass, locale, readOnly, showOutsideDays, tabStop, registerDay, onDayPress, onDayFocus, onDayHover, onDayKeyDown } = useCalendarContext('Day');
    const { date, text, selected, rangeStart, rangeEnd, rangeMiddle, today, disabled, unavailable, outside } = day;
    const register = React.useCallback((node: HTMLElement | null) => registerDay(date, node), [registerDay, date]);
    const mergedRef = React.useMemo(() => mergeRefs(ref, register), [ref, register]);

    const cellClass = rootClass ? `${rootClass}-cell` : undefined;
    if (outside) {
        return (
            <td role="gridcell" className={cellClass} data-outside="" data-slot="calendar-cell">
                {showOutsideDays && text ? <span className={rootClass ? `${rootClass}-outside-day` : undefined} aria-hidden="true">{text}</span> : null}
            </td>
        );
    }

    const state = {
        'data-selected': selected ? '' : undefined,
        'data-range-start': rangeStart ? '' : undefined,
        'data-range-end': rangeEnd ? '' : undefined,
        'data-range-middle': rangeMiddle ? '' : undefined,
        'data-today': today ? '' : undefined,
        'data-disabled': disabled ? '' : undefined,
        'data-unavailable': unavailable ? '' : undefined
    };

    return (
        <td role="gridcell" aria-selected={selected} aria-disabled={disabled || unavailable || undefined} className={cellClass} {...state} data-slot="calendar-cell">
            <Primitive.button
                ref={mergedRef}
                type="button"
                aria-label={formatDate(date, locale, { dateStyle: 'full' })}
                className={clsx(rootClass && `${rootClass}-day`, className) || undefined}
                {...props}
                {...state}
                suppressHydrationWarning
                tabIndex={date === tabStop ? 0 : -1}
                // Read out in the screen reader's own words, in any language.
                aria-current={today ? 'date' : undefined}
                aria-pressed={selected}
                disabled={disabled}
                // Unavailable days stay reachable, so it's clear they exist and can't be picked.
                aria-disabled={unavailable || (readOnly && !disabled) || undefined}
                data-date={date}
                data-slot="calendar-day"
                onClick={composeEventHandlers(onClick, (event: React.MouseEvent) => onDayPress(date, event.nativeEvent))}
                onFocus={composeEventHandlers(onFocus, () => onDayFocus(date))}
                onKeyDown={composeEventHandlers(onKeyDown, (event: React.KeyboardEvent) => onDayKeyDown(date, event))}
                onPointerEnter={composeEventHandlers(onPointerEnter, (event: React.PointerEvent) => {
                    // A touch has no hover: its press picks the day right away.
                    if (event.pointerType !== 'touch') onDayHover(date);
                })}
            >
                {children ?? text}
            </Primitive.button>
        </td>
    );
});

CalendarDay.displayName = 'CalendarDay';

export default CalendarDay;
