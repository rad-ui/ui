import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import Primitive from '~/core/primitives/Primitive';
import { useCollapsiblePrimitiveContext } from '../contexts/CollapsiblePrimitiveContext';
import { composeRefs } from '~/core/utils/mergeProps';
import { usePrefersReducedMotion } from '~/core/hooks/usePrefersReducedMotion';
import { stateData } from '~/core/utils/stateAttributes';

const DEFAULT_TRANSITION_DURATION = 300;

type CollapsiblePrimitiveContentElement = React.ElementRef<typeof Primitive.div>;
export type CollapsiblePrimitiveContentProps = React.ComponentPropsWithoutRef<
    typeof Primitive.div
> & {
    forceMount?: boolean;
    /**
     * Keep closed content in the page with `hidden="until-found"`, so the
     * browser's find-in-page can search it and opens the section on a match.
     */
    hiddenUntilFound?: boolean;
};

const CollapsiblePrimitiveContent = React.forwardRef<
    CollapsiblePrimitiveContentElement,
    CollapsiblePrimitiveContentProps
>(({ children, className, asChild = false, forceMount = false, hiddenUntilFound = false, style, ...props }, forwardedRef) => {
    const {
        open,
        onOpenChange,
        contentId,
        setContentId,
        transitionDuration,
        transitionTimingFunction
    } = useCollapsiblePrimitiveContext();

    const prefersReducedMotion = usePrefersReducedMotion();
    // An explicit `transitionDuration` always wins, so a consumer can opt back
    // into animation. Only the default is reduced away.
    const resolvedTransitionDuration =
        transitionDuration !== undefined
            ? transitionDuration
            : prefersReducedMotion
                ? 0
                : DEFAULT_TRANSITION_DURATION;

    const [height, setHeight] = useState<number | undefined>(open ? undefined : 0);
    const [isPresent, setIsPresent] = useState(open || forceMount);
    const [, setCssVarRevision] = useState(0);
    const animationTimeoutRef = useRef<NodeJS.Timeout>();
    const rafRef = useRef<number>();
    const ref = useRef<HTMLDivElement | null>(null);
    // Unset until measured: a child sized with the CSS variables would collapse to 0 and be measured like that.
    const heightRef = useRef<number | undefined>(undefined);
    const widthRef = useRef<number | undefined>(undefined);
    const originalStylesRef = useRef<{
        transitionDuration: string;
        transitionProperty: string;
        transitionTimingFunction: string;
    }>();
    const isMountAnimationPreventedRef = useRef(open || forceMount);

    useEffect(() => {
        const animationFrame = requestAnimationFrame(() => {
            isMountAnimationPreventedRef.current = false;
        });

        return () => cancelAnimationFrame(animationFrame);
    }, []);

    useLayoutEffect(() => {
        if (animationTimeoutRef.current) {
            clearTimeout(animationTimeoutRef.current);
        }

        if (rafRef.current) {
            cancelAnimationFrame(rafRef.current);
        }

        const node = ref.current;

        if (!node) return;

        originalStylesRef.current = originalStylesRef.current || {
            transitionDuration: node.style.transitionDuration,
            transitionProperty: node.style.transitionProperty,
            transitionTimingFunction: node.style.transitionTimingFunction
        };

        // Measure the content at its natural size before the browser paints.
        node.style.transitionDuration = '0s';
        node.style.transitionProperty = 'none';

        const rect = node.getBoundingClientRect();
        const measuredHeight = rect.height || node.scrollHeight;
        const measuredWidth = rect.width || node.scrollWidth;

        heightRef.current = measuredHeight;
        widthRef.current = measuredWidth;

        if (!isMountAnimationPreventedRef.current) {
            node.style.transitionDuration = originalStylesRef.current.transitionDuration;
            node.style.transitionProperty = originalStylesRef.current.transitionProperty;
            node.style.transitionTimingFunction = originalStylesRef.current.transitionTimingFunction;
        }

        if (resolvedTransitionDuration === 0) {
            setHeight(open ? undefined : 0);

            if (!open && !forceMount) {
                setIsPresent(false);
            } else {
                setIsPresent(true);
            }

            // With forceMount the content is already present, so `setHeight` and
            // `setIsPresent` both bail out as no-ops and no re-render is
            // scheduled. The measurement above only lives in refs, so without
            // this the measured dimensions would never reach the CSS variables
            // and `--*-collapsible-content-height` would stay at its initial 0.
            if (open) {
                setCssVarRevision((revision) => revision + 1);
            }

            return;
        }

        if (isMountAnimationPreventedRef.current && open) {
            setIsPresent(true);
            setHeight(undefined);
            return;
        }

        if (open) {
            setIsPresent(true);
            setHeight(0);

            rafRef.current = requestAnimationFrame(() => {
                const _ = ref.current?.offsetHeight;

                rafRef.current = requestAnimationFrame(() => {
                    if (ref.current) {
                        setHeight(heightRef.current ?? ref.current.scrollHeight);
                    }
                });
            });

            animationTimeoutRef.current = setTimeout(() => {
                setHeight(undefined);
            }, resolvedTransitionDuration);
        } else {
            setHeight(heightRef.current ?? node.scrollHeight);

            rafRef.current = requestAnimationFrame(() => {
                const _ = ref.current?.offsetHeight;

                rafRef.current = requestAnimationFrame(() => {
                    setHeight(0);
                });
            });

            animationTimeoutRef.current = setTimeout(() => {
                if (!forceMount) {
                    setIsPresent(false);
                }
            }, resolvedTransitionDuration);
        }

        return () => {
            if (animationTimeoutRef.current) {
                clearTimeout(animationTimeoutRef.current);
            }
            if (rafRef.current) {
                cancelAnimationFrame(rafRef.current);
            }
        };
        // `children` is intentionally not a dependency: re-running this effect restarts the
        // open animation from 0, so every parent re-render (e.g. a sibling accordion item
        // toggling) would collapse and re-expand already-open content. Content changes are
        // handled by the re-measure effect below instead.
    }, [open, resolvedTransitionDuration, forceMount]);

    // Keep the measured size CSS variables in sync when the content changes while open and
    // settled (no inline height animation in flight).
    useLayoutEffect(() => {
        const node = ref.current;
        if (!node || !open || height !== undefined) return;

        const rect = node.getBoundingClientRect();
        const measuredHeight = rect.height || node.scrollHeight;
        const measuredWidth = rect.width || node.scrollWidth;

        if (measuredHeight !== heightRef.current || measuredWidth !== widthRef.current) {
            heightRef.current = measuredHeight;
            widthRef.current = measuredWidth;
            setCssVarRevision((revision) => revision + 1);
        }
    }, [children, open, height]);

    // Find-in-page: the browser fires `beforematch` before revealing a match
    // inside `hidden="until-found"` content; open the section so it stays open.
    const onOpenChangeRef = useRef(onOpenChange);
    onOpenChangeRef.current = onOpenChange;
    useLayoutEffect(() => {
        const node = ref.current;
        if (!node || !hiddenUntilFound) return;
        if (open || isPresent) {
            node.removeAttribute('hidden');
            return;
        }
        // React doesn't render the string value of `hidden`, so set it directly.
        node.setAttribute('hidden', 'until-found');
        const handleBeforeMatch = () => onOpenChangeRef.current(true);
        node.addEventListener('beforematch', handleBeforeMatch);
        return () => node.removeEventListener('beforematch', handleBeforeMatch);
    }, [hiddenUntilFound, open, isPresent]);

    const { id: customId } = props;
    useLayoutEffect(() => {
        setContentId?.(customId);
        return () => setContentId?.(undefined);
    }, [customId, setContentId]);

    const shouldRender = open || isPresent || forceMount || hiddenUntilFound;

    if (!shouldRender) {
        return null;
    }

    const dynamicStyle: React.CSSProperties = {
        ...style,
        overflow: 'hidden',
        height: height !== undefined ? `${height}px` : undefined,
        ['--radix-collapsible-content-height' as string]:
            heightRef.current !== undefined ? `${heightRef.current}px` : undefined,
        ['--radix-collapsible-content-width' as string]:
            widthRef.current !== undefined ? `${widthRef.current}px` : undefined,
        ['--rad-collapsible-content-height' as string]:
            heightRef.current !== undefined ? `${heightRef.current}px` : undefined,
        ['--rad-collapsible-content-width' as string]:
            widthRef.current !== undefined ? `${widthRef.current}px` : undefined,
        ...(resolvedTransitionDuration > 0
            ? { transition: `height ${resolvedTransitionDuration}ms ${transitionTimingFunction}` }
            : {})
    };

    const shouldUseAsChild = asChild && React.isValidElement(children);

    return (
        <Primitive.div
            id={contentId}
            ref={composeRefs(forwardedRef, ref)}
            aria-hidden={!open}
            {...stateData(open ? 'open' : 'closed')}
            className={className}
            style={dynamicStyle}
            asChild={shouldUseAsChild}
            {...props}
        >
            {children}
        </Primitive.div>
    );
});

CollapsiblePrimitiveContent.displayName = 'CollapsiblePrimitiveContent';

export default CollapsiblePrimitiveContent;
