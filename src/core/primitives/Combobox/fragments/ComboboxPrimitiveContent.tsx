'use client';
import React, { useContext } from 'react';
import useLayoutEffect from '~/core/hooks/useLayoutEffect';
import { ComboboxPrimitiveContext } from '../contexts/ComboboxPrimitiveContext';
import Floater from '~/core/primitives/Floater';
import { COMBOBOX_SEARCH_PART } from '../contexts/ComboboxSearchPart';
import { ComboboxPrimitivePortalContext } from '../contexts/ComboboxPrimitivePortalContext';
import { getTransitionAttributes } from '~/core/hooks/useTransitionStatus';
import useFocusWhenVisible from '~/core/hooks/useFocusWhenVisible';
import { firstFocusable, toReturnFocus, focusFinal } from '~/core/utils/focusTarget';
import { stateData } from '~/core/utils/stateAttributes';
import composeEventHandlers from '~/core/hooks/composeEventHandlers';
import { useActiveOptionId } from '../hooks/useActiveOptionId';

export type ComboboxPrimitiveContentProps = {
    children: React.ReactNode;
    className?: string;
    position?: string;
    /** Keep the content mounted while closed (e.g. for exit animations). Inside a `Portal`, set `forceMount` on the Portal (it passes down): a closed Portal renders nothing, as in Radix. */
    forceMount?: boolean;
    /** Preferred side of the trigger. Overrides the Root's `side`/`placement`. */
    side?: 'top' | 'right' | 'bottom' | 'left';
    /** Alignment against the trigger. Overrides the Root's `align`. */
    align?: 'start' | 'center' | 'end';
    /** Gap from the trigger, in px. Overrides the Root's `sideOffset`. */
    sideOffset?: number;
    /** Shift along the trigger, in px. Overrides the Root's `alignOffset`. */
    alignOffset?: number;
    [key: string]: any;
}

function getPlacementState(placement: string) {
    const [side, align = 'center'] = placement.split('-');
    const crossAxisOrigin = align === 'start' ? 'left' : align === 'end' ? 'right' : 'center';
    const mainAxisOrigin = align === 'start' ? 'top' : align === 'end' ? 'bottom' : 'center';

    switch (side) {
    case 'top':
        return { side, align, transformOrigin: `${crossAxisOrigin} bottom` };
    case 'bottom':
        return { side, align, transformOrigin: `${crossAxisOrigin} top` };
    case 'left':
        return { side, align, transformOrigin: `right ${mainAxisOrigin}` };
    case 'right':
        return { side, align, transformOrigin: `left ${mainAxisOrigin}` };
    default:
        return { side: 'bottom', align: 'center', transformOrigin: 'center top' };
    }
}

const ComboboxPrimitiveContent = React.forwardRef<
    React.ElementRef<'div'>,
    ComboboxPrimitiveContentProps & React.ComponentPropsWithoutRef<'div'>
>(({ children, className, style, onKeyDownCapture, forceMount = false, position: _position, side, align, sideOffset, alignOffset, ...props }, forwardedRef) => {
    const { forceMount: portalForceMount } = useContext(ComboboxPrimitivePortalContext);
    const {
        isOpen,
        elementsRef,
        labelsRef,
        floatingContext,
        refs,
        middlewareData,
        placedPlacement,
        getFloatingProps,
        floatingStyles,
        isPositioned,
        activeIndexStore,
        hasSearch,
        handleSelect,
        isTypingRef,
        dir,
        multiple,
        referenceIsInput,
        selectedItemRef,
        finalFocus,
        transitionMounted,
        transitionStatus,
        modal = false,
        setContentPlacement,
        inline = false,
        grid = false,
        columns,
        virtualItems,
        usesVirtualFocus,
        mountedItemsStore,
        handleGridKeyDown,
        handleNavigate,
        getFirstAvailableIndex,
        selectedIndex,
        disabled
    } = useContext(ComboboxPrimitiveContext);

    // Positioning props on Content are handed to the Root, which places the list. Without this they
    // were spread onto the DOM element (rad-ui/ui#2335).
    useLayoutEffect(() => {
        if (!setContentPlacement) return;
        const set = side !== undefined || align !== undefined || sideOffset !== undefined || alignOffset !== undefined;
        setContentPlacement(set ? { side, align, sideOffset, alignOffset } : null);
    }, [setContentPlacement, side, align, sideOffset, alignOffset]);
    useLayoutEffect(() => () => setContentPlacement?.(null), [setContentPlacement]);
    const mergedRef = Floater.useMergeRefs([refs.setFloating, forwardedRef]);
    const activeOptionId = useActiveOptionId({ activeIndexStore, mountedItemsStore, elementsRef });
    // When virtualized, options place themselves; Floating UI would number the rendered ones from 0.
    const [unusedListRefs] = React.useState(() => ({ elementsRef: { current: [] }, labelsRef: { current: [] } }));

    // Closed, force-mounted content must never hold focus. A focus move queued while the list
    // was opening can land after a quick close; send it back to the trigger (or `finalFocus`).
    React.useEffect(() => {
        if (isOpen) return;
        const floating = refs.floating.current as HTMLElement | null;
        if (!floating) return;
        const release = () => {
            if (finalFocus === false) return;
            focusFinal(finalFocus, refs.reference.current as HTMLElement | null);
        };
        if (floating.contains(floating.ownerDocument.activeElement)) release();
        floating.addEventListener('focusin', release);
        return () => floating.removeEventListener('focusin', release);
    }, [isOpen, refs, finalFocus]);
    const shouldHideUntilPositioned = typeof navigator === 'undefined' || !/jsdom/i.test(navigator.userAgent);
    const placementState = getPlacementState(placedPlacement);
    const isHiddenUntilPositioned = !isPositioned && shouldHideUntilPositioned;

    // Pointer-opening a list with a selection highlights that option but leaves focus on the list
    // container. Floating UI then treats Arrow keys as "nothing focused" and keeps resetting to the
    // same index, so move real focus onto the highlighted option before navigation runs (capture
    // phase, ahead of Floating UI's handler), and let Enter/Space select it directly.
    const handleContainerKeyDownCapture = (event: React.KeyboardEvent<HTMLDivElement>) => {
        onKeyDownCapture?.(event);
        if (event.defaultPrevented) return;
        if (!hasSearch && handleGridKeyDown(event)) return;
        const activeIndex = activeIndexStore.get();
        if (event.defaultPrevented || hasSearch || event.target !== event.currentTarget || activeIndex === null) return;
        const activeElement = elementsRef.current[activeIndex];
        if (!activeElement && !virtualItems) return;

        if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
            if (!usesVirtualFocus) activeElement?.focus({ preventScroll: true });
        } else if (event.key === 'Enter' || (event.key === ' ' && !isTypingRef.current)) {
            event.preventDefault();
            handleSelect(activeIndex, event.nativeEvent);
        }
    };

    // APG combobox: the search input must not live inside role="listbox" (a listbox may only own
    // options/groups). When a search part is present the floating element becomes a plain popup and
    // the remaining children are wrapped in the listbox that the input controls. Leading search parts
    // render before the listbox, any later ones after it.
    const childArray = React.Children.toArray(children);
    const isSearchPart = (child: React.ReactNode) => React.isValidElement(child)
        && Boolean((child.type as { [COMBOBOX_SEARCH_PART]?: boolean })?.[COMBOBOX_SEARCH_PART]);
    const hasSearchPart = childArray.some(isSearchPart);
    const firstListIndex = childArray.findIndex((child) => !isSearchPart(child));
    const leadingSearch = hasSearchPart
        ? childArray.filter((child, index) => isSearchPart(child) && (firstListIndex === -1 || index < firstListIndex))
        : [];
    const trailingSearch = hasSearchPart
        ? childArray.filter((child, index) => isSearchPart(child) && firstListIndex !== -1 && index > firstListIndex)
        : [];
    const listChildren = hasSearchPart ? childArray.filter((child) => !isSearchPart(child)) : [];

    useFocusWhenVisible(
        isOpen && !inline && !isHiddenUntilPositioned && !referenceIsInput,
        () => refs.floating.current,
        () => hasSearchPart ? firstFocusable(refs.floating.current) : (usesVirtualFocus ? null : selectedItemRef.current) ?? refs.floating.current
    );

    // A virtualizer renders no options until it has measured the popup, so an empty popup can't be told
    // by its options; styles that hide one need these.
    const virtualizedData = virtualItems && {
        'data-virtualized': '',
        'data-empty': virtualItems.count === 0 ? '' : undefined
    };

    const floatingProps = (getFloatingProps as (userProps?: Record<string, unknown>) => Record<string, unknown>)({
        ...props,
        onKeyDownCapture: handleContainerKeyDownCapture,
        className,
        style: {
            ...floatingStyles,
            ...style,
            '--rad-ui-floating-transform-origin': placementState.transformOrigin,
            visibility: isHiddenUntilPositioned
                ? 'hidden'
                : middlewareData.hide?.referenceHidden
                    ? 'hidden'
                    : (style?.visibility || floatingStyles.visibility),
            pointerEvents: middlewareData.hide?.referenceHidden
                ? 'none'
                : style?.pointerEvents
        },
        dir,
        ...stateData(isOpen ? 'open' : 'closed'),
        ...virtualizedData,
        'data-side': placementState.side,
        'data-align': placementState.align,
        'data-positioned': isPositioned ? '' : undefined
    });
    const {
        id: listboxId,
        role: listboxRole,
        'aria-orientation': listboxOrientation,
        'aria-activedescendant': _floatingActiveId,
        ...popupProps
    } = floatingProps as Record<string, any>;
    // The search input has focus and points at the active option; the popup around it has no role.
    if (hasSearchPart) delete popupProps['aria-activedescendant'];

    // Role and state of the element that owns the options.
    const listProps = {
        id: listboxId,
        role: listboxRole,
        'aria-orientation': grid ? undefined : listboxOrientation,
        'aria-multiselectable': multiple || undefined,
        // Options that aren't rendered still count.
        'aria-rowcount': grid && virtualItems && columns ? Math.ceil(virtualItems.count / columns) : undefined,
        'aria-colcount': grid && virtualItems ? columns : undefined
    };
    // Without a search input the list itself holds focus and points at the highlighted option.
    const ownsFocus = usesVirtualFocus && !hasSearch && !hasSearchPart;
    const focusProps = ownsFocus ? { 'aria-activedescendant': activeOptionId } : undefined;
    const listRefs = virtualItems ? unusedListRefs : { elementsRef, labelsRef };

    if (inline) {
        const inlineProps = {
            ...props,
            className,
            style,
            dir,
            ...stateData('open'),
            'data-inline': '',
            ...virtualizedData,
            onKeyDown: popupProps.onKeyDown,
            onKeyDownCapture: handleContainerKeyDownCapture,
            onPointerMove: popupProps.onPointerMove
        };
        const listFocusProps = ownsFocus && {
            ...focusProps,
            tabIndex: disabled ? -1 : 0,
            'aria-disabled': disabled || undefined,
            onFocus: composeEventHandlers(props.onFocus, () => {
                if (activeIndexStore.get() === null) handleNavigate(selectedIndex ?? getFirstAvailableIndex());
            }),
            onMouseDown: composeEventHandlers(props.onMouseDown, (event: React.MouseEvent<HTMLDivElement>) => {
                event.currentTarget.focus({ preventScroll: true });
            }, { checkForDefaultPrevented: false })
        };
        return (
            <Floater.FloatingList {...listRefs}>
                {hasSearchPart ? (
                    <div ref={mergedRef} {...inlineProps}>
                        {leadingSearch}
                        <div {...listProps} data-slot="combobox-listbox">{listChildren}</div>
                        {trailingSearch}
                    </div>
                ) : (
                    <div ref={mergedRef} {...inlineProps} {...listFocusProps} {...listProps}>{children}</div>
                )}
            </Floater.FloatingList>
        );
    }

    if (!transitionMounted && !forceMount && !portalForceMount) return null;

    // Closed but still rendered: while the exit animation runs it stays visible
    // but inert; once only force-mounted it's hidden from users and assistive tech.
    const transitionAttributes = getTransitionAttributes(transitionStatus);
    const shownProps = isOpen
        ? { ...popupProps, ...transitionAttributes }
        : {
            ...popupProps,
            ...transitionAttributes,
            'aria-hidden': true as const,
            style: { ...popupProps.style, visibility: transitionStatus === 'ending' ? undefined : 'hidden', pointerEvents: 'none' }
        };

    const popup = hasSearchPart ? (
        <div ref={mergedRef} {...shownProps} id={`${listboxId}-popup`}>
            {leadingSearch}
            <div {...listProps} data-slot="combobox-listbox">
                {listChildren}
            </div>
            {trailingSearch}
        </div>
    ) : (
        <div
            ref={mergedRef}
            {...shownProps}
            {...focusProps}
            {...listProps}
        >
            {children}
        </div>
    );

    return (
        // Tabbable detection ignores `visibility: hidden` content, so wait until the list is
        // positioned (and visible) before moving focus into it; otherwise focus lands on the
        // container instead of the search field or the selected option. Force-mounted closed
        // content keeps the same tree (so React keeps the node) with focus management off.
        <>
            {modal && isOpen && !referenceIsInput && <Floater.Overlay lockScroll data-slot="combobox-backdrop" />}
        <Floater.FocusManager
            context={floatingContext}
            // An input anchor keeps focus while options are reached virtually, so no focus
            // management is needed, and it must not hide the rest of the page from screen readers.
            disabled={!isOpen || isHiddenUntilPositioned || referenceIsInput}
            returnFocus={toReturnFocus(finalFocus)}
        >
            <Floater.FloatingList {...listRefs}>
                {popup}
            </Floater.FloatingList>
        </Floater.FocusManager>
        </>
    );
});

ComboboxPrimitiveContent.displayName = 'ComboboxPrimitiveContent';

export default ComboboxPrimitiveContent;
