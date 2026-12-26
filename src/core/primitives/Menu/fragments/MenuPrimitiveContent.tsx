import React, { useContext, forwardRef } from 'react';
import { flushSync } from 'react-dom';
import { getNextTabbable } from '@floating-ui/react/utils';

import Floater from '~/core/primitives/Floater';
import MenuPrimitiveRootContext from '../contexts/MenuPrimitiveRootContext';
import { MenuPrimitivePortalContext } from '../contexts/MenuPrimitivePortalContext';
import { useTransitionStatus, getTransitionAttributes } from '~/core/hooks/useTransitionStatus';
import { placementAlign, placementSide } from '~/core/utils/placement';
import { FinalFocus, toReturnFocus } from '~/core/utils/focusTarget';
import { stateData } from '~/core/utils/stateAttributes';
import { isMenuSearchPart } from '../utils/searchPart';
import { MenuFilterGroupContext } from '../contexts/MenuFilterGroupContext';

export type MenuPrimitiveContentProps = {
    children: React.ReactNode;
    className?: string;
    initialFocus?: number;
    /** Where focus goes when the menu closes: the trigger (default), `false` nowhere, a ref, or a function. */
    finalFocus?: FinalFocus;
    focusManagerDisabled?: boolean;
    /** Keep the content mounted while closed (e.g. for exit animations). Inside a `Portal`, set `forceMount` on the Portal (it passes down): a closed Portal renders nothing, as in Radix. */
    forceMount?: boolean;
} & React.HTMLAttributes<HTMLDivElement>;

const MenuPrimitiveContent = forwardRef<HTMLDivElement, MenuPrimitiveContentProps>(
    ({ children, className, initialFocus, finalFocus, focusManagerDisabled = false, forceMount = false, ...props }, propRef) => {
        const context = useContext(MenuPrimitiveRootContext);
        const tree = Floater.useFloatingTree();
        const mergedRef = Floater.useMergeRefs([
            context?.refs.setFloating,
            propRef
        ]);
        const { forceMount: portalForceMount } = useContext(MenuPrimitivePortalContext);
        if (!context) return null;
        const isOpen = context.isOpen;
        if (!context.transitionMounted && !forceMount && !portalForceMount) return null;
        const {
            floatingStyles,
            getFloatingProps,
            elementsRef,
            labelsRef,
            isNested,
            floatingContext,
            maxHeight,
            getRootTrigger,
            modal = false,
            hasSearch,
            searchRef,
            query,
            listId
        } = context;
        const blocksPage = modal && isOpen && !isNested;

        // Menu button pattern (WAI-ARIA APG): Tab / Shift+Tab close the whole
        // menu tree. Shift+Tab returns focus to the trigger; Tab moves focus to
        // the next tabbable element after the trigger. Focus is computed from the
        // trigger rather than left to the browser, so inline (non-portaled)
        // content and portaled content behave the same.
        const handleTabKey = (event: React.KeyboardEvent<HTMLDivElement>) => {
            if (event.key !== 'Tab' || event.defaultPrevented) return;
            const trigger = getRootTrigger();
            if (!(trigger instanceof HTMLElement)) return;
            event.preventDefault();
            // Close synchronously so the content is gone before focus moves on.
            flushSync(() => {
                tree?.events.emit('click');
            });
            const moveForward = !event.shiftKey;
            // Queued after the focus manager's own return-focus microtask so it wins.
            queueMicrotask(() => {
                trigger.focus();
                if (!moveForward) return;
                const next = getNextTabbable(trigger);
                if (next instanceof HTMLElement && next !== trigger) next.focus();
            });
        };

        const consumerStyle = (props as React.HTMLAttributes<HTMLDivElement>).style;
        const restProps = { ...props } as Record<string, unknown>;
        delete restProps.style;
        const scrollContainerStyle: React.CSSProperties = {
            overflowY: 'auto',
            overflowX: 'hidden',
            maxHeight: maxHeight !== undefined ? `${maxHeight}px` : undefined,
            WebkitOverflowScrolling: 'touch',
            overscrollBehavior: 'contain'
        };

        // Force-mounted while closed: keep the DOM (for exit animations) but hide
        // it from users and assistive tech. The tree is the same open or closed so
        // React keeps the node (and its state) across toggles; only the focus
        // manager switches off, which also returns focus.
        const floatingProps = isOpen
            ? (getFloatingProps as (userProps?: Record<string, unknown>) => Record<string, unknown>)({
                ...restProps,
                className,
                // Portaled content does not inherit direction from the trigger's tree.
                dir: context.dir,
                ...stateData('open'),
                'data-side': placementSide(context.resolvedPlacement),
                'data-align': placementAlign(context.resolvedPlacement),
                ...getTransitionAttributes(context.transitionStatus),
                onKeyDown: (event: React.KeyboardEvent<HTMLDivElement>) => {
                    (restProps.onKeyDown as React.KeyboardEventHandler<HTMLDivElement> | undefined)?.(event);
                    handleTabKey(event);
                },
                style: { ...consumerStyle, ...floatingStyles }
            })
            : {
                ...restProps,
                className,
                dir: context.dir,
                ...stateData('closed'),
                'data-side': placementSide(context.resolvedPlacement),
                'data-align': placementAlign(context.resolvedPlacement),
                'aria-hidden': 'true',
                ...getTransitionAttributes(context.transitionStatus),
                // Stay visible while the exit animation runs; hidden once it's only force-mounted.
                style: { ...consumerStyle, ...floatingStyles, visibility: context.transitionStatus === 'ending' ? undefined : 'hidden', pointerEvents: 'none' }
            };

        // A menu may only own items, so with a Search part the popup is a dialog that holds the
        // input next to the menu. Parts before the first item go above the list, the rest below.
        const childArray = React.Children.toArray(children);
        const hasSearchPart = childArray.some(isMenuSearchPart);
        const firstItem = childArray.findIndex((child) => !isMenuSearchPart(child));
        const isLeading = (index: number) => firstItem === -1 || index < firstItem;

        // Focus that lands on an item or on the popup itself (after a press, or when a submenu
        // closes) belongs in the search input.
        const keepFocusInSearch = (event: React.FocusEvent<HTMLDivElement>) => {
            (floatingProps as React.HTMLAttributes<HTMLDivElement>).onFocus?.(event);
            const isItem = elementsRef.current.includes(event.target);
            if (isItem || event.target === event.currentTarget) searchRef.current?.focus({ preventScroll: true });
        };
        // A submenu opened by hovering leaves focus where it was until the pointer enters it.
        const focusSearchOnEnter = (event: React.PointerEvent<HTMLDivElement>) => {
            (floatingProps as React.HTMLAttributes<HTMLDivElement>).onPointerEnter?.(event);
            // React also reports entering a deeper submenu, which is elsewhere in the page.
            if (!event.currentTarget.contains(event.target as Node)) return;
            if (isNested && isOpen) searchRef.current?.focus({ preventScroll: true });
        };

        const renderSearchable = () => {
            const {
                role,
                'aria-orientation': orientation,
                'aria-activedescendant': _activeDescendant,
                style,
                ...popupProps
            } = floatingProps as Record<string, any>;
            return (
                <div
                    ref={mergedRef}
                    {...popupProps}
                    role={role && 'dialog'}
                    onFocus={keepFocusInSearch}
                    onPointerEnter={focusSearchOnEnter}
                    style={{ display: 'flex', flexDirection: 'column', ...style }}
                >
                    {childArray.filter((child, index) => isMenuSearchPart(child) && isLeading(index))}
                    <div
                        id={listId}
                        role="menu"
                        aria-labelledby={popupProps['aria-labelledby']}
                        aria-orientation={orientation}
                        data-slot="menu-list"
                        data-filtering={query ? '' : undefined}
                        style={{ ...scrollContainerStyle, minHeight: 0 }}
                    >
                        {childArray.filter((child) => !isMenuSearchPart(child))}
                    </div>
                    {childArray.filter((child, index) => isMenuSearchPart(child) && !isLeading(index))}
                </div>
            );
        };

        return (
            <MenuFilterGroupContext.Provider value={null}>
            <Floater.FloatingList elementsRef={elementsRef} labelsRef={labelsRef}>
                {/* A modal menu covers the page with a transparent layer: it locks scroll and
                    takes outside presses, which close the menu without reaching the page. */}
                {blocksPage && <Floater.Overlay lockScroll data-slot="menu-backdrop" style={{ zIndex: 'auto' }} />}
                <Floater.FocusManager
                    context={floatingContext}
                    disabled={focusManagerDisabled || !isOpen}
                    modal={blocksPage}
                    initialFocus={initialFocus ?? (isNested ? -1 : hasSearch ? searchRef : 0)}
                    returnFocus={isNested ? false : toReturnFocus(finalFocus)}
                >
                    {hasSearchPart ? renderSearchable() : (
                        <div
                            ref={mergedRef}
                            {...floatingProps}
                            onFocus={hasSearch ? keepFocusInSearch : (floatingProps as React.HTMLAttributes<HTMLDivElement>).onFocus}
                        >
                            <div style={scrollContainerStyle}>{children}</div>
                        </div>
                    )}
                </Floater.FocusManager>
            </Floater.FloatingList>
            </MenuFilterGroupContext.Provider>
        );
    }
);

MenuPrimitiveContent.displayName = 'MenuPrimitiveContent';
export default MenuPrimitiveContent;
