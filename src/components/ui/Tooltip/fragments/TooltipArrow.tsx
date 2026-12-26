import React, { useContext } from 'react';
import clsx from 'clsx';
import { FloatingArrow, useMergeRefs } from '@floating-ui/react';
import TooltipContext from '../context/TooltipContext';
import useLayoutEffect from '~/core/hooks/useLayoutEffect';

export type TooltipArrowProps = Omit<React.ComponentPropsWithoutRef<typeof FloatingArrow>, 'context'>;

/** The tooltip's arrow as its own part, to size and style it. Replaces the arrow Tooltip.Content draws by itself. */
const TooltipArrow = React.forwardRef<SVGSVGElement, TooltipArrowProps>(({ className, ...props }, ref) => {
    const tooltipContext = useContext(TooltipContext);
    const setHasArrowPart = tooltipContext?.setHasArrowPart;
    const mergedRef = useMergeRefs([tooltipContext?.arrowRef ?? null, ref]);

    useLayoutEffect(() => {
        setHasArrowPart?.(true);
        return () => setHasArrowPart?.(false);
    }, [setHasArrowPart]);

    if (!tooltipContext) {
        throw new Error('TooltipArrow must be used within a TooltipRoot component');
    }

    return (
        <FloatingArrow
            ref={mergedRef}
            context={tooltipContext.context}
            className={clsx(tooltipContext.rootClass && `${tooltipContext.rootClass}-arrow`, className) || undefined}
            data-slot="tooltip-arrow"
            {...props}
        />
    );
});

TooltipArrow.displayName = 'TooltipArrow';

export default TooltipArrow;
