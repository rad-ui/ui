'use client';
import React, { useContext, forwardRef } from 'react';
import clsx from 'clsx';
import { ScrollAreaContext } from '../context/ScrollAreaContext';

export type ScrollAreaContentProps = React.ComponentPropsWithoutRef<'div'>;

/**
 * Wraps the scrollable content inside ScrollArea.Viewport. It is at least as wide as
 * its content (`min-width: fit-content`), so wide content scrolls sideways instead of
 * wrapping, and it carries the same overflow attributes as the root
 * (`data-has-overflow-*`, `data-overflow-{x,y}-{start,end}`) for styling the content itself.
 */
const ScrollAreaContent = forwardRef<HTMLDivElement, ScrollAreaContentProps>(({ className, style, ...props }, ref) => {
    const { rootClass, overflow } = useContext(ScrollAreaContext);
    return (
        <div
            ref={ref}
            className={clsx(rootClass && `${rootClass}-content`, className) || undefined}
            data-slot="scroll-area-content"
            data-has-overflow-x={overflow.x ? '' : undefined}
            data-has-overflow-y={overflow.y ? '' : undefined}
            {...props}
            style={{ minWidth: 'fit-content', ...style }}
        />
    );
});

ScrollAreaContent.displayName = 'ScrollAreaContent';

export default ScrollAreaContent;
