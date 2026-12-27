'use client';

import React, { forwardRef } from 'react';
import DateFieldRoot, { DateFieldRootElement, DateFieldRootProps } from './fragments/DateFieldRoot';
import DateFieldSegments from './fragments/DateFieldSegments';
import DateFieldSegment from './fragments/DateFieldSegment';
import DateFieldClear from './fragments/DateFieldClear';

type DateFieldComponent = React.ForwardRefExoticComponent<DateFieldRootProps & React.RefAttributes<DateFieldRootElement>> & {
    Root: typeof DateFieldRoot;
    Segments: typeof DateFieldSegments;
    Segment: typeof DateFieldSegment;
    Clear: typeof DateFieldClear;
};

/** In preview: released, but its API may still change. */
const DateField = forwardRef<DateFieldRootElement, DateFieldRootProps>((_props, _ref) => {
    console.warn('Direct usage of DateField is not supported. Please use DateField.Root, DateField.Segments, etc. instead.');
    return null;
}) as DateFieldComponent;

DateField.displayName = 'DateField';
DateField.Root = DateFieldRoot;
DateField.Segments = DateFieldSegments;
DateField.Segment = DateFieldSegment;
DateField.Clear = DateFieldClear;

export type { DateFieldRootProps } from './fragments/DateFieldRoot';
export type { DateFieldSegmentsProps } from './fragments/DateFieldSegments';
export type { DateFieldSegmentProps } from './fragments/DateFieldSegment';
export type { DateFieldClearProps } from './fragments/DateFieldClear';
export type { DateFieldSegmentData } from './contexts/DateFieldContext';
export type { ISODate } from '~/core/utils/dates/isoDate';
export type { DateChangeDetails, DateChangeReason } from '~/core/utils/dates/dateChangeDetails';
// Dates are `YYYY-MM-DD` strings; these convert from and to a JavaScript Date.
export { dateToISO, isoToDate, isISODate, todayISO } from '~/core/utils/dates/isoDate';
// Named part exports let React Server Components use `import * as DateField from '@radui/ui/DateField'`;
// property access on the default export is undefined across the client boundary.
export {
    DateFieldRoot as Root,
    DateFieldSegments as Segments,
    DateFieldSegment as Segment,
    DateFieldClear as Clear
};

export default DateField;
