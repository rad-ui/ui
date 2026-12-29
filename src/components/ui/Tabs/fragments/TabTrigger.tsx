'use client';
import React, { useCallback, useContext, useEffect, useMemo, useRef } from 'react';
import clsx from 'clsx';

import TabsRootContext, { makeContentId, makeTriggerId } from '../context/TabsRootContext';

import RovingFocusGroup from '~/core/utils/RovingFocusGroup';
import { RovingFocusGroupContext } from '~/core/utils/RovingFocusGroup/context/RovingFocusGroupContext';
import Primitive from '~/core/primitives/Primitive';
import { createValueChangeDetails } from '~/core/utils/changeDetails';
import { mergeRefs } from '~/core/utils/mergeRefs';

export type TabTriggerProps = React.ComponentPropsWithoutRef<'button'> & {
    value?: string;
    asChild?: boolean;
};

const TabTrigger = React.forwardRef<React.ElementRef<'button'>, TabTriggerProps>(
    ({ value, children, className = '', disabled, asChild = false, id, onClick, onFocus, onBlur, onMouseDown, ...props }, forwardedRef) => {
        const context = useContext(TabsRootContext);
        if (!context) throw new Error('TabTrigger must be used within a TabRoot');
        const { tabValue: activeValue, handleTabChange, rootClass, orientation, activationMode, baseId, registerTriggerId, customContentIds, triggerElementsRef } = context;
        const { setFocusedItemId } = useContext(RovingFocusGroupContext);

        const registerElement = useCallback((element: HTMLButtonElement | null) => {
            if (value === undefined || !triggerElementsRef) return;
            if (element) triggerElementsRef.current.set(value, element);
            else if (triggerElementsRef.current.get(value)) triggerElementsRef.current.delete(value);
        }, [value, triggerElementsRef]);
        const ref = useMemo(() => mergeRefs(forwardedRef, registerElement), [forwardedRef, registerElement]);

        const isActive = value !== undefined && value === activeValue;
        const triggerId = id ?? (value !== undefined ? makeTriggerId(baseId, value) : undefined);
        const contentId = value !== undefined ? customContentIds?.[value] ?? makeContentId(baseId, value) : undefined;

        // A consumer id replaces the generated one; tell the panel so its aria-labelledby follows.
        useEffect(() => {
            if (value === undefined || id === undefined || !registerTriggerId) return;
            registerTriggerId(value, id);
            return () => registerTriggerId(value, undefined);
        }, [value, id, registerTriggerId]);

        // The selected tab is the tablist's tab stop, so Tab returns focus to it rather than to the
        // first tab (which, with automatic activation, would silently change the selection).
        useEffect(() => {
            if (isActive && !disabled && triggerId) {
                setFocusedItemId(triggerId);
            }
            // eslint-disable-next-line react-hooks/exhaustive-deps
        }, [isActive, disabled, triggerId]);

        // A mouse press focuses the tab before its click. The click selects it, so the focus must not.
        const isPressedRef = useRef(false);
        const handleMouseDown = (event: React.MouseEvent<HTMLButtonElement>) => {
            onMouseDown?.(event);
            isPressedRef.current = event.button === 0;
        };
        const handleBlur = (event: React.FocusEvent<HTMLButtonElement>) => {
            onBlur?.(event);
            isPressedRef.current = false;
        };

        const handleFocus = (event: React.FocusEvent<HTMLButtonElement>) => {
            onFocus?.(event);
            const isPressed = isPressedRef.current;
            isPressedRef.current = false;
            if (isPressed || event.defaultPrevented || disabled || value === undefined) return;
            if (activationMode !== 'manual') {
                handleTabChange(value, createValueChangeDetails('keyboard', event.nativeEvent));
            }
        };

        const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
            onClick?.(event);
            isPressedRef.current = false;
            if (event.defaultPrevented || disabled || value === undefined) return;
            handleTabChange(value, createValueChangeDetails('item-press', event.nativeEvent));
        };

        const dataAttributes: Record<string, string> = {};
        dataAttributes['data-state'] = isActive ? 'active' : 'inactive';
        dataAttributes['data-orientation'] = orientation || 'horizontal';
        if (disabled) {
            dataAttributes['data-disabled'] = '';
        }

        return (
            <RovingFocusGroup.Item domId={triggerId}>
                <Primitive.button
                    ref={ref}
                    id={triggerId}
                    onClick={handleClick}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                    onMouseDown={handleMouseDown}
                    className={clsx(
                        rootClass && `${rootClass}-trigger`,
                        // Legacy state classes, kept for backwards compatibility. Prefer `data-state` / `data-disabled`.
                        isActive ? 'active' : '',
                        disabled ? 'disabled' : '',
                        className
                    )}
                    role="tab"
                    type="button"
                    aria-selected={isActive}
                    aria-controls={isActive ? contentId : undefined}
                    aria-disabled={disabled}
                    disabled={disabled}
                    data-slot="tabs-trigger"
                    asChild={asChild}
                    {...dataAttributes}
                    {...props}
                >
                    {children}
                </Primitive.button>
            </RovingFocusGroup.Item>
        );
    }
);

TabTrigger.displayName = 'TabTrigger';

export default TabTrigger;
