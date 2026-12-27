import {
    addDays, addMonths, addToMonth, clampDate, dateToISO, daysInMonth, isISODate, isoToDate, lastDayOf, reachDate, startOfWeek, weekdayOf, weeksOf
} from '../isoDate';

describe('isISODate', () => {
    test.each(['2026-07-09', '2024-02-29', '0001-01-01', '9999-12-31', '2000-02-29'])('accepts %s', (date) => {
        expect(isISODate(date)).toBe(true);
    });
    test.each(['2026-02-29', '1900-02-29', '2026-04-31', '2026-13-01', '2026-00-10', '2026-1-5', '0000-01-01', '2026-07-09T00:00:00Z', '', 'today'])('rejects %s', (date) => {
        expect(isISODate(date)).toBe(false);
    });
    test('rejects other types', () => {
        expect([null, undefined, 20260709, new Date()].map(isISODate)).toEqual([false, false, false, false]);
    });
});

describe('arithmetic', () => {
    test('days cross months, years and leap days', () => {
        expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
        expect(addDays('2024-02-28', 1)).toBe('2024-02-29');
        expect(addDays('2026-02-28', 1)).toBe('2026-03-01');
        expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
        // Years below 100 aren't read as 19xx.
        expect(addDays('0050-12-31', 1)).toBe('0051-01-01');
    });
    test('months keep the day, or take the last one', () => {
        expect(addMonths('2026-01-31', 1)).toBe('2026-02-28');
        expect(addMonths('2024-01-31', 1)).toBe('2024-02-29');
        expect(addMonths('2024-02-29', 12)).toBe('2025-02-28');
        expect(addMonths('2026-01-15', -1)).toBe('2025-12-15');
        expect(addMonths('2026-08-31', -18)).toBe('2025-02-28');
    });
    test('stops at the first and last year', () => {
        expect(addDays('9999-12-31', 1)).toBe('9999-12-31');
        expect(addDays('0001-01-01', -1)).toBe('0001-01-01');
        expect(addMonths('9999-12-15', 1)).toBe('9999-12-31');
    });
    test('month helpers', () => {
        expect(lastDayOf('2024-02')).toBe('2024-02-29');
        expect(addToMonth('2026-12', 1)).toBe('2027-01');
        expect([1900, 2000, 2024, 2026].map((year) => daysInMonth(year, 2))).toEqual([28, 29, 29, 28]);
    });
    test('clamp', () => {
        expect(clampDate('2026-01-01', '2026-02-01', '2026-03-01')).toBe('2026-02-01');
        expect(clampDate('2026-04-01', '2026-02-01', '2026-03-01')).toBe('2026-03-01');
        expect(clampDate('2026-02-10', '2026-02-01', '2026-03-01')).toBe('2026-02-10');
    });
    test('every day of 400 years follows the one before', () => {
        let date = '1900-01-01';
        let weekday = weekdayOf(date);
        expect(weekday).toBe(1);
        for (let count = 0; count < 146_097; count += 1) {
            const next = addDays(date, 1);
            if (!(next > date && isISODate(next) && weekdayOf(next) === (weekday + 1) % 7)) throw new Error(`${date} -> ${next}`);
            date = next;
            weekday = (weekday + 1) % 7;
        }
        expect(date).toBe('2300-01-01');
    });
});

describe('reachDate', () => {
    test('stops before a blocked day, either way', () => {
        const isBlocked = (date: string) => date === '2026-03-01';
        expect(reachDate('2026-02-26', '2026-03-05', isBlocked)).toBe('2026-02-28');
        expect(reachDate('2026-03-05', '2026-02-26', isBlocked)).toBe('2026-03-02');
        expect(reachDate('2026-03-05', '2026-03-09', isBlocked)).toBe('2026-03-09');
    });

    test('checks ten years at most', () => {
        const isBlocked = jest.fn(() => false);
        reachDate('0202-01-01', '2026-01-01', isBlocked);
        expect(isBlocked).toHaveBeenCalledTimes(3660);
    });
});

describe('weeksOf', () => {
    test('starts on the given weekday and covers the whole month', () => {
        for (let start = 0; start < 7; start += 1) {
            for (let month = 1; month <= 12; month += 1) {
                const key = `2026-${String(month).padStart(2, '0')}`;
                const weeks = weeksOf(key, start);
                expect(weeks.every((week) => week.length === 7 && weekdayOf(week[0]) === start)).toBe(true);
                expect(weeks.flat().filter((date) => date.startsWith(key))).toHaveLength(daysInMonth(2026, month));
            }
        }
    });
    test('fixedWeeks gives six', () => {
        expect(weeksOf('2026-02', 0)).toHaveLength(4);
        expect(weeksOf('2026-02', 0, true)).toHaveLength(6);
    });
    test('never repeats a date at the ends of the calendar', () => {
        ['0001-01', '9999-12'].forEach((month) => {
            const dates = weeksOf(month, 0, true).flat().filter(Boolean);
            expect(new Set(dates).size).toBe(dates.length);
            expect(dates.filter((date) => date.startsWith(month))).toHaveLength(31);
        });
    });
    test('startOfWeek', () => {
        expect(startOfWeek('2026-07-09', 1)).toBe('2026-07-06');
        expect(startOfWeek('2026-07-09', 0)).toBe('2026-07-05');
        expect(startOfWeek('2026-07-09', 5)).toBe('2026-07-03');
    });
});

describe('Date conversion', () => {
    test('reads a Date in a named time zone', () => {
        const instant = new Date('2026-07-09T22:30:00Z');
        expect(dateToISO(instant, 'UTC')).toBe('2026-07-09');
        expect(dateToISO(instant, 'Asia/Kolkata')).toBe('2026-07-10');
        expect(dateToISO(instant, 'America/Los_Angeles')).toBe('2026-07-09');
        expect(dateToISO(new Date('2026-07-09T02:00:00Z'), 'America/New_York')).toBe('2026-07-08');
    });
    test('throws for things that are not dates', () => {
        expect(() => dateToISO(new Date('nope'))).toThrow(RangeError);
        expect(() => isoToDate('2026-02-30')).toThrow(RangeError);
    });
});
