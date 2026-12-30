'use client';

import React, { forwardRef, useContext } from 'react';
import Primitive from '~/core/primitives/Primitive';
import Floater from '~/core/primitives/Floater';
import {
    PopoverAlign,
    PopoverPrimitiveContext,
    PopoverSide,
    PopoverSticky
} from '../context/PopoverPrimitiveContext';
import { PopoverPrimitivePortalContext } from '../context/PopoverPrimitivePortalContext';
import { useTransitionStatus, getTransitionAttributes } from '~/core/hooks/useTransitionStatus';
import { useStableAnchor } from '~/core/hooks/useFloatingAnchor';
import { CollisionAvoidance, FloatingAnchor, PositionMethod, transformOrigin } from '~/core/utils/placement';
import { AutoFocusEvent, createAutoFocusEvent } from '~/core/utils/outsideInteraction';
import { firstFocusable, initialFocusWithEvent } from '~/core/utils/focusTarget';
import useFocusWhenVisible from '~/core/hooks/useFocusWhenVisible';
import { stateData } from '~/core/utils/stateAttributes';

export type PopoverFocusTarget = boolean | React.RefObject<HTMLElement | null> | (() => boolean | void | HTMLElement | null);

export type PopoverPrimitiveContentProps = React.ComponentPropsWithoutRef<typeof Primitive.div> & {
    asChild?: boolean;
    forceMount?: boolean;
    side?: PopoverSide;
    sideOffset?: number;
    align?: PopoverAlign;
    alignOffset?: number;
    avoidCollisions?: boolean;
    collisionBoundary?: Element | null | Array<Element | null>;
    collisionPadding?: number | Partial<Record<PopoverSide, number>>;
    arrowPadding?: number;
    /** Keep the popover in view after the anchor scrolls away: `'always'` (or `true`), or `'partial'` (or `false`). */
    sticky?: PopoverSticky | boolean;
    hideWhenDetached?: boolean;
    /** Position against this element, virtual element, ref or function instead of the trigger (or `Popover.Anchor`). */
    anchor?: FloatingAnchor;
    /** CSS position of the popover. Defaults to `'fixed'`. */
    positionMethod?: PositionMethod;
    /** Per-axis collision handling (flip, shift or none). Takes over from the default flip + shift. */
    collisionAvoidance?: CollisionAvoidance;
    /** Don't re-position when the anchor's layout shifts; scroll and resize still update it. */
    disableAnchorTracking?: boolean;
    /** Called when the popover opens, before focus moves into it. `preventDefault()` leaves focus where it is. */
    onOpenAutoFocus?: (event: AutoFocusEvent) => void;
    /** Called when the popover closes, before focus returns. `preventDefault()` leaves focus where it is. */
    onCloseAutoFocus?: (event: AutoFocusEvent) => void;
    /**
     * Where focus goes on open: `true` the first tabbable element, `false` stay on the trigger,
     * a ref to an element, or a function returning one of those. Defaults to the first tabbable
     * element when `modal`, otherwise the trigger keeps focus.
     */
    initialFocus?: PopoverFocusTarget;
    /**
     * Where focus goes on close: `true` the trigger, `false` nowhere, a ref, or a function
     * returning one of those. Defaults to the trigger.
     */
    finalFocus?: PopoverFocusTarget;
    onEscapeKeyDown?: (event: KeyboardEvent) => void;
    onPointerDownOutside?: (event: import('../context/PopoverPrimitiveContext').PopoverOutsideInteractionEvent<PointerEvent>) => void;
    onFocusOutside?: (event: import('../context/PopoverPrimitiveContext').PopoverOutsideInteractionEvent<FocusEvent>) => void;
    onInteractOutside?: (event: import('../context/PopoverPrimitiveContext').PopoverOutsideInteractionEvent<PointerEvent | FocusEvent>) => void;
};

const PopoverPrimitiveContent = forwardRef<HTMLDivElement, PopoverPrimitiveContentProps>(({
    children,
    asChild = false,
    forceMount = false,
    side = 'bottom',
    sideOffset = 0,
    align = 'center',
    alignOffset = 0,
    avoidCollisions = true,
    collisionBoundary,
    collisionPadding = 0,
    arrowPadding = 0,
    sticky = 'partial',
    hideWhenDetached = false,
    anchor,
    positionMethod,
    collisionAvoidance,
    disableAnchorTracking,
    onOpenAutoFocus,
    onCloseAutoFocus,
    initialFocus,
    finalFocus,
    onEscapeKeyDown,
    onPointerDownOutside,
    onFocusOutside,
    onInteractOutside,
    role = 'dialog',
    style,
    ...props
}, ref) => {
    const { forceMount: portalForceMount } = React.useContext(PopoverPrimitivePortalContext);
    const {
        isOpen,
        modal,
        contentId,
        triggerNode,
        getFloatingProps,
        refs,
        isPositioned,
        floatingStyles,
        floatingContext,
        setContentEventHandlers,
        setPositioning,
        onOpenChangeComplete
    } = useContext(PopoverPrimitiveContext);

    const stableAnchor = useStableAnchor(anchor);
    // An inline object would re-position on every render; compare by value.
    const collisionKey = collisionAvoidance ? `${collisionAvoidance.side}|${collisionAvoidance.align}|${collisionAvoidance.fallbackAxisSide}` : '';
    // eslint-disable-next-line react-hooks/exhaustive-deps
    const stableCollisionAvoidance = React.useMemo(() => collisionAvoidance, [collisionKey]);
    const previousFocusedElementRef = React.useRef<HTMLElement | null>(null);
    const mergedRef = Floater.useMergeRefs([refs.setFloating, ref]);
    const transition = useTransitionStatus(isOpen, () => refs.floating.current, onOpenChangeComplete);
    const shouldRender = transition.mounted || forceMount || portalForceMount;

    const resolvedInitialFocus = React.useMemo((): number | React.MutableRefObject<HTMLElement | null> => {
        if (initialFocus === undefined) return modal ? 0 : -1;
        if (initialFocus === true) return 0;
        if (initialFocus === false) return -1;
        if (typeof initialFocus === 'function') {
            const result = initialFocus();
            if (result === true) return 0;
            return result instanceof HTMLElement ? { current: result } : -1;
        }
        return initialFocus as React.MutableRefObject<HTMLElement | null>;
    }, [initialFocus, modal]);

    // Handlers are read when they're needed: a new inline function on every render must not run again.
    const onOpenAutoFocusRef = React.useRef(onOpenAutoFocus);
    onOpenAutoFocusRef.current = onOpenAutoFocus;
    const onCloseAutoFocusRef = React.useRef(onCloseAutoFocus);
    onCloseAutoFocusRef.current = onCloseAutoFocus;
    // When focus would move, the event runs where the target is resolved, so `preventDefault()` can stop it.
    // Also without a handler: floating-ui looks for the first tabbable element while the content is still
    // hidden for positioning, finds none, and would focus the content itself.
    const movesFocus = resolvedInitialFocus !== -1;
    // Where focus should go for this opening. Stays empty when the handler prevented it.
    const focusTargetRef = React.useRef<HTMLElement | null>(null);
    const managerInitialFocus = React.useMemo(() => {
        if (!movesFocus) return resolvedInitialFocus;
        return initialFocusWithEvent(
            () => onOpenAutoFocusRef.current,
            () => {
                const target = typeof resolvedInitialFocus === 'number' ? firstFocusable(refs.floating.current) : resolvedInitialFocus.current;
                focusTargetRef.current = target ?? refs.floating.current;
                return target;
            },
            () => refs.floating.current
        );
    }, [movesFocus, resolvedInitialFocus, refs.floating]);

    useFocusWhenVisible(isOpen && isPositioned && movesFocus, () => refs.floating.current, () => focusTargetRef.current);

    // A function target is resolved when the popover closes, through a ref the focus manager reads then.
    const finalFocusRef = React.useRef(finalFocus);
    finalFocusRef.current = finalFocus;
    const resolvedReturnFocus = React.useMemo((): boolean | React.MutableRefObject<HTMLElement | null> => {
        if (finalFocus === undefined) return !onCloseAutoFocus;
        if (typeof finalFocus === 'boolean') return finalFocus;
        if (typeof finalFocus === 'function') {
            return {
                get current() {
                    const target = finalFocusRef.current;
                    const result = typeof target === 'function' ? target() : null;
                    if (result === true) return triggerNode ?? previousFocusedElementRef.current;
                    return result instanceof HTMLElement ? result : null;
                },
                set current(_value) {}
            } as React.MutableRefObject<HTMLElement | null>;
        }
        return finalFocus as React.MutableRefObject<HTMLElement | null>;
    }, [finalFocus, onCloseAutoFocus, triggerNode]);


    React.useEffect(() => {
        setPositioning({
            side,
            align,
            sideOffset,
            alignOffset,
            avoidCollisions,
            collisionBoundary,
            collisionPadding,
            arrowPadding,
            sticky,
            hideWhenDetached,
            anchor: stableAnchor,
            positionMethod,
            collisionAvoidance: stableCollisionAvoidance,
            disableAnchorTracking
        });
    }, [
        stableAnchor,
        positionMethod,
        stableCollisionAvoidance,
        disableAnchorTracking,
        align,
        alignOffset,
        arrowPadding,
        avoidCollisions,
        collisionBoundary,
        collisionPadding,
        hideWhenDetached,
        setPositioning,
        side,
        sideOffset,
        sticky
    ]);

    React.useEffect(() => {
        setContentEventHandlers({
            onEscapeKeyDown,
            onPointerDownOutside,
            onFocusOutside,
            onInteractOutside
        });

        return () => {
            setContentEventHandlers({});
        };
    }, [
        onEscapeKeyDown,
        onFocusOutside,
        onInteractOutside,
        onPointerDownOutside,
        setContentEventHandlers
    ]);

    React.useEffect(() => {
        if (!isOpen) focusTargetRef.current = null;
        if (!isOpen || !refs.floating.current) {
            return;
        }

        previousFocusedElementRef.current = document.activeElement instanceof HTMLElement
            ? document.activeElement
            : null;

        if (!movesFocus) onOpenAutoFocusRef.current?.(createAutoFocusEvent(refs.floating.current));
        // Once per open.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen, refs.floating]);

    const wasOpenRef = React.useRef(isOpen);
    React.useEffect(() => {
        const wasOpen = wasOpenRef.current;
        wasOpenRef.current = isOpen;
        const handler = onCloseAutoFocusRef.current;
        if (isOpen || !wasOpen || !handler) return;

        const event = createAutoFocusEvent(refs.floating.current);
        handler(event);
        if (event.defaultPrevented) return;
        const focusTarget = triggerNode ?? previousFocusedElementRef.current;
        if (focusTarget) requestAnimationFrame(() => focusTarget.focus());
    }, [isOpen, triggerNode, refs.floating]);

    if (!shouldRender) {
        return null;
    }

    // Reflect the resolved placement (after flip/shift), not the requested one,
    // so styles keyed off data-side/data-align follow collision handling.
    const resolvedPlacement: string | undefined = floatingContext?.placement;
    const [resolvedSide, resolvedAlign] = resolvedPlacement
        ? resolvedPlacement.split('-')
        : [side, align];

    const floatingProps = getFloatingProps({
        ...props,
        id: contentId,
        role,
        ...stateData(isOpen ? 'open' : 'closed'),
        'data-side': resolvedSide ?? side,
        'data-align': resolvedPlacement ? (resolvedAlign ?? 'center') : align,
        'aria-hidden': !isOpen ? 'true' : undefined,
        ...getTransitionAttributes(transition.status),
        style: {
            ...floatingStyles,
            '--rad-ui-floating-transform-origin': transformOrigin(resolvedPlacement),
            outline: 'none',
            visibility: isOpen && !isPositioned ? 'hidden' : undefined,
            // Closed content still on screen (exit animation, forceMount) can't be clicked.
            pointerEvents: (isOpen && !isPositioned) || !isOpen ? 'none' : undefined,
            ...style
        }
    });

    const content = (
        <Primitive.div
            ref={mergedRef}
            asChild={asChild}
            {...floatingProps}
        >
            {children}
        </Primitive.div>
    );

    // Always wrapped (disabled while closed) so closing keeps the same element and its exit transition
    // can play (#2290).
    return (
        <Floater.FocusManager
            context={floatingContext}
            disabled={!isOpen}
            modal={modal !== false}
            initialFocus={managerInitialFocus}
            returnFocus={resolvedReturnFocus}
            restoreFocus={true}
            outsideElementsInert={modal === true}
            closeOnFocusOut={modal === false}
        >
            {content}
        </Floater.FocusManager>
    );
});

PopoverPrimitiveContent.displayName = 'PopoverPrimitiveContent';

export default PopoverPrimitiveContent;
