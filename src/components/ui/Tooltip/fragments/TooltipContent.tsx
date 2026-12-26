import React, { useContext } from 'react';
import clsx from 'clsx';

import TooltipContext from '../context/TooltipContext';
import TooltipPortalContext from '../context/TooltipPortalContext';
import { useMergeRefs, FloatingPortal, FloatingArrow } from '@floating-ui/react';
import Primitive from '~/core/primitives/Primitive';
import { useTransitionStatus, getTransitionAttributes } from '~/core/hooks/useTransitionStatus';
import ThemeContext from '~/components/ui/Theme/ThemeContext';
import useLayoutEffect from '~/core/hooks/useLayoutEffect';
import { useStableAnchor } from '~/core/hooks/useFloatingAnchor';
import { Align, CollisionAvoidance, FloatingAnchor, placementAlign, placementSide, PositionMethod, Side, transformOrigin } from '~/core/utils/placement';
import { stateData } from '~/core/utils/stateAttributes';

export type TooltipContentElement = React.ElementRef<typeof Primitive.div>;

export type TooltipContentProps = React.ComponentPropsWithoutRef<typeof Primitive.div> & {
    showArrow?: boolean;
    container?: HTMLElement | null;
    children: React.ReactNode;
    /** Preferred side of the trigger. It flips to the other side when there isn't room. Overrides the Root's `placement`. */
    side?: Side;
    /** Alignment against the trigger on the cross axis. */
    align?: Align;
    /** Distance from the trigger in px. Defaults to 5. */
    sideOffset?: number;
    /** Shift along the cross axis in px. Defaults to 0. */
    alignOffset?: number;
    /** Position against this element, virtual element, ref or function instead of the trigger. */
    anchor?: FloatingAnchor;
    /** CSS position of the tooltip. Defaults to `'fixed'`. */
    positionMethod?: PositionMethod;
    /** How the tooltip avoids overflowing its boundary (flip, shift or none, per axis). */
    collisionAvoidance?: CollisionAvoidance;
    /** Keep the tooltip in view after the trigger scrolls out of the boundary. */
    sticky?: boolean;
    /** Minimum distance in px between the arrow and the tooltip's edges. Defaults to 4. */
    arrowPadding?: number;
    /** Don't re-position when the trigger's layout shifts; scroll and resize still update it. */
    disableAnchorTracking?: boolean;
};

const TooltipContent = React.forwardRef<TooltipContentElement, TooltipContentProps>(
    ({ children, showArrow = true, container, className, style, side, align, sideOffset, alignOffset, anchor, positionMethod, collisionAvoidance, sticky, arrowPadding, disableAnchorTracking, ...props }, ref) => {
        const tooltipContext = useContext(TooltipContext);
        const themeContext = useContext(ThemeContext);
        const portalContainer = useContext(TooltipPortalContext);

        if (!tooltipContext) {
            throw new Error('TooltipContent must be used within a TooltipRoot component');
        }

        const { isOpen, data, interactions, context, rootClass, isInstantPhase, setPositioning } = tooltipContext;
        const stableAnchor = useStableAnchor(anchor);
        useLayoutEffect(() => {
            setPositioning?.({ side, align, sideOffset, alignOffset, anchor: stableAnchor, positionMethod, collisionAvoidance, sticky, arrowPadding, disableAnchorTracking });
        }, [setPositioning, side, align, sideOffset, alignOffset, stableAnchor, positionMethod, collisionAvoidance, sticky, arrowPadding, disableAnchorTracking]);
        const arrowRef = tooltipContext.arrowRef;

        const mergedRef = useMergeRefs([context.refs.setFloating, ref]);
        const transition = useTransitionStatus(isOpen, () => context.refs.floating.current, tooltipContext.onOpenChangeComplete);

        if (!transition.mounted) return null;

        const { getFloatingProps } = interactions;

        const portalRoot = container
            ?? portalContainer
            ?? themeContext?.portalRootRef.current
            ?? themeContext?.containerRef.current
            ?? undefined;

        return (
            <FloatingPortal root={portalRoot}>
                <Primitive.div
                    ref={mergedRef}
                    data-slot="tooltip-content"
                    {...stateData(isOpen ? 'open' : 'closed')}
                    {...getTransitionAttributes(transition.status)}
                    aria-hidden={!isOpen || undefined}
                    data-side={placementSide(data.placement)}
                    data-align={placementAlign(data.placement)}
                    data-instant={isInstantPhase ? '' : undefined}
                    {...getFloatingProps(props)}
                    className={clsx(rootClass && `${rootClass}-floating-element`, className)}
                    style={{ '--rad-ui-floating-transform-origin': transformOrigin(data.placement), ...style, ...data.floatingStyles } as React.CSSProperties}
                >
                    <div className={clsx(rootClass && `${rootClass}-content-inner`)}>
                        {showArrow && !tooltipContext.hasArrowPart && <FloatingArrow className={clsx(rootClass && `${rootClass}-arrow`)} ref={arrowRef} context={context} data-slot="tooltip-arrow" />}
                        {children}
                    </div>
                </Primitive.div>
            </FloatingPortal>

        );
    }
);

TooltipContent.displayName = 'TooltipContent';

export default TooltipContent;
