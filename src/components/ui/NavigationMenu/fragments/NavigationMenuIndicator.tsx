'use client';
import React, { useContext } from 'react';
import clsx from 'clsx';
import Primitive from '~/core/primitives/Primitive';
import useLayoutEffect from '~/core/hooks/useLayoutEffect';
import { mergeRefs } from '~/core/utils/mergeRefs';
import { getTransitionAttributes, useTransitionStatus } from '~/core/hooks/useTransitionStatus';
import NavigationMenuRootContext from '../contexts/NavigationMenuRootContext';

export type NavigationMenuIndicatorProps = React.ComponentPropsWithoutRef<typeof Primitive.div> & {
    /** Keep the indicator in the DOM while no panel is open. */
    forceMount?: boolean;
};

type Placement = { offset: number; size: number };

/**
 * A marker that lines up with the open item's trigger, for an arrow or an underline.
 * Place it inside NavigationMenu.Root, in a positioned element. `data-state` is `visible`
 * while a panel is open and `hidden` while the exit animation runs.
 */
const NavigationMenuIndicator = React.forwardRef<HTMLDivElement, NavigationMenuIndicatorProps>(
    ({ className, style, forceMount = false, ...props }, ref) => {
        const { rootClass, isOpen, triggersRef, orientation = 'horizontal' } = useContext(NavigationMenuRootContext);
        const open = Boolean(isOpen);
        const horizontal = orientation === 'horizontal';
        const [node, setNode] = React.useState<HTMLElement | null>(null);
        const [placement, setPlacement] = React.useState<Placement | null>(null);
        const mergedRef = React.useMemo(() => mergeRefs(setNode, ref), [ref]);
        const transition = useTransitionStatus(open, () => node);

        useLayoutEffect(() => {
            if (!open || !node) return;
            const trigger = Array.from(triggersRef?.current ?? []).find((entry) => entry.getAttribute('aria-expanded') === 'true');
            const parent = node.offsetParent;
            if (!trigger || !parent) return;
            const measure = () => {
                const triggerRect = trigger.getBoundingClientRect();
                const parentRect = parent.getBoundingClientRect();
                const next = horizontal
                    ? { offset: triggerRect.left - parentRect.left - parent.clientLeft, size: triggerRect.width }
                    : { offset: triggerRect.top - parentRect.top - parent.clientTop, size: triggerRect.height };
                setPlacement((current) => (current && current.offset === next.offset && current.size === next.size ? current : next));
            };
            measure();
            if (typeof ResizeObserver === 'undefined') return;
            const observer = new ResizeObserver(measure);
            observer.observe(trigger);
            observer.observe(parent);
            return () => observer.disconnect();
        }, [open, isOpen, node, triggersRef, horizontal]);

        if (!transition.mounted && !forceMount) return null;

        const placementStyle: React.CSSProperties = horizontal
            ? { left: 0, width: placement?.size, transform: `translateX(${placement?.offset ?? 0}px)` }
            : { top: 0, height: placement?.size, transform: `translateY(${placement?.offset ?? 0}px)` };

        return (
            <Primitive.div
                ref={mergedRef}
                aria-hidden="true"
                className={clsx(rootClass && `${rootClass}-indicator`, className) || undefined}
                data-slot="navigation-menu-indicator"
                data-state={open ? 'visible' : 'hidden'}
                data-orientation={orientation}
                {...getTransitionAttributes(transition.status)}
                {...props}
                style={{ position: 'absolute', ...placementStyle, ...style }}
            />
        );
    }
);

NavigationMenuIndicator.displayName = 'NavigationMenuIndicator';

export default NavigationMenuIndicator;
