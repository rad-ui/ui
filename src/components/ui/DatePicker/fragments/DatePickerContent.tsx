'use client';

import React, { forwardRef } from 'react';
import clsx from 'clsx';
import PopoverPrimitive from '~/core/primitives/Popover';
import { useDatePickerContext } from '../contexts/DatePickerContext';

export type DatePickerContentElement = React.ElementRef<typeof PopoverPrimitive.Content>;
export type DatePickerContentProps = React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Content>;

/** The popup with the calendar. Focus starts on the picked day, or today, and returns to the trigger. */
const DatePickerContent = forwardRef<DatePickerContentElement, DatePickerContentProps>(({ className, 'aria-label': ariaLabel, 'aria-labelledby': ariaLabelledBy, ...props }, ref) => {
    const { rootClass, mode, labelId, tabStopRef, returnFocusRef, triggerRef, dir } = useDatePickerContext('Content');
    const labelledBy = ariaLabelledBy ?? (ariaLabel ? undefined : labelId);
    return (
        <PopoverPrimitive.Content
            ref={ref}
            // A portal takes the popup out of the picker, and out of its direction.
            dir={dir}
            align="start"
            initialFocus={tabStopRef}
            // Not left to the popover: it's anchored to the whole picker, whose first focusable part is a segment.
            finalFocus={() => returnFocusRef.current ?? triggerRef.current}
            aria-label={ariaLabel ?? (labelledBy ? undefined : mode === 'range' ? 'Choose dates' : 'Choose date')}
            aria-labelledby={labelledBy}
            className={clsx(rootClass && `${rootClass}-content`, className) || undefined}
            data-slot="date-picker-content"
            {...props}
        />
    );
});

DatePickerContent.displayName = 'DatePickerContent';

export default DatePickerContent;
