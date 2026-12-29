import React from 'react';
import { createChangeDetails } from '~/core/utils/changeDetails';
import { DateChangeDetails } from '~/core/utils/dates/dateChangeDetails';
import { DateUnit, dateLayout, expandYear, parseDateText, unitPlaceholders } from '~/core/utils/dates/dateLocale';
import { ISODate, clampDate, daysInMonth, isISODate, makeDate, splitDate, todayISO } from '~/core/utils/dates/isoDate';
import { DateFieldContextValue, DateFieldStatus, DateParts } from '../contexts/DateFieldContext';

const NO_PARTS: DateParts = { day: null, month: null, year: null };
const LENGTH: Record<DateUnit, number> = { day: 2, month: 2, year: 4 };

const partsOf = (value: ISODate | null): DateParts => (value ? splitDate(value) : NO_PARTS);

const statusOf = ({ day, month, year }: DateParts): DateFieldStatus => {
    if (day === null && month === null && year === null) return 'empty';
    if (day === null || month === null || year === null) return 'incomplete';
    return isISODate(makeDate(year, month, day)) ? 'complete' : 'impossible';
};

const dateOf = (parts: DateParts): ISODate | null =>
    statusOf(parts) === 'complete' ? makeDate(parts.year as number, parts.month as number, parts.day as number) : null;

export type DateSegmentsOptions = {
    value: ISODate | null;
    /** Reports a new date. Returns false when the change was cancelled. */
    setValue: (value: ISODate | null, details: DateChangeDetails) => boolean;
    locale: string;
    min?: ISODate;
    max?: ISODate;
    /** Where an arrow key starts in an empty field. Defaults to today. */
    today?: ISODate;
    placeholders?: Partial<Record<DateUnit, string>>;
    disabled: boolean;
    readOnly: boolean;
    /** Unfinished input is dropped when this changes: after a form reset, or a clear from outside. */
    epoch: number;
};

/** The editing behind a date field: three numbers that together may or may not be a date. */
export const useDateSegments = ({ value, setValue, locale, min, max, today, placeholders, disabled, readOnly, epoch }: DateSegmentsOptions) => {
    const { parts: layout, units, dir: layoutDir } = dateLayout(locale);
    // What's entered, kept while it stands for the current value. A value set from outside, or a change the
    // parent refused, no longer matches and the segments show the value again.
    const [entry, setEntry] = React.useState<{ parts: DateParts; value: ISODate | null; epoch: number } | null>(null);
    const [typingState, setTyping] = React.useState<{ typing: DateFieldContextValue['typing']; value: ISODate | null; epoch: number } | null>(null);
    const parts = entry && entry.value === value && entry.epoch === epoch ? entry.parts : partsOf(value);
    const partsRef = React.useRef(parts);
    partsRef.current = parts;
    // Digits being typed are dropped the same way, or they'd cover a value set from outside.
    const typing = typingState && typingState.value === value && typingState.epoch === epoch ? typingState.typing : null;
    const typingRef = React.useRef(typing);
    typingRef.current = typing;
    const locked = disabled || readOnly;

    const setTypingNow = (next: DateFieldContextValue['typing']) => {
        typingRef.current = next;
        setTyping(next && { typing: next, value: dateOf(partsRef.current), epoch });
    };

    const setParts = (next: DateParts, details: DateChangeDetails) => {
        const date = dateOf(next);
        if (!setValue(date, details)) return false;
        partsRef.current = next;
        setEntry({ parts: next, value: date, epoch });
        return true;
    };

    const segmentsRef = React.useRef(new Map<DateUnit, HTMLInputElement>());
    const registerSegment = React.useCallback((unit: DateUnit, node: HTMLInputElement | null) => {
        if (node) segmentsRef.current.set(unit, node);
        else segmentsRef.current.delete(unit);
    }, []);
    const focusNeighbour = (unit: DateUnit, offset: number) => {
        const target = units[units.indexOf(unit) + offset];
        const node = target && segmentsRef.current.get(target);
        node?.focus();
        return Boolean(node);
    };
    const focusFirstEmpty = () => {
        const target = units.find((unit) => partsRef.current[unit] === null && segmentsRef.current.has(unit)) ?? units[0];
        segmentsRef.current.get(target)?.focus();
    };

    const todayDate = () => clampDate(today ?? todayISO(), min, max);

    /** Days a month has: 29 for February while the year isn't known. */
    const maxOf = (unit: DateUnit) => {
        if (unit === 'year') return 9999;
        if (unit === 'month') return 12;
        const { month, year } = partsRef.current;
        return month === null ? 31 : daysInMonth(year ?? 2024, month);
    };

    /**
     * Takes over what was typed. A year isn't used while it's being typed: "2" on the way to "2026" would
     * otherwise report the year 2.
     */
    const settleTyping = (event?: Event) => {
        const current = typingRef.current;
        if (!current) return;
        setTypingNow(null);
        const { unit, digits } = current;
        if (unit !== 'year' || digits.length === LENGTH.year) return;
        const number = Number(digits);
        // Three digits are a year someone hasn't finished, and there's no telling which.
        const year = digits.length <= 2 ? expandYear(number, splitDate(today ?? todayISO()).year, min, max) : null;
        setParts({ ...partsRef.current, year }, createChangeDetails('input-blur', event));
    };

    const typeDigits: DateFieldContextValue['typeDigits'] = (unit, all, added, event) => {
        if (locked) return;
        const length = LENGTH[unit];
        const limit = unit === 'day' ? 31 : maxOf(unit);
        const current = typingRef.current;
        const continuing = current?.unit === unit && current.digits.length < length;
        let digits = continuing ? all.slice(0, length) : added.slice(0, length);
        // "13" isn't a month: start over with the 3.
        if (Number(digits) > limit) digits = digits.slice(-1);
        const number = Number(digits);
        const full = digits.length === length || (unit !== 'year' && number * 10 > limit);

        if (number === 0) {
            // A leading zero. A segment full of them is no date.
            if (full) {
                setTypingNow(null);
                setParts({ ...partsRef.current, [unit]: null }, createChangeDetails('input-change', event));
            } else setTypingNow({ unit, digits });
            return;
        }
        if (unit === 'year' && !full) {
            setTypingNow({ unit, digits });
            return;
        }
        if (!setParts({ ...partsRef.current, [unit]: number }, createChangeDetails('input-change', event))) {
            setTypingNow(null);
            return;
        }
        setTypingNow({ unit, digits });
        if (full) focusNeighbour(unit, 1);
    };

    const clearUnit: DateFieldContextValue['clearUnit'] = (unit, event) => {
        if (locked) return;
        setTypingNow(null);
        if (partsRef.current[unit] !== null) setParts({ ...partsRef.current, [unit]: null }, createChangeDetails('input-clear', event));
    };

    /** Sets one unit and keeps the day inside the month: 31 January, one month up, is the end of February. */
    const setUnit = (unit: DateUnit, next: number, event: Event) => {
        const updated = { ...partsRef.current, [unit]: next };
        if (updated.day !== null && updated.month !== null) updated.day = Math.min(updated.day, daysInMonth(updated.year ?? 2024, updated.month));
        setParts(updated, createChangeDetails('keyboard', event));
    };

    const stepUnit: DateFieldContextValue['stepUnit'] = (unit, amount, event) => {
        if (locked) return;
        settleTyping(event);
        const current = partsRef.current[unit];
        if (current === null) {
            setUnit(unit, splitDate(todayDate())[unit], event);
            return;
        }
        const limit = maxOf(unit);
        const next = current + amount;
        // Days and months go round; years stop.
        if (unit === 'year') setUnit(unit, Math.min(Math.max(next, 1), limit), event);
        else setUnit(unit, next > limit ? 1 : next < 1 ? limit : next, event);
    };

    const jumpUnit: DateFieldContextValue['jumpUnit'] = (unit, to, event) => {
        if (locked) return;
        setTypingNow(null);
        if (unit !== 'year') setUnit(unit, to === 'min' ? 1 : maxOf(unit), event);
        else {
            const bound = to === 'min' ? min : max;
            if (bound) setUnit(unit, splitDate(bound).year, event);
        }
    };

    const pasteText: DateFieldContextValue['pasteText'] = (text, event) => {
        if (locked) return false;
        const date = parseDateText(text, locale, splitDate(today ?? todayISO()).year, min, max);
        if (!date) return false;
        setTypingNow(null);
        return setParts(splitDate(date), createChangeDetails('input-paste', event));
    };

    const clear: DateFieldContextValue['clear'] = (event) => {
        if (locked) return;
        setTypingNow(null);
        setParts(NO_PARTS, createChangeDetails('clear-press', event));
    };

    return {
        locale,
        layout,
        layoutDir,
        units,
        placeholders: { ...unitPlaceholders(locale), ...placeholders },
        value,
        parts,
        typing,
        status: statusOf(parts),
        typeDigits,
        settleTyping,
        clearUnit,
        stepUnit,
        jumpUnit,
        pasteText,
        clear,
        maxOf,
        registerSegment,
        focusNeighbour,
        focusFirstEmpty
    };
};
