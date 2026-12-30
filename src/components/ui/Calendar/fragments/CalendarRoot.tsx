'use client';

import React, { forwardRef, ElementRef, ComponentPropsWithoutRef } from 'react';
import clsx from 'clsx';
import Primitive from '~/core/primitives/Primitive';
import { useComponentClass } from '~/components/ui/Theme/useComponentClass';
import { useDirection } from '~/core/hooks/useDirection';
import { useDateValue } from '~/core/hooks/useDateValue';
import { useLocale, useToday, useWeekStart } from '~/core/hooks/useBrowserValue';
import useLayoutEffect from '~/core/hooks/useLayoutEffect';
import composeEventHandlers from '~/core/hooks/composeEventHandlers';
import { createChangeDetails } from '~/core/utils/changeDetails';
import { DateChangeDetails } from '~/core/utils/dates/dateChangeDetails';
import { formatDate, formatDateRange, formatDigits } from '~/core/utils/dates/dateLocale';
import {
    addDays,
    addMonths,
    addToMonth,
    clampDate,
    DateRange,
    ISODate,
    ISOMonth,
    isISOMonth,
    lastDayOf,
    monthOf,
    reachDate,
    splitDate,
    startOfWeek
} from '~/core/utils/dates/isoDate';
import { visuallyHiddenStyle } from '~/core/utils/dates/visuallyHiddenStyle';
import CalendarContext, { CalendarContextValue, CalendarPickerContext } from '../contexts/CalendarContext';

const COMPONENT_NAME = 'Calendar';

// Laid out but not shown while the server and a hydrating browser can't know today's month.
const PLACEHOLDER_MONTH: ISOMonth = '2024-01';

export type CalendarSingleProps = {
    /** `single` picks one date, `range` a start and an end. */
    mode?: 'single';
    /** The date as `YYYY-MM-DD`, or null for none. */
    value?: ISODate | null;
    defaultValue?: ISODate | null;
    /** Called with the new date and details: `reason`, the `event`, and `cancel()` to keep the old one. */
    onValueChange?: (value: ISODate | null, details: DateChangeDetails) => void;
};

export type CalendarRangeProps = {
    mode: 'range';
    /** Both ends as `YYYY-MM-DD`; null for none. */
    value?: DateRange | null;
    defaultValue?: DateRange | null;
    /** Called once both ends are picked, earliest first, with details: `reason`, the `event`, and `cancel()`. */
    onValueChange?: (value: DateRange, details: DateChangeDetails) => void;
};

export type CalendarBaseProps = {
    /** First date that can be picked. */
    min?: ISODate;
    /** Last date that can be picked. */
    max?: ISODate;
    /** Dates in between that can't be picked, such as booked days. Called for every visible day, so keep it fast. */
    isDateUnavailable?: (date: ISODate) => boolean;
    /** Let a range run over unavailable dates, such as weekends. By default it stops before the first one, and after ten years. */
    allowUnavailableInRange?: boolean;
    /** First month shown, as `YYYY-MM`. */
    month?: ISOMonth;
    /** First month shown at the start. Defaults to the month of the value, or of today. */
    defaultMonth?: ISOMonth;
    onMonthChange?: (month: ISOMonth) => void;
    /** How many months are shown side by side. Render a `Calendar.Month` for each. */
    numberOfMonths?: number;
    /** BCP 47 language tag for names, digits and the first day of the week. Defaults to the browser's; set it when rendering on a server. */
    locale?: string;
    /** 0 (Sunday) to 6 (Saturday). Defaults to the locale's. */
    weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
    /** Always show six weeks, so the height doesn't change between months. */
    fixedWeeks?: boolean;
    /** Show the neighbouring months' days in the first and last week, as plain text. */
    showOutsideDays?: boolean;
    /** Today's date. Defaults to the browser's; set it when "today" follows another time zone, or to show it in server HTML. */
    today?: ISODate;
    disabled?: boolean;
    /** Dates can be browsed but not changed. */
    readOnly?: boolean;
    /** Focus the selected day (or today) when the calendar appears. */
    autoFocus?: boolean;
    /** Overrides the generated root class. */
    customRootClass?: string;
};

export type CalendarRootElement = ElementRef<typeof Primitive.div>;
export type CalendarRootProps = (CalendarSingleProps | CalendarRangeProps) & CalendarBaseProps &
    Omit<ComponentPropsWithoutRef<typeof Primitive.div>, 'defaultValue' | 'onChange' | 'autoFocus'>;

const CalendarRoot = forwardRef<CalendarRootElement, CalendarRootProps>(({
    children,
    className,
    customRootClass = '',
    mode = 'single',
    value,
    defaultValue,
    onValueChange,
    min,
    max,
    isDateUnavailable,
    allowUnavailableInRange = false,
    month: monthProp,
    defaultMonth,
    onMonthChange,
    numberOfMonths = 1,
    locale: localeProp,
    weekStartsOn: weekStartsOnProp,
    fixedWeeks = false,
    showOutsideDays = false,
    today: todayProp,
    disabled = false,
    readOnly = false,
    autoFocus = false,
    style,
    onKeyDown,
    onBlur,
    onPointerLeave,
    ...props
}, ref) => {
    const rootClass = useComponentClass(customRootClass, COMPONENT_NAME);
    const dir = useDirection(props.dir) ?? 'ltr';
    const locale = useLocale(localeProp);
    const weekStartsOn = useWeekStart(locale, weekStartsOnProp);
    const today = useToday(todayProp);
    const picker = React.useContext(CalendarPickerContext);
    const monthCount = Math.max(1, numberOfMonths);
    const isRange = mode === 'range';
    const { range, setRange } = useDateValue({ mode, value, defaultValue, onValueChange });

    // The first end of a range being picked. Until the second one is picked, the value stays as it was.
    const [anchor, setAnchor] = React.useState<ISODate | null>(null);
    const [hovered, setHovered] = React.useState<ISODate | null>(null);
    const [focused, setFocused] = React.useState<ISODate | null>(null);
    const [announcement, setAnnouncement] = React.useState('');

    // --- Visible months ---
    const [monthState, setMonthState] = React.useState<ISOMonth | null>(defaultMonth ?? null);
    const lastStartRef = React.useRef(range.start);
    const initialDate = range.start ?? (today && clampDate(today, min, max));
    const visibleMonth = monthProp ?? monthState ?? (initialDate && monthOf(initialDate));
    const isPending = !visibleMonth;
    const month = isISOMonth(visibleMonth) ? visibleMonth : PLACEHOLDER_MONTH;
    // Settled as soon as it's known: picking a day in the second of two months must not scroll it into the first.
    if (monthState === null && visibleMonth && isISOMonth(visibleMonth)) setMonthState(visibleMonth);
    const lastMonth = addToMonth(month, monthCount - 1);
    const isVisible = (date: ISODate) => monthOf(date) >= month && monthOf(date) <= lastMonth;

    const setMonth = (next: ISOMonth) => {
        if (next === month) return;
        if (monthProp === undefined) setMonthState(next);
        onMonthChange?.(next);
    };
    /** Scrolls just far enough to show a date. */
    const reveal = (date: ISODate) => {
        const target = monthOf(date);
        if (target < month) setMonth(target);
        else if (target > lastMonth) setMonth(addToMonth(target, 1 - monthCount));
    };

    // A date set from outside, such as typed in a DatePicker's field, comes into view.
    React.useEffect(() => {
        if (lastStartRef.current === range.start) return;
        lastStartRef.current = range.start;
        if (range.start && !isVisible(range.start)) setMonth(monthOf(range.start));
        // Only a new value moves the calendar; browsing away from the current one doesn't.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [range.start]);

    // --- Days ---
    const isUnavailable = (date: ISODate) => Boolean(date) && Boolean(isDateUnavailable?.(date));
    const isOutOfBounds = (date: ISODate) => !date || Boolean(min && date < min) || Boolean(max && date > max);

    /** While picking a range, the furthest a range can go from its first end towards a date. */
    const reach = (from: ISODate, to: ISODate): ISODate =>
        (allowUnavailableInRange || !isDateUnavailable ? to : reachDate(from, to, isDateUnavailable));

    const firstVisibleDay = `${month}-01`;
    const lastVisibleDay = lastDayOf(lastMonth);
    const reachable = anchor
        ? {
            from: anchor <= firstVisibleDay ? anchor : reach(anchor, firstVisibleDay),
            to: anchor >= lastVisibleDay ? anchor : reach(anchor, lastVisibleDay)
        }
        : null;
    const isUnreachable = (date: ISODate) => Boolean(reachable && (date < reachable.from || date > reachable.to));

    // While a range is being picked, the preview replaces the value.
    let shown = range;
    if (anchor) {
        const target = reach(anchor, clampDate(hovered ?? focused ?? anchor, min, max));
        shown = target < anchor ? { start: target, end: anchor } : { start: anchor, end: target };
    }

    const tabCandidates = [focused, range.start, range.end, today, firstVisibleDay];
    const tabStop = isPending || disabled
        ? null
        : tabCandidates
            .map((date) => date && clampDate(date, min, max))
            .find((date): date is ISODate => Boolean(date && isVisible(date) && !isOutOfBounds(date) && !isUnreachable(date))) ??
            (anchor && isVisible(anchor) ? anchor : null);

    const getDayState: CalendarContextValue['getDayState'] = (date, dayMonth) => {
        const { start, end } = shown;
        const inRange = isRange && Boolean(start && end && date > start && date < end);
        const isStart = Boolean(date) && date === start;
        const isEnd = Boolean(date) && date === end;
        return {
            date,
            text: date ? formatDigits(splitDate(date).day, locale) : '',
            selected: isStart || isEnd || inRange,
            rangeStart: isRange && isStart,
            rangeEnd: isRange && isEnd,
            rangeMiddle: inRange,
            today: Boolean(date) && date === today,
            disabled: disabled || isOutOfBounds(date) || isUnreachable(date),
            unavailable: isUnavailable(date),
            outside: !date || monthOf(date) !== dayMonth
        };
    };

    // --- Focus ---
    const daysRef = React.useRef(new Map<ISODate, HTMLElement>());
    const registerDay = React.useCallback((date: ISODate, node: HTMLElement | null) => {
        if (node) daysRef.current.set(date, node);
        else daysRef.current.delete(date);
    }, []);
    // A day to focus once it's on screen: moving to another month renders it first.
    const focusRequestRef = React.useRef<ISODate | null>(null);
    const autoFocusRef = React.useRef(autoFocus);
    useLayoutEffect(() => {
        const tabStopNode = tabStop ? daysRef.current.get(tabStop) ?? null : null;
        if (picker) picker.tabStopRef.current = tabStopNode;
        const request = focusRequestRef.current;
        const node = request ? daysRef.current.get(request) : null;
        if (node) {
            focusRequestRef.current = null;
            if (node.ownerDocument.activeElement !== node) node.focus();
        } else if (autoFocusRef.current && tabStopNode) {
            autoFocusRef.current = false;
            tabStopNode.focus();
        }
    });

    /** Focuses a day now if it's on screen, or else once it is. */
    const focusDay = (date: ISODate) => {
        const node = isVisible(date) ? daysRef.current.get(date) : null;
        focusRequestRef.current = node ? null : date;
        node?.focus();
    };

    const moveFocus = (target: ISODate) => {
        let next = clampDate(target, min, max);
        if (anchor) next = reach(anchor, next);
        focusDay(next);
        setHovered(null);
        setFocused(next);
        reveal(next);
    };

    // --- Picking ---
    const fullDate = (date: ISODate) => formatDate(date, locale, { dateStyle: 'full' });
    const pick = (date: ISODate, event: Event) => {
        // Safari doesn't focus a button that's clicked.
        focusDay(date);
        setFocused(date);
        if (readOnly || disabled || isOutOfBounds(date) || isUnavailable(date) || isUnreachable(date)) return;
        if (isRange && !anchor) {
            setAnchor(date);
            setHovered(null);
            setAnnouncement(`${fullDate(date)} –`);
            return;
        }
        const next = !anchor ? { start: date, end: date } : date < anchor ? { start: date, end: anchor } : { start: anchor, end: date };
        if (!setRange(next, createChangeDetails('item-press', event))) return;
        setAnchor(null);
        setHovered(null);
        if (isRange) setAnnouncement(formatDateRange(next.start, next.end, locale, { dateStyle: 'full' }));
        picker?.handlePick(next, event);
    };

    const handleDayKeyDown: CalendarContextValue['handleDayKey'] = (date, event) => {
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        const inline = dir === 'rtl' ? -1 : 1;
        const weekStart = startOfWeek(date, weekStartsOn);
        const targets: Record<string, () => ISODate> = {
            ArrowLeft: () => addDays(date, -inline),
            ArrowRight: () => addDays(date, inline),
            ArrowUp: () => addDays(date, -7),
            ArrowDown: () => addDays(date, 7),
            Home: () => weekStart,
            End: () => addDays(weekStart, 6),
            PageUp: () => addMonths(date, event.shiftKey ? -12 : -1),
            PageDown: () => addMonths(date, event.shiftKey ? 12 : 1)
        };
        const target = Object.prototype.hasOwnProperty.call(targets, event.key) ? targets[event.key] : null;
        if (!target) return;
        event.preventDefault();
        moveFocus(target());
    };

    const context: CalendarContextValue = {
        rootClass,
        locale,
        dir,
        weekStartsOn,
        fixedWeeks,
        showOutsideDays,
        disabled,
        readOnly,
        today,
        min,
        max,
        month,
        setMonth: (next) => {
            // Another part moves the calendar and keeps the focus.
            focusRequestRef.current = null;
            setMonth(next);
        },
        canGoBack: !disabled && !isPending && month > '0001-01' && !(min && monthOf(min) >= month),
        canGoForward: !disabled && !isPending && lastMonth < '9999-12' && !(max && monthOf(max) <= lastMonth),
        tabStop,
        getDayState,
        registerDay,
        pressDay: pick,
        markFocused: setFocused,
        hoverDay: setHovered,
        handleDayKey: handleDayKeyDown
    };

    return (
        <CalendarContext.Provider value={context}>
            <Primitive.div
                ref={ref}
                role="group"
                className={clsx(rootClass && `${rootClass}-root`, className) || undefined}
                {...props}
                dir={props.dir ?? (dir === 'rtl' ? 'rtl' : undefined)}
                style={isPending ? { ...style, visibility: 'hidden' } : style}
                aria-disabled={disabled || undefined}
                data-slot="calendar-root"
                data-mode={mode}
                data-disabled={disabled ? '' : undefined}
                data-readonly={readOnly ? '' : undefined}
                data-selecting={anchor ? '' : undefined}
                onKeyDown={composeEventHandlers(onKeyDown, (event: React.KeyboardEvent<HTMLDivElement>) => {
                    // Escape gives up the range being picked first; a popup around the calendar needs a second one.
                    if (event.key !== 'Escape' || !anchor) return;
                    event.preventDefault();
                    event.stopPropagation();
                    setAnchor(null);
                    setHovered(null);
                    setAnnouncement('');
                })}
                onBlur={composeEventHandlers(onBlur, (event: React.FocusEvent<HTMLDivElement>) => {
                    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) focusRequestRef.current = null;
                })}
                onPointerLeave={composeEventHandlers(onPointerLeave, () => setHovered(null))}
            >
                {children}
                {/* Reads out a range as it's picked: the days' own states don't say what the two ends are. */}
                {isRange && <span role="status" style={visuallyHiddenStyle} data-slot="calendar-status">{announcement}</span>}
            </Primitive.div>
        </CalendarContext.Provider>
    );
});

CalendarRoot.displayName = COMPONENT_NAME;

export default CalendarRoot;
