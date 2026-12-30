'use client';

import React, { forwardRef } from 'react';
import DatePickerRoot, { DatePickerRootElement, DatePickerRootProps } from './fragments/DatePickerRoot';
import DatePickerInput from './fragments/DatePickerInput';
import DatePickerTrigger from './fragments/DatePickerTrigger';
import DatePickerValue from './fragments/DatePickerValue';
import DatePickerClear from './fragments/DatePickerClear';
import DatePickerContent from './fragments/DatePickerContent';
import DatePickerCalendar from './fragments/DatePickerCalendar';
import { DatePickerArrow, DatePickerClose, DatePickerPortal } from './fragments/DatePickerPopupParts';

type DatePickerComponent = React.ForwardRefExoticComponent<DatePickerRootProps & React.RefAttributes<DatePickerRootElement>> & {
    Root: typeof DatePickerRoot;
    Input: typeof DatePickerInput;
    Trigger: typeof DatePickerTrigger;
    Value: typeof DatePickerValue;
    Clear: typeof DatePickerClear;
    Portal: typeof DatePickerPortal;
    Content: typeof DatePickerContent;
    Calendar: typeof DatePickerCalendar;
    Arrow: typeof DatePickerArrow;
    Close: typeof DatePickerClose;
};

/** In preview: released, but its API may still change. */
const DatePicker = forwardRef<DatePickerRootElement, DatePickerRootProps>((_props, _ref) => {
    console.warn('Direct usage of DatePicker is not supported. Please use DatePicker.Root, DatePicker.Trigger, etc. instead.');
    return null;
}) as DatePickerComponent;

DatePicker.displayName = 'DatePicker';
DatePicker.Root = DatePickerRoot;
DatePicker.Input = DatePickerInput;
DatePicker.Trigger = DatePickerTrigger;
DatePicker.Value = DatePickerValue;
DatePicker.Clear = DatePickerClear;
DatePicker.Portal = DatePickerPortal;
DatePicker.Content = DatePickerContent;
DatePicker.Calendar = DatePickerCalendar;
DatePicker.Arrow = DatePickerArrow;
DatePicker.Close = DatePickerClose;

export type { DatePickerRootProps } from './fragments/DatePickerRoot';
export type { DatePickerInputProps } from './fragments/DatePickerInput';
export type { DatePickerTriggerProps } from './fragments/DatePickerTrigger';
export type { DatePickerValueProps } from './fragments/DatePickerValue';
export type { DatePickerClearProps } from './fragments/DatePickerClear';
export type { DatePickerContentProps } from './fragments/DatePickerContent';
export type { DatePickerCalendarProps } from './fragments/DatePickerCalendar';
export type { DatePickerArrowProps, DatePickerCloseProps, DatePickerPortalProps } from './fragments/DatePickerPopupParts';
export type { DateRange, ISODate } from '~/core/utils/dates/isoDate';
export type { DateChangeDetails, DateChangeReason } from '~/core/utils/dates/dateChangeDetails';
// Dates are `YYYY-MM-DD` strings; these convert from and to a JavaScript Date.
export { dateToISO, isoToDate, isISODate, todayISO } from '~/core/utils/dates/isoDate';
// Named part exports let React Server Components use `import * as DatePicker from '@radui/ui/DatePicker'`;
// property access on the default export is undefined across the client boundary.
export {
    DatePickerRoot as Root,
    DatePickerInput as Input,
    DatePickerTrigger as Trigger,
    DatePickerValue as Value,
    DatePickerClear as Clear,
    DatePickerPortal as Portal,
    DatePickerContent as Content,
    DatePickerCalendar as Calendar,
    DatePickerArrow as Arrow,
    DatePickerClose as Close
};

export default DatePicker;
