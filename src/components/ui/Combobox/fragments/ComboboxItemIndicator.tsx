'use client';
import React, { useContext } from 'react';
import clsx from 'clsx';
import { Check } from 'lucide-react';
import { ComboboxRootContext } from '../contexts/ComboboxRootContext';
import { ComboboxItemStateContext } from '~/core/primitives/Combobox/contexts/ComboboxPrimitiveContext';

export type ComboboxItemIndicatorProps = React.ComponentPropsWithoutRef<'span'> & {
    /** Keep the indicator in the DOM when its item isn't selected (to hold its space, or animate it). */
    keepMounted?: boolean;
};

/**
 * Shows that its Combobox.Item is selected: a check mark by default, or its children.
 * Renders only while the item is selected unless `keepMounted` is set.
 */
const ComboboxItemIndicator = React.forwardRef<HTMLSpanElement, ComboboxItemIndicatorProps>(({ className, children, keepMounted = false, ...props }, ref) => {
    const { rootClass } = useContext(ComboboxRootContext);
    const item = useContext(ComboboxItemStateContext);
    const selected = Boolean(item?.selected);
    if (!selected && !keepMounted) return null;

    return (
        <span
            ref={ref}
            aria-hidden="true"
            className={clsx(rootClass && `${rootClass}-item-indicator`, className) || undefined}
            data-slot="combobox-item-indicator"
            data-state={selected ? 'checked' : 'unchecked'}
            data-selected={selected ? '' : undefined}
            {...props}
        >
            {children ?? <Check width={16} height={16} />}
        </span>
    );
});

ComboboxItemIndicator.displayName = 'ComboboxItemIndicator';

export default ComboboxItemIndicator;
