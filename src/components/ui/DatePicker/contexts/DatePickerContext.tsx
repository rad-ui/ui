'use client';

import React from 'react';
import { DateChangeDetails } from '~/core/utils/dates/dateChangeDetails';
import { DateRange, ISODate } from '~/core/utils/dates/isoDate';
import { DateUnit } from '~/core/utils/dates/dateLocale';
import { DateFieldStatus } from '~/components/ui/DateField/contexts/DateFieldContext';

export type DatePickerPart = 'start' | 'end';

export type DatePickerInputHandle = { focus: () => void };

export type DatePickerContextValue = {
    rootClass: string;
    mode: 'single' | 'range';
    range: DateRange;
    setRange: (range: DateRange, details: DateChangeDetails) => boolean;
    /** The latest range, for handlers that run before the next render. */
    rangeRef: React.MutableRefObject<DateRange>;
    locale: string;
    localeProp?: string;
    dir?: 'ltr' | 'rtl';
    min?: ISODate;
    max?: ISODate;
    isDateUnavailable?: (date: ISODate) => boolean;
    allowUnavailableInRange: boolean;
    today?: ISODate;
    placeholders?: Partial<Record<DateUnit, string>>;
    disabled: boolean;
    readOnly: boolean;
    required: boolean;
    invalid: boolean;
    describedBy?: string;
    labelId?: string;
    open: boolean;
    /** Bumped to make the inputs drop unfinished typing. */
    epoch: number;
    hasContent: boolean;
    clear: (event: Event) => void;
    registerInput: (part: DatePickerPart, handle: DatePickerInputHandle | null) => void;
    reportStatus: (part: DatePickerPart, status: DateFieldStatus) => void;
    focusControl: () => void;
    triggerRef: React.MutableRefObject<HTMLElement | null>;
    /** What had focus when the popup opened from the keyboard in the field; the trigger otherwise. */
    returnFocusRef: React.MutableRefObject<HTMLElement | null>;
    handlePick: (range: DateRange, event: Event) => void;
    /** The day that gets focus when the popup opens. */
    tabStopRef: React.MutableRefObject<HTMLElement | null>;
};

const DatePickerContext = React.createContext<DatePickerContextValue | null>(null);

export const useDatePickerContext = (part: string) => {
    const context = React.useContext(DatePickerContext);
    if (!context) throw new Error(`DatePicker.${part} must be rendered inside DatePicker.Root.`);
    return context;
};

export default DatePickerContext;
