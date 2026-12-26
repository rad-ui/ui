import React from 'react';
import { useControllableState } from '~/core/hooks/useControllableState';
import { DateChangeDetails } from '~/core/utils/dates/dateChangeDetails';
import { DateRange, ISODate, isISODate } from '~/core/utils/dates/isoDate';

const noop = () => {};

const readDate = (value: unknown): ISODate | null => {
    if (value === null || value === undefined || value === '') return null;
    if (isISODate(value)) return value;
    if (process.env.NODE_ENV !== 'production') {
        console.warn(`Expected a date as a "YYYY-MM-DD" string but got ${JSON.stringify(value)}. It's treated as empty. Use dateToISO() to convert a Date.`);
    }
    return null;
};

/** Everything inside works on a range; a single date is a range whose ends are the same. */
export type DateValueOptions = {
    mode: 'single' | 'range';
    value: ISODate | DateRange | null | undefined;
    defaultValue: ISODate | DateRange | null | undefined;
    onValueChange: ((value: any, details: DateChangeDetails) => void) | undefined;
};

const EMPTY: DateRange = { start: null, end: null };

const toRange = (value: ISODate | DateRange | null | undefined): DateRange => {
    if (!value) return EMPTY;
    if (typeof value === 'object') return { start: readDate(value.start), end: readDate(value.end) };
    const date = readDate(value);
    return { start: date, end: date };
};

/**
 * Controlled or uncontrolled date state. The setter reports the change first, so the callback can
 * cancel it, and returns whether it went through. Setting the current value reports nothing.
 */
export const useDateValue = ({ mode, value: valueProp, defaultValue, onValueChange }: DateValueOptions) => {
    const [state, setState] = useControllableState<ISODate | DateRange | null>(valueProp, defaultValue ?? null, noop);
    const start = toRange(state).start;
    const end = toRange(state).end;
    const range = React.useMemo<DateRange>(() => ({ start, end }), [start, end]);
    // The latest value, for handlers that run before the next render.
    const rangeRef = React.useRef(range);
    rangeRef.current = range;
    const onValueChangeRef = React.useRef(onValueChange);
    onValueChangeRef.current = onValueChange;
    const isControlled = valueProp !== undefined;

    const setRange = React.useCallback((next: DateRange, details: DateChangeDetails) => {
        const current = rangeRef.current;
        if (next.start === current.start && next.end === current.end) return true;
        const value = mode === 'range' ? next : next.start;
        onValueChangeRef.current?.(value, details);
        if (details.isCanceled) return false;
        if (!isControlled) {
            rangeRef.current = next;
            setState(value);
        }
        return true;
    }, [mode, isControlled, setState]);

    const defaultRef = React.useRef(defaultValue);
    const reset = React.useCallback((details: DateChangeDetails) => setRange(toRange(defaultRef.current), details), [setRange]);

    return { range, rangeRef, setRange, reset };
};
