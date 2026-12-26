const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const formatNumber = (value: number | '', locale: string | undefined, format: Intl.NumberFormatOptions) =>
    value === '' ? '' : new Intl.NumberFormat(locale, format).format(value);

/** The format's group and decimal separators, even when it shows no decimals (percent, whole currency). */
const getSeparators = (locale: string | undefined, format: Intl.NumberFormatOptions) => {
    const parts = new Intl.NumberFormat(locale, {
        ...format,
        notation: 'standard',
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
        minimumSignificantDigits: undefined,
        maximumSignificantDigits: undefined
    }).formatToParts(-12345.6);
    return {
        group: parts.find((part) => part.type === 'group')?.value,
        decimal: parts.find((part) => part.type === 'decimal')?.value ?? '.'
    };
};

/** Turns the locale's own digits (Arabic, Bengali, Devanagari and so on) into 0-9. */
const toLatinDigits = (text: string, locale: string | undefined, format: Intl.NumberFormatOptions) => {
    const digits = Array.from(new Intl.NumberFormat(locale, { numberingSystem: format.numberingSystem, useGrouping: false }).format(9876543210)).reverse();
    if (digits[0] === '0') return text;
    return Array.from(text).map((char) => {
        const digit = digits.indexOf(char);
        return digit === -1 ? char : String(digit);
    }).join('');
};

/**
 * Reads a number typed in the field's format: group separators, currency,
 * percent and unit text are ignored, and the locale's decimal separator is
 * understood, as are the locale's own digits. Returns '' for empty input and null while it isn't a number yet.
 */
export const parseFormattedNumber = (text: string, locale: string | undefined, format: Intl.NumberFormatOptions): number | '' | null => {
    const trimmed = text.trim();
    if (trimmed === '') return '';
    const { group, decimal } = getSeparators(locale, format);
    let normalized = toLatinDigits(trimmed, locale, format);
    if (group) normalized = normalized.replace(new RegExp(escapeRegExp(group), 'g'), '');
    // Some locales group with a narrow no-break space; plain spaces are typed too.
    normalized = normalized.replace(/[\s  ]/g, '');
    normalized = normalized.replace(new RegExp(escapeRegExp(decimal), 'g'), '.');
    // The sign can follow the currency ("€ -12,00" in Dutch) or a direction mark (Arabic).
    const isNegative = /^[^0-9.]*-|−|\(/.test(normalized);
    normalized = normalized.replace(/[^0-9.]/g, '');
    if (normalized === '' || normalized === '.') return null;
    // Shifting the exponent instead of dividing by 100 keeps 1.1% at 0.011, not 0.011000000000000001.
    let number = Number(format.style === 'percent' ? `${normalized}e-2` : normalized);
    if (!Number.isFinite(number)) return null;
    if (isNegative) number = -number;
    return number;
};
