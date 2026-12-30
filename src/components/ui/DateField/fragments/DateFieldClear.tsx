'use client';

import React, { forwardRef, ElementRef, ComponentPropsWithoutRef } from 'react';
import clsx from 'clsx';
import Primitive from '~/core/primitives/Primitive';
import composeEventHandlers from '~/core/hooks/composeEventHandlers';
import { useDateFieldContext } from '../contexts/DateFieldContext';

export type DateFieldClearElement = ElementRef<typeof Primitive.button>;
export type DateFieldClearProps = ComponentPropsWithoutRef<typeof Primitive.button> & {
    /** Keep the button rendered while there's nothing to clear. */
    forceMount?: boolean;
};

/** Empties every segment and goes back to the first. It hides while there's nothing to clear. */
const DateFieldClear = forwardRef<DateFieldClearElement, DateFieldClearProps>(({ className, children, forceMount = false, disabled: disabledProp, onClick, ...props }, ref) => {
    const { rootClass, parts, typing, clear, focusFirstEmpty, disabled, readOnly } = useDateFieldContext('Clear');
    const hasContent = Boolean(typing) || Object.values(parts).some((part) => part !== null);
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
            data-slot="date-field-clear"
            onClick={composeEventHandlers(onClick, (event: React.MouseEvent) => {
                clear(event.nativeEvent);
                // The button is about to go away, so focus moves first.
                focusFirstEmpty();
            })}
        >
            {children ?? '×'}
        </Primitive.button>
    );
});

DateFieldClear.displayName = 'DateFieldClear';

export default DateFieldClear;
