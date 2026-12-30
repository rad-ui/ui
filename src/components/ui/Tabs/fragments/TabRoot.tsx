'use client';
import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useComponentClass } from '~/components/ui/Theme/useComponentClass';
import clsx from 'clsx';
import TabsRootContext from '../context/TabsRootContext';

import RovingFocusGroup from '~/core/utils/RovingFocusGroup';
import Primitive from '~/core/primitives/Primitive';

import useControllableState from '~/core/hooks/useControllableState';
import { useDirection } from '~/core/hooks/useDirection';
import { ValueChangeDetails } from '~/core/utils/changeDetails';

const COMPONENT_NAME = 'Tabs';

export type TabRootProps = React.ComponentPropsWithoutRef<'div'> & {
    customRootClass?: string;
    value?: string;
    color?: string;
    defaultValue?: string;
    /**
     * Called with the new value; a two-parameter handler also gets details (`reason`, `event`, `cancel()`).
     * Written as a method so a handler for your own union of strings type-checks.
     */
    onValueChange?(value: string, details: ValueChangeDetails): void;
    orientation?: 'horizontal' | 'vertical';
    dir?: 'ltr' | 'rtl';
    loop?: boolean;
    activationMode?: 'automatic' | 'manual';
    asChild?: boolean;
};

const TabRoot = React.forwardRef<React.ElementRef<'div'>, TabRootProps>(({
    children,
    defaultValue = '',
    onValueChange = () => {},
    customRootClass = '',
    value,
    className,
    color,
    orientation = 'horizontal',
    dir: dirProp,
    loop = true,
    activationMode = 'automatic',
    asChild = false,
    ...props
}, forwardedRef) => {
    const rootClass = useComponentClass(customRootClass, COMPONENT_NAME);
    const dir = useDirection(dirProp) ?? 'ltr';

    const [tabValue, setTabValue] = useControllableState<string>(
        value,
        defaultValue || '',
        onValueChange
    );

    const baseId = useId();
    const listRef = useRef<HTMLElement | null>(null);
    const triggerElementsRef = useRef<Map<string, HTMLElement>>(new Map());

    const [customTriggerIds, setCustomTriggerIds] = useState<Record<string, string>>({});
    const registerTriggerId = useCallback((triggerValue: string, id: string | undefined) => {
        setCustomTriggerIds((previous) => {
            if (previous[triggerValue] === id) return previous;
            const next = { ...previous };
            if (id === undefined) delete next[triggerValue];
            else next[triggerValue] = id;
            return next;
        });
    }, []);

    // The same for a panel with an `id` of its own, which its tab's aria-controls points at.
    const [customContentIds, setCustomContentIds] = useState<Record<string, string | undefined>>({});
    const registerContentId = useCallback((contentValue: string, id: string | undefined) => {
        setCustomContentIds((previous) => (previous[contentValue] === id ? previous : { ...previous, [contentValue]: id }));
    }, []);

    const handleTabChange = (nextValue: string, details?: ValueChangeDetails) => {
        // Re-selecting the active tab is not a change; don't notify consumers.
        if (nextValue === tabValue) return;
        setTabValue(nextValue, details);
    };

    // Re-apply `defaultValue` when the component switches from controlled to
    // uncontrolled (or `defaultValue` itself changes). Skipped on mount: the
    // initial state already equals `defaultValue`, and applying it again would
    // fire a spurious `onValueChange` before the user has interacted.
    const isFirstRenderRef = useRef(true);
    useEffect(() => {
        if (isFirstRenderRef.current) {
            isFirstRenderRef.current = false;
            return;
        }
        if (value === undefined && defaultValue) {
            handleTabChange(defaultValue);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [defaultValue, value]);

    const contextValues = {
        rootClass,
        baseId,
        tabValue,
        handleTabChange,
        orientation,
        activationMode,
        customTriggerIds,
        registerTriggerId,
        customContentIds,
        registerContentId,
        listRef,
        triggerElementsRef
    };

    const dataAttributes: Record<string, string> = {};
    dataAttributes['data-orientation'] = orientation;

    return (
        <TabsRootContext.Provider value={contextValues}>
            <RovingFocusGroup.Root
                orientation={orientation}
                loop={loop}
                dir={dir}
                asChild
            >
                <Primitive.div
                    ref={forwardedRef}
                    className={clsx(rootClass, className)}
                    data-color={color}
                    data-slot="tabs-root"
                    dir={dir}
                    asChild={asChild}
                    {...dataAttributes}
                    {...props}
                >
                    {children}
                </Primitive.div>
            </RovingFocusGroup.Root>
        </TabsRootContext.Provider>
    );
});

TabRoot.displayName = COMPONENT_NAME;

export default TabRoot;
