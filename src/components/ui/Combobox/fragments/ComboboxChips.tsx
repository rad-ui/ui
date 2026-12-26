'use client';
import React, { useContext } from 'react';
import clsx from 'clsx';
import { X } from 'lucide-react';
import { ComboboxPrimitiveContext } from '~/core/primitives/Combobox/contexts/ComboboxPrimitiveContext';
import { ComboboxRootContext } from '../contexts/ComboboxRootContext';
import useLayoutEffect from '~/core/hooks/useLayoutEffect';
import { KEYBOARD_KEYS } from '~/core/utils/keyboard';

export type ComboboxChip = {
    value: any;
    label: string;
    /** Deselects this value. */
    remove: () => void;
};

type ComboboxChipsElement = React.ElementRef<'div'>;
export type ComboboxChipsProps = Omit<React.ComponentPropsWithoutRef<'div'>, 'children'> & {
    /** Custom chip rendering. Defaults to the label and a remove button. */
    children?: (chip: ComboboxChip) => React.ReactNode;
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
const ComboboxChips = React.forwardRef<ComboboxChipsElement, ComboboxChipsProps>(({
    className,
    children,
    getRemoveLabel = (label) => `Remove ${label}`,
    ...props
}, forwardedRef) => {
    const { rootClass } = useContext(ComboboxRootContext);
    const { selectedValues, selectedLabels, removeValue, disabled, readOnly, refs, dir, itemValues } = useContext(ComboboxPrimitiveContext);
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

    if (!selectedValues?.length) return null;

    return (
        <div
            ref={forwardedRef}
            role="list"
            className={clsx(rootClass ? `${rootClass}-chips` : undefined, className) || undefined}
            data-slot="combobox-chips"
            {...props}
        >
            {selectedValues.map((value, index) => {
                const label = selectedLabels[index] ?? value;
                const remove = (event?: Event) => {
                    removedIndexRef.current = index;
                    removeValue(value, event);
                };
                const handleKeyDown = (event: React.KeyboardEvent) => {
                    if (event.key === 'Backspace' || event.key === 'Delete') {
                        event.preventDefault();
                        remove(event.nativeEvent);
                    } else if (event.key === KEYBOARD_KEYS.ARROW_LEFT || event.key === KEYBOARD_KEYS.ARROW_RIGHT) {
                        const forward = (event.key === KEYBOARD_KEYS.ARROW_RIGHT) !== (dir === 'rtl');
                        const next = removeButtonsRef.current[index + (forward ? 1 : -1)];
                        if (!next) return;
                        event.preventDefault();
                        next.focus();
                    }
                };
                return (
                    <span
                        key={value}
                        role="listitem"
                        className={clsx(rootClass ? `${rootClass}-chip` : undefined) || undefined}
                        data-slot="combobox-chip"
                        data-value={value}
                    >
                        {children ? children({ value: itemValues.valueOf(value), label, remove: () => remove() }) : (
                            <>
                                <span>{label}</span>
                                <button
                                    ref={(node) => { removeButtonsRef.current[index] = node; }}
                                    type="button"
                                    className={clsx(rootClass ? `${rootClass}-chip-remove` : undefined) || undefined}
                                    aria-label={getRemoveLabel(label)}
                                    disabled={disabled || readOnly || undefined}
                                    onClick={(event) => remove(event.nativeEvent)}
                                    onKeyDown={handleKeyDown}
                                    data-slot="combobox-chip-remove"
                                >
                                    <X width={12} height={12} aria-hidden="true" />
                                </button>
                            </>
                        )}
                    </span>
                );
            })}
        </div>
    );
});

ComboboxChips.displayName = 'ComboboxChips';

export default ComboboxChips;
