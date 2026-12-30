'use client';

import React, { forwardRef, ElementRef, ComponentPropsWithoutRef } from 'react';
import clsx from 'clsx';
import Primitive from '~/core/primitives/Primitive';
import composeEventHandlers from '~/core/hooks/composeEventHandlers';
import { DateFieldSegmentData, useDateFieldContext } from '../contexts/DateFieldContext';
import DateFieldSegment from './DateFieldSegment';

export type DateFieldSegmentsElement = ElementRef<typeof Primitive.div>;
export type DateFieldSegmentsProps = Omit<ComponentPropsWithoutRef<typeof Primitive.div>, 'children' | 'asChild'> & {
    /** Renders one segment or separator: return a `DateField.Segment` with the same `segment`. */
    children?: (segment: DateFieldSegmentData) => React.ReactNode;
};

/** Day, month and year in the order the locale writes them, with its separators. */
const DateFieldSegments = forwardRef<DateFieldSegmentsElement, DateFieldSegmentsProps>(({ className, children, onPointerDown, onMouseDown, ...props }, ref) => {
    const { rootClass, layout, layoutDir, focusFirstEmpty, disabled } = useDateFieldContext('Segments');
    return (
        <Primitive.div
            ref={ref}
            // Which side the day is on depends on how the locale writes numbers, not on the page's direction.
            dir={layoutDir}
            className={clsx(rootClass && `${rootClass}-segments`, className) || undefined}
            {...props}
            data-slot="date-field-segments"
            onPointerDown={composeEventHandlers(onPointerDown, (event: React.PointerEvent<HTMLDivElement>) => {
                // A press between the segments or on a separator still means "edit the date".
                if (disabled || event.button !== 0 || event.target instanceof HTMLInputElement) return;
                event.preventDefault();
                focusFirstEmpty();
            })}
            onMouseDown={composeEventHandlers(onMouseDown, (event: React.MouseEvent<HTMLDivElement>) => {
                // The browser moves focus on mousedown; keep it where the press above put it.
                if (!(event.target instanceof HTMLInputElement)) event.preventDefault();
            })}
        >
            {layout.map((segment, index) => (
                <React.Fragment key={segment.type === 'literal' ? `literal-${index}` : segment.type}>
                    {children ? children(segment) : <DateFieldSegment segment={segment} />}
                </React.Fragment>
            ))}
        </Primitive.div>
    );
});

DateFieldSegments.displayName = 'DateFieldSegments';

export default DateFieldSegments;
