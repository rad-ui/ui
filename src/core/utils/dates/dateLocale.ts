import { ISODate, ISOMonth, isISODate, makeDate, toUTC, utcDate } from './isoDate';

export type DateUnit = 'day' | 'month' | 'year';

/** Rendered on the server, and in the browser until hydration is done, when no `locale` is given. */
export const SERVER_LOCALE = 'en-US';

// Formatters are slow to create and a calendar needs the same few on every render.
const cache = new Map<string, unknown>();
const cached = <T>(key: string, create: () => T): T => {
    if (!cache.has(key)) cache.set(key, create());
    return cache.get(key) as T;
};

/** Gregorian whatever the locale's own calendar, and UTC, because dates here are UTC midnights. */
export const dateFormatter = (locale: string, options: Intl.DateTimeFormatOptions) =>
    cached(`date|${locale}|${JSON.stringify(options)}`, () => new Intl.DateTimeFormat(locale, { ...options, calendar: 'gregory', timeZone: 'UTC' }));

export const formatDate = (date: ISODate, locale: string, options: Intl.DateTimeFormatOptions) => dateFormatter(locale, options).format(toUTC(date));

/** "9 – 14 July 2026": repeats only what differs, in the locale's way. */
export const formatDateRange = (start: ISODate, end: ISODate, locale: string, options: Intl.DateTimeFormatOptions) => {
    const formatter = dateFormatter(locale, options) as Intl.DateTimeFormat & { formatRange?: (start: Date, end: Date) => string };
    return formatter.formatRange?.(toUTC(start), toUTC(end)) ?? `${formatDate(start, locale, options)} – ${formatDate(end, locale, options)}`;
};

export const formatMonth = (month: ISOMonth, locale: string) => formatDate(`${month}-01`, locale, { month: 'long', year: 'numeric' });

/** A number in the locale's own digits, padded with zeros. */
export const formatDigits = (value: number, locale: string, length = 1) =>
    cached(`number|${locale}|${length}`, () => new Intl.NumberFormat(locale, { useGrouping: false, minimumIntegerDigits: length })).format(value);

/** January to December, in the form used on its own ("maj", not "maja"). */
export const monthNames = (locale: string, width: 'long' | 'short' = 'long') =>
    cached(`months|${locale}|${width}`, () => Array.from({ length: 12 }, (_, index) => dateFormatter(locale, { month: width }).format(utcDate(2024, index + 1, 1))));

/** Sunday to Saturday. */
export const weekdayNames = (locale: string, width: 'long' | 'short' | 'narrow') =>
    // 7 January 2024 was a Sunday.
    cached(`weekdays|${locale}|${width}`, () => Array.from({ length: 7 }, (_, index) => dateFormatter(locale, { weekday: width }).format(utcDate(2024, 1, 7 + index))));

/** January to December as written next to a day, which some languages inflect ("9 июля", not "июль"). */
const monthNamesWithDay = (locale: string) =>
    cached(`months-day|${locale}`, () => Array.from({ length: 12 }, (_, index) =>
        dateFormatter(locale, { day: 'numeric', month: 'long' }).formatToParts(utcDate(2024, index + 1, 1)).find((part) => part.type === 'month')?.value ?? ''));

const DIGIT = /\p{Nd}/u;

/** Reads the digits of any script ("٢٦", "२६", "２６") as ASCII, dropping everything else. */
export const readDigits = (text: string) => Array.from(text).filter((char) => DIGIT.test(char)).map((char) => {
    // Unicode keeps each script's digits in one run from 0 to 9, so the distance to the run's start is the value.
    const code = char.codePointAt(0) as number;
    let start = code;
    while (DIGIT.test(String.fromCodePoint(start - 1))) start -= 1;
    return String((code - start) % 10);
}).join('');

// Regions whose week doesn't start on Monday (Unicode CLDR), for browsers without `Intl.Locale` week data.
const SUNDAY_REGIONS = new Set('AG AS BD BR BS BT BW BZ CA CO DM DO ET GT GU HK HN ID IL IN IS JM JP KE KH KR LA MH MM MO MT MX MZ NI NP PA PE PH PK PR PT PY SA SG SV TH TT TW UM US VE VI WS YE ZA ZW'.split(' '));
const SATURDAY_REGIONS = new Set('AF BH DJ DZ EG IQ IR JO KW LY OM QA SD SY'.split(' '));

/** First day of the week from the table above, so a server and a browser with different data agree. 0 is Sunday. */
export const tableWeekStart = (locale: string) => {
    const region = new Intl.Locale(locale).maximize().region ?? '';
    if (region === 'MV') return 5;
    if (SATURDAY_REGIONS.has(region)) return 6;
    return SUNDAY_REGIONS.has(region) ? 0 : 1;
};

type WeekInfo = { firstDay: number };

/** First day of the week as the browser knows it. 0 is Sunday. */
export const localeWeekStart = (locale: string) => cached(`week|${locale}`, () => {
    const info = new Intl.Locale(locale) as Intl.Locale & { getWeekInfo?: () => WeekInfo; weekInfo?: WeekInfo };
    const firstDay = info.getWeekInfo?.().firstDay ?? info.weekInfo?.firstDay;
    return firstDay ? firstDay % 7 : tableWeekStart(locale);
});

/** The words for day, month and year, such as "Tag", "Monat", "Jahr". */
export const unitNames = (locale: string): Record<DateUnit, string> => cached(`units|${locale}`, () => {
    try {
        const names = new Intl.DisplayNames(locale, { type: 'dateTimeField' } as unknown as Intl.DisplayNamesOptions);
        return { day: names.of('day') ?? 'day', month: names.of('month') ?? 'month', year: names.of('year') ?? 'year' };
    } catch {
        return { day: 'day', month: 'month', year: 'year' };
    }
});

/**
 * What an empty segment shows. Alphabetic scripts repeat the first letter of the word, which gives the
 * customary "dd.mm.yyyy", "jj/mm/aaaa" or "TT.MM.JJJJ"; others use the word itself ("年").
 */
export const unitPlaceholders = (locale: string): Record<DateUnit, string> => {
    const names = unitNames(locale);
    const placeholder = (unit: DateUnit, length: number) => {
        const first = names[unit].charAt(0).toLocaleLowerCase(locale);
        return /[\p{Script=Latin}\p{Script=Cyrillic}\p{Script=Greek}]/u.test(first) ? first.repeat(length) : names[unit];
    };
    return { day: placeholder('day', 2), month: placeholder('month', 2), year: placeholder('year', 4) };
};

export type DateLayoutPart = { type: DateUnit } | { type: 'literal'; text: string };

/** The locale's numeric date as a list of units and separators, and the direction the whole of it reads in. */
export const dateLayout = (locale: string) => cached(`layout|${locale}`, () => {
    const formatted = dateFormatter(locale, { year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(utcDate(2024, 11, 22));
    const parts: DateLayoutPart[] = [];
    formatted.forEach(({ type, value }) => {
        if (type === 'day' || type === 'month' || type === 'year') parts.push({ type });
        else if (type === 'literal') {
            const text = value.replace(/[\u200e\u200f\u061c]/g, '').trim();
            if (text) parts.push({ type: 'literal', text });
        }
    });
    // Arabic puts a right-to-left mark between the numbers, so its date runs right to left. Hebrew, Persian
    // and Urdu don't: digits and separators then read left to right, even in right-to-left text.
    const dir: 'ltr' | 'rtl' = formatted.some(({ value }) => /[\u200f\u061c]/.test(value)) ? 'rtl' : 'ltr';
    const units = parts.map((part) => part.type).filter((type): type is DateUnit => type !== 'literal');
    return { parts, units, dir };
});

/**
 * Reads a two-digit year as one near today: up to 20 years ahead, otherwise in the past.
 * With `min` or `max`, the century that fits them wins.
 */
export const expandYear = (year: number, todayYear: number, min?: ISODate, max?: ISODate) => {
    const century = Math.floor(todayYear / 100) * 100;
    const nearest = [century + 100, century, century - 100].map((base) => base + year).find((candidate) => candidate <= todayYear + 20) as number;
    const fits = (candidate: number) => (!min || candidate >= Number(min.slice(0, 4))) && (!max || candidate <= Number(max.slice(0, 4)));
    return [nearest, nearest - 100, nearest + 100].find(fits) ?? nearest;
};

/**
 * Reads pasted text as a date: ISO (`2026-07-09`, also at the start of a date-time), numbers in the
 * locale's order, or a month name in the locale's language. Null when it isn't a real date.
 */
export const parseDateText = (text: string, locale: string, todayYear: number, min?: ISODate, max?: ISODate): ISODate | null => {
    const trimmed = text.replace(/[\u200e\u200f\u061c]/g, '').trim();
    const iso = /^(\d{4}-\d{2}-\d{2})(?:$|[T\s])/.exec(trimmed);
    if (iso) return isISODate(iso[1]) ? iso[1] : null;

    const { units } = dateLayout(locale);
    const build = (values: Partial<Record<DateUnit, string>>) => {
        const { day, month, year } = values;
        if (!day || !month || !year || (year.length !== 4 && year.length !== 2)) return null;
        const fullYear = year.length === 2 ? expandYear(Number(year), todayYear, min, max) : Number(year);
        const date = makeDate(fullYear, Number(month), Number(day));
        return isISODate(date) ? date : null;
    };

    const groups = (trimmed.match(/\p{Nd}+/gu) ?? []).map(readDigits);
    if (groups.length === 2) {
        const lower = trimmed.toLocaleLowerCase(locale);
        for (const names of [monthNamesWithDay(locale), monthNames(locale), monthNames(locale, 'short')]) {
            // Months written as a number and a word ("7月") already count as a number.
            const index = names.findIndex((name) => /\p{L}/u.test(name) && !DIGIT.test(name) && lower.includes(name.toLocaleLowerCase(locale)));
            if (index < 0) continue;
            const yearIndex = groups.findIndex((group) => group.length === 4);
            if (yearIndex < 0) return null;
            return build({ month: String(index + 1), year: groups[yearIndex], day: groups[1 - yearIndex] });
        }
        return null;
    }
    if (groups.length === 3) {
        // A leading four-digit number is a year in every locale.
        const order: DateUnit[] = groups[0].length === 4 ? ['year', 'month', 'day'] : units;
        return build(Object.fromEntries(order.map((unit, index) => [unit, groups[index]])));
    }
    if (groups.length === 1 && groups[0].length === 8 && readDigits(trimmed).length === Array.from(trimmed).length) {
        let offset = 0;
        return build(Object.fromEntries(units.map((unit) => {
            const length = unit === 'year' ? 4 : 2;
            offset += length;
            return [unit, groups[0].slice(offset - length, offset)];
        })));
    }
    return null;
};
