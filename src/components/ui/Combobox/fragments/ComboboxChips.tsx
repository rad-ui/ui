'use client';
import React, { useContext } from 'react';
import clsx from 'clsx';
import { ComboboxPrimitiveContext } from '~/core/primitives/Combobox/contexts/ComboboxPrimitiveContext';
import { ComboboxRootContext } from '../contexts/ComboboxRootContext';
import { ComboboxChipContext, ComboboxChipsContext } from '../contexts/ComboboxChipsContext';
import ComboboxChip from './ComboboxChip';
import ComboboxChipRemove from './ComboboxChipRemove';
import useLayoutEffect from '~/core/hooks/useLayoutEffect';

export type ComboboxChipData = {
    value: any;
    label: string;
    /** Deselects this value. */
    remove: () => void;
};

type ComboboxChipsElement = React.ElementRef<'div'>;
export type ComboboxChipsProps = Omit<React.ComponentPropsWithoutRef<'div'>, 'children'> & {
    /**
     * Custom chips: a function called for each selected value, or your own list of `Combobox.Chip`s.
     * A function that returns a `Combobox.Chip` renders it as is; anything else is wrapped in one.
     * Defaults to the label and a remove button.
     */
    children?: ((chip: ComboboxChipData) => React.ReactNode) | React.ReactNode;
    /** Accessible label for each remove button. Defaults to "Remove <label>". */
    getRemoveLabel?: (label: string) => string;
};

/**
 * The selected values of a `multiple` Combobox as removable chips. Place it
 * next to the trigger; it renders nothing while no value is selected.
 * ArrowLeft and ArrowRight move between the remove buttons, and Backspace or
 * Delete removes the focused chip. Focus then goes to the next chip, or to the
 * trigger once none are left.
 */
const defaultGetRemoveLabel = (label: string) => `Remove ${label}`;

const isChipPart = (node: React.ReactNode) => React.isValidElement(node) && node.type === ComboboxChip;

const ComboboxChips = React.forwardRef<ComboboxChipsElement, ComboboxChipsProps>(({
    className,
    children,
    getRemoveLabel = defaultGetRemoveLabel,
    ...props
}, forwardedRef) => {
    const { rootClass } = useContext(ComboboxRootContext);
    const { selectedValues, selectedLabels, removeValue, refs, itemValues } = useContext(ComboboxPrimitiveContext);
    const removeButtonsRef = React.useRef<Array<HTMLButtonElement | null>>([]);
    const removedIndexRef = React.useRef<number | null>(null);

    // Removing a chip takes its focused button with it, which would leave focus on the page body.
    const count = selectedValues?.length ?? 0;
    useLayoutEffect(() => {
        const removedIndex = removedIndexRef.current;
        removedIndexRef.current = null;
        if (removedIndex === null) return;
        const reference = refs.reference.current as HTMLElement | null;
        const active = reference?.ownerDocument.activeElement;
        if (active && active !== active.ownerDocument.body) return;
        (removeButtonsRef.current[Math.min(removedIndex, count - 1)] ?? reference)?.focus();
    }, [count, refs]);

    const removeAt = React.useCallback((index: number, event?: Event) => {
        const value = selectedValues[index];
        if (value === undefined) return;
        removedIndexRef.current = index;
        removeValue(value, event);
    }, [selectedValues, removeValue]);
    const chipsContext = React.useMemo(() => ({ getRemoveLabel, removeButtonsRef, removeAt }), [getRemoveLabel, removeAt]);

    if (!selectedValues?.length) return null;

    const renderChip = (value: string, index: number) => {
        const label = selectedLabels[index] ?? value;
        if (typeof children !== 'function') {
            return <ComboboxChip><span>{label}</span><ComboboxChipRemove /></ComboboxChip>;
        }
        const chip = children({ value: itemValues.valueOf(value), label, remove: () => removeAt(index) });
        return isChipPart(chip) ? chip : <ComboboxChip>{chip ?? false}</ComboboxChip>;
    };
    // Your own chips, rather than one per value from here.
    const ownChips = children !== undefined && typeof children !== 'function';

    return (
        <ComboboxChipsContext.Provider value={chipsContext}>
            <div
                ref={forwardedRef}
                role="list"
                className={clsx(rootClass ? `${rootClass}-chips` : undefined, className) || undefined}
                data-slot="combobox-chips"
                {...props}
            >
                {ownChips ? children as React.ReactNode : selectedValues.map((value, index) => (
                    <ComboboxChipContext.Provider key={value} value={{ valueKey: value, index, label: selectedLabels[index] ?? value }}>
                        {renderChip(value, index)}
                    </ComboboxChipContext.Provider>
                ))}
            </div>
        </ComboboxChipsContext.Provider>
    );
});

ComboboxChips.displayName = 'ComboboxChips';

export default ComboboxChips;
