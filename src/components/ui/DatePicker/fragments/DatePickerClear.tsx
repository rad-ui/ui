'use client';

import React, { forwardRef, ElementRef, ComponentPropsWithoutRef } from 'react';
import clsx from 'clsx';
import Primitive from '~/core/primitives/Primitive';
import composeEventHandlers from '~/core/hooks/composeEventHandlers';
import { useDatePickerContext } from '../contexts/DatePickerContext';

export type DatePickerClearElement = ElementRef<typeof Primitive.button>;
export type DatePickerClearProps = ComponentPropsWithoutRef<typeof Primitive.button> & {
    /** Keep the button rendered while there's nothing to clear. */
    forceMount?: boolean;
};

/** Removes the date, or both ends of a range. It hides while there's nothing to clear. */
const DatePickerClear = forwardRef<DatePickerClearElement, DatePickerClearProps>(({ className, children, forceMount = false, disabled: disabledProp, onClick, ...props }, ref) => {
    const { rootClass, hasContent, clear, focusControl, open, disabled, readOnly } = useDatePickerContext('Clear');
    if (!hasContent && !forceMount) return null;
    const isDisabled = disabledProp || disabled || readOnly || !hasContent;
    return (
        <Primitive.button
            ref={ref}
            type="button"
            aria-label="Clear"
            className={clsx(rootClass && `${rootClass}-clear`, className) || undefined}
            {...props}
            disabled={isDisabled}
            data-disabled={isDisabled ? '' : undefined}
            data-slot="date-picker-clear"
            onClick={composeEventHandlers(onClick, (event: React.MouseEvent) => {
                clear(event.nativeEvent);
                // The button is about to go away, so focus moves first. Inside the open calendar it stays there.
                if (!open) focusControl();
            })}
        >
            {children ?? '×'}
        </Primitive.button>
    );
});

DatePickerClear.displayName = 'DatePickerClear';

export default DatePickerClear;
