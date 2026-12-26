'use client';

import React, { forwardRef, ElementRef, ComponentPropsWithoutRef } from 'react';
import clsx from 'clsx';
import Primitive from '~/core/primitives/Primitive';
import useLayoutEffect from '~/core/hooks/useLayoutEffect';
import DateFieldContext from '~/components/ui/DateField/contexts/DateFieldContext';
import { useDateSegments } from '~/components/ui/DateField/hooks/useDateSegments';
import DateFieldSegments, { DateFieldSegmentsProps } from '~/components/ui/DateField/fragments/DateFieldSegments';
import { DatePickerPart, useDatePickerContext } from '../contexts/DatePickerContext';

export type DatePickerInputElement = ElementRef<typeof Primitive.div>;
export type DatePickerInputProps = Omit<ComponentPropsWithoutRef<typeof Primitive.div>, 'children' | 'asChild'> & {
    /** With `mode="range"`, which end this edits. */
    part?: DatePickerPart;
    /** Renders one segment or separator: return a `DateField.Segment` with the same `segment`. */
    children?: DateFieldSegmentsProps['children'];
};

/** Typed entry for the date, or for one end of a range. Works like `DateField`. */
const DatePickerInput = forwardRef<DatePickerInputElement, DatePickerInputProps>(({ className, part = 'start', children, ...props }, ref) => {
    const { rootClass, mode, range, rangeRef, setRange, locale, min, max, today, placeholders, disabled, readOnly, required, invalid, describedBy, epoch, registerInput, reportStatus } = useDatePickerContext('Input');
    const isRange = mode === 'range';

    const segments = useDateSegments({
        value: range[part],
        setValue: (next, details) => setRange(isRange ? { ...rangeRef.current, [part]: next } : { start: next, end: next }, details),
        locale,
        min,
        max,
        today,
        placeholders,
        disabled,
        readOnly,
        epoch
    });
    const { status } = segments;

    const focusRef = React.useRef(segments.focusFirstEmpty);
    focusRef.current = segments.focusFirstEmpty;
    useLayoutEffect(() => {
        registerInput(part, { focus: () => focusRef.current() });
        return () => registerInput(part, null);
    }, [registerInput, part]);
    useLayoutEffect(() => { reportStatus(part, status); }, [reportStatus, part, status]);

    return (
        <DateFieldContext.Provider value={{ ...segments, rootClass, disabled, readOnly, required, invalid, describedBy }}>
            <Primitive.div
                ref={ref}
                // Two dates need telling apart; a single one is named by the picker itself.
                role={isRange ? 'group' : undefined}
                aria-label={isRange ? (part === 'start' ? 'Start date' : 'End date') : undefined}
                className={clsx(rootClass && `${rootClass}-input`, className) || undefined}
                {...props}
                data-slot="date-picker-input"
                data-part={isRange ? part : undefined}
            >
                <DateFieldSegments>{children}</DateFieldSegments>
            </Primitive.div>
        </DateFieldContext.Provider>
    );
});

DatePickerInput.displayName = 'DatePickerInput';

export default DatePickerInput;
