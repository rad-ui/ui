'use client';

import React from 'react';
import { DateLayoutPart, DateUnit } from '~/core/utils/dates/dateLocale';
import { ISODate } from '~/core/utils/dates/isoDate';

export type DateParts = Record<DateUnit, number | null>;

/** One piece of the date as the locale writes it: an editable unit, or a separator such as "/". */
export type DateFieldSegmentData = DateLayoutPart;

/**
 * - `empty`: nothing entered.
 * - `incomplete`: some segments are still empty.
 * - `impossible`: every segment is filled but there's no such day, such as 30 February.
 * - `complete`: a real date.
 */
export type DateFieldStatus = 'empty' | 'incomplete' | 'impossible' | 'complete';

export type DateFieldContextValue = {
    rootClass: string;
    locale: string;
    /** The date's segments and separators, in the locale's order. */
    layout: DateLayoutPart[];
    /** The direction the date reads in, which can differ from the page's: see `dateLayout`. */
    layoutDir: 'ltr' | 'rtl';
    units: DateUnit[];
    placeholders: Record<DateUnit, string>;
    value: ISODate | null;
    parts: DateParts;
    /** The segment being typed in and the digits typed so far. */
    typing: { unit: DateUnit; digits: string } | null;
    /** Digits arrived in a segment: `added` are the new ones, `all` everything it holds. */
    typeDigits: (unit: DateUnit, all: string, added: string, event: Event) => void;
    settleTyping: (event?: Event) => void;
    clearUnit: (unit: DateUnit, event: Event) => void;
    stepUnit: (unit: DateUnit, amount: number, event: Event) => void;
    /** Sets a segment to its first or last value. */
    jumpUnit: (unit: DateUnit, to: 'min' | 'max', event: Event) => void;
    /** Reads text as a whole date. Returns whether it was one. */
    pasteText: (text: string, event: Event) => boolean;
    clear: (event?: Event) => void;
    /** Highest value a segment can hold. */
    maxOf: (unit: DateUnit) => number;
    registerSegment: (unit: DateUnit, node: HTMLInputElement | null) => void;
    /** Focuses the segment `offset` places away in reading order. Returns whether there's one. */
    focusNeighbour: (unit: DateUnit, offset: number) => boolean;
    focusFirstEmpty: () => void;
    disabled: boolean;
    readOnly: boolean;
    required: boolean;
    invalid: boolean;
    describedBy?: string;
};

const DateFieldContext = React.createContext<DateFieldContextValue | null>(null);

export const useDateFieldContext = (part: string) => {
    const context = React.useContext(DateFieldContext);
    if (!context) throw new Error(`DateField.${part} must be rendered inside DateField.Root.`);
    return context;
};

export default DateFieldContext;
