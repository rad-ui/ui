const HAN_DIGITS = '〇一二三四五六七八九';
const DECIMAL_DIGIT = /\p{Nd}/u;
const MINUS = /[-−‐‒–—]/;
const IGNORABLE = /[\p{Zs}\p{Cf}]/gu;

export const formatNumber = (value: number | '', locale: Intl.LocalesArgument, format: Intl.NumberFormatOptions) =>
    value === '' ? '' : new Intl.NumberFormat(locale as string, format).format(value);

/** The format with at least one decimal shown, so its separators can be read even from percent or whole currency. */
const withDecimals = (format: Intl.NumberFormatOptions): Intl.NumberFormatOptions => ({
    ...format,
    notation: 'standard',
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
    minimumSignificantDigits: undefined,
    maximumSignificantDigits: undefined,
    // These can drop the decimal again.
    ...{ roundingIncrement: 1, trailingZeroDisplay: 'auto' }
});

/** Any script's digit (Arabic, Bengali, Devanagari, Han and so on) as 0-9, or null if it isn't one. */
const digitValue = (char: string): number | null => {
    const han = HAN_DIGITS.indexOf(char);
    if (han !== -1) return han;
    if (!DECIMAL_DIGIT.test(char)) return null;
    // Unicode keeps each script's digits in one run of ten, 0 first. Two such runs can be neighbours.
    const code = char.codePointAt(0) as number;
    let start = code;
    while (DECIMAL_DIGIT.test(String.fromCodePoint(start - 1))) start -= 1;
    return (code - start) % 10;
};

/** Full-width forms (from East Asian keyboards) become plain ones, and every script's digits become 0-9. */
const normalize = (text: string) => Array.from(text.normalize('NFKC')).map((char) => digitValue(char) ?? char).join('');

/**
 * Reads a number typed in the field's format: group separators, currency,
 * percent and unit text are ignored, and the locale's decimal separator is
 * understood, as are digits in any script. Returns '' for empty input and null
 * while it isn't a number yet.
 */
export const parseFormattedNumber = (text: string, locale: Intl.LocalesArgument, format: Intl.NumberFormatOptions): number | '' | null => {
    if (text.trim() === '') return '';
    const parts = new Intl.NumberFormat(locale as string, withDecimals(format)).formatToParts(-12345.6);
    const group = parts.find((part) => part.type === 'group')?.value;
    const decimal = parts.find((part) => part.type === 'decimal')?.value ?? '.';
    let number = normalize(text);
    if (group) number = number.split(normalize(group)).join('');
    // Some locales group with a narrow no-break space, and right-to-left ones add direction marks.
    number = number.replace(IGNORABLE, '').split(decimal).join('.');
    // The sign can follow the currency ("€ -12,00" in Dutch); accounting formats use parentheses.
    const start = number.search(/[0-9.]/);
    if (start === -1) return null;
    const isNegative = /[-−‐‒–—(]/.test(number.slice(0, start));
    number = number.replace(/[^0-9.]/g, '');
    if (number === '.') return null;
    // Shifting the exponent instead of dividing by 100 keeps 1.1% at 0.011, not 0.011000000000000001.
    const parsed = Number(`${isNegative ? '-' : ''}${number}${format.style === 'percent' ? 'e-2' : ''}`);
    return Number.isFinite(parsed) ? parsed : null;
};

/** Checks one typed character: digits, signs, separators and whatever the format itself writes. */
export const createCharacterFilter = (locale: Intl.LocalesArgument, format: Intl.NumberFormatOptions) => {
    // 1 and 2 cover unit plurals; the large number covers grouping and compact or scientific notation.
    const samples = [1, 2, -1234567.8].flatMap((sample) => [format, withDecimals(format)]
        .map((options) => new Intl.NumberFormat(locale as string, options).format(sample)));
    const allowed = new Set(Array.from(samples.join('').normalize('NFKC')));
    return (char: string) => Array.from(char.normalize('NFKC')).every((entry) => (
        allowed.has(entry) || digitValue(entry) !== null || MINUS.test(entry) || '.,+ '.includes(entry) || entry.replace(IGNORABLE, '') === ''
    ));
};

const ROUNDING_OPTIONS = [
    'maximumFractionDigits', 'minimumFractionDigits',
    'maximumSignificantDigits', 'minimumSignificantDigits',
    'roundingIncrement', 'roundingMode', 'roundingPriority'
];

/**
 * The value as the format rounds it, when the format says how to round. The
 * default precision (two decimals for dollars, say) is display only, so a more
 * precise value isn't changed behind the consumer's back.
 */
export const roundToFormat = (value: number, format: Intl.NumberFormatOptions): number => {
    const rounds = ROUNDING_OPTIONS.some((option) => (format as Record<string, unknown>)[option] !== undefined);
    if (!rounds) return value;
    const options: Intl.NumberFormatOptions = {
        ...format,
        notation: 'standard',
        signDisplay: 'auto',
        currencySign: 'standard',
        useGrouping: false,
        numberingSystem: 'latn'
    };
    const rounded = parseFormattedNumber(formatNumber(value, 'en-US', options), 'en-US', options);
    return typeof rounded === 'number' ? rounded : value;
};
