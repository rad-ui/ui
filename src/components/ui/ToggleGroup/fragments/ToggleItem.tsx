import React, { useContext } from 'react';
import clsx from 'clsx';

import { ToggleContext } from '../contexts/toggleContext';
import TogglePrimitive from '~/core/primitives/Toggle';
import RovingFocusGroup from '~/core/utils/RovingFocusGroup';
import { createValueChangeDetails } from '~/core/utils/changeDetails';
import composeEventHandlers from '~/core/hooks/composeEventHandlers';

/**
 * Props for the ToggleItem component
 * @typedef ToggleItemProps
 */
export type ToggleItemElement = React.ElementRef<typeof TogglePrimitive>;
export interface ToggleItemProps extends React.ComponentPropsWithoutRef<typeof TogglePrimitive> {
    /** Value associated with this toggle item, used for selection state */
    value?: any;
    /** Use square fixed dimensions (icon-only controls). Omit for labeled or mixed content. */
    iconOnly?: boolean;
}

/**
 * Individual toggle item to be used within a ToggleGroup.
 * Receives context from ToggleGroupRoot for selection state management
 * and uses RovingFocusGroup.Item for keyboard navigation.
 *
 * @example
 * <ToggleGroup.Root>
 *   <ToggleItem value="bold">B</ToggleItem>
 *   <ToggleItem value="italic">I</ToggleItem>
 * </ToggleGroup.Root>
 *
 * @param {ToggleItemProps} props - Component props
 * @returns {JSX.Element} The ToggleItem component
 */
const ToggleItem = React.forwardRef<ToggleItemElement, ToggleItemProps>(({
    children,
    className = '',
    value = null,
    disabled = false,
    asChild = false,
    iconOnly = false,
    onClick,
    ...props
}, ref) => {
    const { type, activeToggles: rawActiveToggles, setActiveToggles, rootClass, disabled: groupDisabled } = useContext(ToggleContext);
    // Accept a bare value (e.g. `defaultValue="bold"` in single mode) as well as an array.
    // `String.prototype.includes` would otherwise do substring matching against item values.
    const activeToggles: any[] = Array.isArray(rawActiveToggles)
        ? rawActiveToggles
        : rawActiveToggles == null || rawActiveToggles === '' ? [] : [rawActiveToggles];
    const isActive = activeToggles.includes(value);

    // Item is disabled if either the item itself is disabled or the group is disabled
    const isDisabled = disabled || groupDisabled;

    const ariaProps:Record<string, string> = {};
    const dataProps:Record<string, string> = {};

    /**
     * Handles the toggle selection/deselection based on the group type (single/multiple)
     */
    const handleToggleSelect = (event: React.MouseEvent) => {
        if (isDisabled) {
            return;
        }

        const details = createValueChangeDetails('item-press', event.nativeEvent);
        let activeToggleArray = activeToggles;

        // For Single Case
        if (type === 'single') {
            if (isActive) {
                setActiveToggles([], details);
                return;
            } else {
                setActiveToggles([value], details);
                return;
            }
        }

        // For Multiple Case
        if (type === 'multiple') {
            if (isActive) {
                activeToggleArray = activeToggleArray.filter((item: any) => item !== value);
            } else {
                activeToggleArray = [...activeToggleArray, value]; // Using spread operator to create a new array
            }
        }

        setActiveToggles(activeToggleArray, details);
    };

    // Set appropriate ARIA and data attributes based on active state
    if (isActive) {
        ariaProps['aria-pressed'] = 'true';
        dataProps['data-state'] = 'on';
    } else {
        ariaProps['aria-pressed'] = 'false';
        dataProps['data-state'] = 'off';
    }

    // Add data-disabled attribute if disabled
    if (isDisabled) {
        dataProps['data-disabled'] = '';
    }

    return <RovingFocusGroup.Item>
        <TogglePrimitive
            ref={ref}
            onClick={composeEventHandlers(onClick, handleToggleSelect)}
            aria-selected={undefined}
            className={clsx(rootClass && `${rootClass}-item`, className)}
            disabled={isDisabled}
            asChild={asChild}
            {...(iconOnly ? { 'data-icon-only': '' } : {})}
            {...ariaProps}
            {...dataProps}
            {...props}
            // The group holds the selection, so the item reports what the group will do.
            pressed={isActive}
        >{children}</TogglePrimitive>
    </RovingFocusGroup.Item>;
});

ToggleItem.displayName = 'ToggleItem';

export default ToggleItem;
