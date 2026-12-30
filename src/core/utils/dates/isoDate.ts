/**
 * Calendar dates as plain `YYYY-MM-DD` strings.
 *
 * A calendar date (a birthday, a check-in day) has no time and no time zone. A `Date` is an instant,
 * so the day it shows depends on where it's read: `new Date('2026-07-09')` is 8 July in New York.
 * These helpers never read the local time zone. Where they need a `Date` for arithmetic, it's at UTC
 * midnight, and UTC has no daylight saving, so a day is always 24 hours.
 *
 * Strings with four-digit years also sort in date order, so `<` and `>` compare them.
 */

/** A calendar date as `YYYY-MM-DD`, such as `'2026-07-09'`. Years run from 0001 to 9999. */
export type ISODate = string;
/** A calendar month as `YYYY-MM`, such as `'2026-07'`. */
export type ISOMonth = string;
/** A range of dates, both ends included. An end is null until it's picked. */
export type DateRange = { start: ISODate | null; end: ISODate | null };

export const MIN_DATE: ISODate = '0001-01-01';
export const MAX_DATE: ISODate = '9999-12-31';
const DAY_MS = 86_400_000;

const pad = (value: number, length: number) => String(value).padStart(length, '0');

/** UTC midnight of a date. `Date.UTC` reads years below 100 as 19xx, so the year is set on its own. */
export const utcDate = (year: number, month: number, day: number) => {
    const date = new Date(0);
    date.setUTCFullYear(year, month - 1, day);
    return date;
};

const fromUTC = (date: Date): ISODate => {
    const year = date.getUTCFullYear();
    if (year < 1) return MIN_DATE;
    if (year > 9999) return MAX_DATE;
    return makeDate(year, date.getUTCMonth() + 1, date.getUTCDate());
};

export const makeDate = (year: number, month: number, day: number): ISODate => `${pad(year, 4)}-${pad(month, 2)}-${pad(day, 2)}`;

export const isLeapYear = (year: number) => (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;

export const daysInMonth = (year: number, month: number) => {
    if (month === 2) return isLeapYear(year) ? 29 : 28;
    return [4, 6, 9, 11].includes(month) ? 30 : 31;
};

export const splitDate = (date: ISODate) => {
    const [year, month, day] = date.split('-').map(Number);
    return { year, month, day };
};

/** Whether a value is a real date written as `YYYY-MM-DD`: `'2026-02-30'` and date-times aren't. */
export const isISODate = (value: unknown): value is ISODate => {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const { year, month, day } = splitDate(value);
    return year >= 1 && month >= 1 && month <= 12 && day >= 1 && day <= daysInMonth(year, month);
};

export const isISOMonth = (value: unknown): value is ISOMonth => typeof value === 'string' && isISODate(`${value}-01`);

export const toUTC = (date: ISODate) => {
    const { year, month, day } = splitDate(date);
    return utcDate(year, month, day);
};

export const addDays = (date: ISODate, days: number): ISODate => fromUTC(new Date(toUTC(date).getTime() + days * DAY_MS));

/** Moves by whole months. A day the target month doesn't have becomes its last day: 31 January + 1 is 28 February. */
export const addMonths = (date: ISODate, months: number): ISODate => {
    const { year, month, day } = splitDate(date);
    const index = year * 12 + (month - 1) + months;
    const nextYear = Math.floor(index / 12);
    const nextMonth = index - nextYear * 12 + 1;
    if (nextYear < 1) return MIN_DATE;
    if (nextYear > 9999) return MAX_DATE;
    return makeDate(nextYear, nextMonth, Math.min(day, daysInMonth(nextYear, nextMonth)));
};

/** 0 (Sunday) to 6 (Saturday). */
export const weekdayOf = (date: ISODate) => toUTC(date).getUTCDay();

export const startOfWeek = (date: ISODate, weekStartsOn: number) => addDays(date, -((weekdayOf(date) - weekStartsOn + 7) % 7));

export const monthOf = (date: ISODate): ISOMonth => date.slice(0, 7);
export const addToMonth = (month: ISOMonth, months: number): ISOMonth => monthOf(addMonths(`${month}-01`, months));
export const lastDayOf = (month: ISOMonth): ISODate => {
    const { year, month: number } = splitDate(`${month}-01`);
    return makeDate(year, number, daysInMonth(year, number));
};

export const clampDate = (date: ISODate, min?: ISODate, max?: ISODate): ISODate => {
    if (min && date < min) return min;
    if (max && date > max) return max;
    return date;
};

// Keeps a typed range such as year 202 to 2026 from checking 700,000 days on every render.
const MAX_REACH_DAYS = 3660;

/** The furthest day from `from` towards `to` with no blocked day on the way, and at most ten years off. */
export const reachDate = (from: ISODate, to: ISODate, isBlocked: (date: ISODate) => boolean): ISODate => {
    const step = to < from ? -1 : 1;
    let last = from;
    for (let count = 0; last !== to && count < MAX_REACH_DAYS; count += 1) {
        const next = addDays(last, step);
        if (isBlocked(next)) break;
        last = next;
    }
    return last;
};

/** The weeks a month's grid shows, days of the neighbouring months included. */
export const weeksOf = (month: ISOMonth, weekStartsOn: number, fixedWeeks = false): ISODate[][] => {
    const first = toUTC(`${month}-01`);
    const lead = (first.getUTCDay() - weekStartsOn + 7) % 7;
    const { year, month: number } = splitDate(`${month}-01`);
    const count = fixedWeeks ? 6 : Math.ceil((lead + daysInMonth(year, number)) / 7);
    // Not addDays: it stops at year 1 and 9999, which would repeat a date in the grid.
    return Array.from({ length: count }, (_, week) => Array.from({ length: 7 }, (_unused, day) => {
        const date = new Date(first.getTime() + (week * 7 + day - lead) * DAY_MS);
        const dateYear = date.getUTCFullYear();
        return dateYear < 1 || dateYear > 9999 ? '' : fromUTC(date);
    }));
};

/**
 * The calendar date a `Date` falls on, in the local time zone or in `timeZone` (such as `'UTC'` or
 * `'Asia/Kolkata'`). Use `'UTC'` for dates that a server stored as UTC midnight.
 */
export const dateToISO = (date: Date, timeZone?: string): ISODate => {
    if (Number.isNaN(date.getTime())) throw new RangeError('dateToISO: the date is invalid.');
    if (!timeZone) return makeDate(date.getFullYear(), date.getMonth() + 1, date.getDate());
    const parts = new Intl.DateTimeFormat('en-US', {
        calendar: 'gregory',
        numberingSystem: 'latn',
        timeZone,
        year: 'numeric',
        month: 'numeric',
        day: 'numeric'
    }).formatToParts(date);
    const read = (type: string) => Number(parts.find((part) => part.type === type)?.value);
    return makeDate(read('year'), read('month'), read('day'));
};

/** A `Date` at the start of the day in the local time zone, for APIs that need one. Throws for a string that isn't a date. */
export const isoToDate = (value: ISODate): Date => {
    if (!isISODate(value)) throw new RangeError(`isoToDate: "${value}" is not a YYYY-MM-DD date.`);
    const { year, month, day } = splitDate(value);
    // Not `new Date(value)`, which reads the string as UTC and lands on the day before west of Greenwich.
    const date = new Date(2000, 0, 1);
    date.setFullYear(year, month - 1, day);
    return date;
};

/** Today's date in the local time zone, or in `timeZone`. */
export const todayISO = (timeZone?: string): ISODate => dateToISO(new Date(), timeZone);
