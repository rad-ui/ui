'use client';

import React, { forwardRef, ElementRef, ComponentPropsWithoutRef } from 'react';
import clsx from 'clsx';
import Primitive from '~/core/primitives/Primitive';
import { addToMonth } from '~/core/utils/dates/isoDate';
import composeEventHandlers from '~/core/hooks/composeEventHandlers';
import { useCalendarContext } from '../contexts/CalendarContext';

export type CalendarStepButtonElement = ElementRef<typeof Primitive.button>;
export type CalendarStepButtonProps = ComponentPropsWithoutRef<typeof Primitive.button>;

const createStepButton = (part: 'Previous' | 'Next') => {
    const isNext = part === 'Next';
    const name = part.toLowerCase();
    const StepButton = forwardRef<CalendarStepButtonElement, CalendarStepButtonProps>(({ className, onClick, disabled, ...props }, ref) => {
        const { rootClass, month, setMonth, canGoBack, canGoForward } = useCalendarContext(part);
        const enabled = !disabled && (isNext ? canGoForward : canGoBack);
        return (
            <Primitive.button
                ref={ref}
                type="button"
                aria-label={`${part} month`}
                className={clsx(rootClass && `${rootClass}-${name}`, className) || undefined}
                {...props}
                // Not `disabled`: reaching the last month would drop the focus of whoever pressed the button.
                aria-disabled={!enabled || undefined}
                data-disabled={enabled ? undefined : ''}
                data-slot={`calendar-${name}`}
                onClick={composeEventHandlers(onClick, () => {
                    if (enabled) setMonth(addToMonth(month, isNext ? 1 : -1));
                })}
            />
        );
    });
    StepButton.displayName = `Calendar${part}`;
    return StepButton;
};

/** Shows the month before. */
export const CalendarPrevious = createStepButton('Previous');
/** Shows the month after. */
export const CalendarNext = createStepButton('Next');
