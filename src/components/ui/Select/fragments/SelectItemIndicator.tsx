'use client';
import React, { useContext } from 'react';
import clsx from 'clsx';
import { Check } from 'lucide-react';
import { SelectRootContext } from '../contexts/SelectRootContext';
import { ComboboxItemStateContext } from '~/core/primitives/Combobox/contexts/ComboboxPrimitiveContext';

export type SelectItemIndicatorProps = React.ComponentPropsWithoutRef<'span'> & {
    /** Keep the indicator in the DOM when its item isn't selected (to hold its space, or animate it). */
    keepMounted?: boolean;
};

/**
 * Shows that its Select.Item is selected: a check mark by default, or its children.
 * Renders only while the item is selected unless `keepMounted` is set.
 */
const SelectItemIndicator = React.forwardRef<HTMLSpanElement, SelectItemIndicatorProps>(({ className, children, keepMounted = false, ...props }, ref) => {
    const { rootClass } = useContext(SelectRootContext);
    const item = useContext(ComboboxItemStateContext);
    const selected = Boolean(item?.selected);
    if (!selected && !keepMounted) return null;

    return (
        <span
            ref={ref}
            aria-hidden="true"
            className={clsx(rootClass && `${rootClass}-item-indicator`, className) || undefined}
            data-slot="select-item-indicator"
            data-state={selected ? 'checked' : 'unchecked'}
            data-selected={selected ? '' : undefined}
            {...props}
        >
            {children ?? <Check width={16} height={16} />}
        </span>
    );
});

SelectItemIndicator.displayName = 'SelectItemIndicator';

export default SelectItemIndicator;
