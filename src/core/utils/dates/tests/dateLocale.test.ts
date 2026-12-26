import { dateLayout, expandYear, formatDate, formatDigits, localeWeekStart, parseDateText, readDigits, tableWeekStart, unitPlaceholders, weekdayNames } from '../dateLocale';

const order = (locale: string) => dateLayout(locale).parts.map((part) => (part.type === 'literal' ? part.text : part.type[0])).join('');
const placeholder = (locale: string) => {
    const texts = unitPlaceholders(locale);
    return dateLayout(locale).parts.map((part) => (part.type === 'literal' ? part.text : texts[part.type])).join('');
};

test('segments follow the locale', () => {
    expect(['en-US', 'en-GB', 'de', 'ja', 'fr-CA', 'hu'].map(order)).toEqual(['m/d/y', 'd/m/y', 'd.m.y', 'y/m/d', 'y-m-d', 'y.m.d.']);
});

test('placeholders are the customary ones', () => {
    expect(['en-GB', 'de', 'fr', 'es', 'it', 'fi', 'ru', 'ja'].map(placeholder))
        .toEqual(['dd/mm/yyyy', 'tt.mm.jjjj', 'jj/mm/aaaa', 'dd/mm/aaaa', 'gg/mm/aaaa', 'pp.kk.vvvv', 'дд.мм.гггг', '年/月/日']);
});

test('only locales that write dates right to left get a right-to-left field', () => {
    expect(['ar-EG', 'ar-AE', 'he', 'fa-IR', 'ur', 'en'].map((locale) => dateLayout(locale).dir)).toEqual(['rtl', 'rtl', 'ltr', 'ltr', 'ltr', 'ltr']);
});

test('digits go out in the locale\'s script and come in from any', () => {
    expect(formatDigits(5, 'ar-EG', 2)).toBe('٠٥');
    expect(formatDigits(2026, 'fa-IR', 4)).toBe('۲۰۲۶');
    expect(formatDigits(2026, 'mr', 4)).toBe('२०२६');
    expect(formatDigits(2026, 'en-US', 4)).toBe('2026');
    expect(readDigits('٠٥ ۲۰ १२ ৯ ２６ 7 x')).toBe('05201292' + '67');
});

test('stays Gregorian where the locale has its own calendar', () => {
    expect(formatDate('2026-07-09', 'th', { year: 'numeric' })).toContain('2026');
    expect(formatDate('2026-07-09', 'fa-IR', { year: 'numeric' })).toBe('۲۰۲۶');
});

test('formatting never shifts the day', () => {
    // The date the browser would show for the UTC instant west of Greenwich is the 8th.
    expect(formatDate('2026-07-09', 'en-US', { dateStyle: 'full' })).toBe('Thursday, July 9, 2026');
    expect(formatDate('0050-01-02', 'en-US', { day: 'numeric' })).toBe('2');
});

test('weekday names start on Sunday', () => {
    expect(weekdayNames('en-US', 'long')[0]).toBe('Sunday');
    expect(weekdayNames('en-US', 'long')[6]).toBe('Saturday');
});

test('first day of the week: the fallback table agrees with this runtime\'s language data', () => {
    const info = new Intl.Locale('en-US') as Intl.Locale & { getWeekInfo?: unknown; weekInfo?: unknown };
    expect(Boolean(info.getWeekInfo ?? info.weekInfo)).toBe(true);
    expect(['en-US', 'en-GB', 'ar-EG', 'dv-MV', 'pt-BR', 'pt-PT', 'hi', 'de'].map(tableWeekStart)).toEqual([0, 1, 6, 5, 0, 0, 0, 1]);

    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const names = new Intl.DisplayNames('en', { type: 'region', fallback: 'none' });
    const wrong: string[] = [];
    for (const a of letters) {
        for (const b of letters) {
            if (!names.of(a + b)) continue;
            const locale = `en-${a}${b}`;
            if (tableWeekStart(locale) !== localeWeekStart(locale)) wrong.push(a + b);
        }
    }
    // The data changes a little between releases (Iceland and the Emirates moved recently); ZZ is "unknown".
    expect(wrong.filter((region) => region !== 'ZZ').length).toBeLessThanOrEqual(3);
});

describe('expandYear', () => {
    test('two digits mean a year near today', () => {
        expect([26, 0, 46, 47, 85, 99].map((year) => expandYear(year, 2026))).toEqual([2026, 2000, 2046, 1947, 1985, 1999]);
    });
    test('min and max pick the century', () => {
        expect(expandYear(30, 2026, undefined, '2026-07-09')).toBe(1930);
        expect(expandYear(60, 2026, '2026-01-01')).toBe(2060);
    });
});

describe('parseDateText', () => {
    const parse = (text: string, locale = 'en-US') => parseDateText(text, locale, 2026);
    test.each([
        ['2026-07-09', 'en-US', '2026-07-09'],
        ['2026-07-09T23:30:00Z', 'en-US', '2026-07-09'],
        ['7/9/2026', 'en-US', '2026-07-09'],
        ['7/9/2026', 'en-GB', '2026-09-07'],
        ['09.07.26', 'de', '2026-07-09'],
        ['2026/7/9', 'en-US', '2026-07-09'],
        ['2026年7月9日', 'ja', '2026-07-09'],
        ['٩‏/٧‏/٢٠٢٦', 'ar-EG', '2026-07-09'],
        ['9 July 2026', 'en-GB', '2026-07-09'],
        ['Jul 9, 2026', 'en-US', '2026-07-09'],
        ['Thursday, July 9, 2026', 'en-US', '2026-07-09'],
        ['5 maja 2026', 'pl', '2026-05-05'],
        ['9 июля 2026', 'ru', '2026-07-09'],
        ['07092026', 'en-US', '2026-07-09'],
        [' 7/9/2026 ', 'en-US', '2026-07-09']
    ])('%s (%s)', (text, locale, expected) => {
        expect(parse(text, locale)).toBe(expected);
    });
    test.each(['', 'soon', '2026-02-30', '13/13/2026', '7/9', '7/9/202', '1/2/3/4', '555 1234'])('rejects %s', (text) => {
        expect(parse(text)).toBeNull();
    });
});
