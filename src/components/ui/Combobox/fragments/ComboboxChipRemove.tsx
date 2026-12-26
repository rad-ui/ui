'use client';
import React, { useContext } from 'react';
import clsx from 'clsx';
import { X } from 'lucide-react';
import Primitive from '~/core/primitives/Primitive';
import composeEventHandlers from '~/core/hooks/composeEventHandlers';
import { mergeRefs } from '~/core/utils/mergeRefs';
import { KEYBOARD_KEYS } from '~/core/utils/keyboard';
import { ComboboxPrimitiveContext } from '~/core/primitives/Combobox/contexts/ComboboxPrimitiveContext';
import { ComboboxRootContext } from '../contexts/ComboboxRootContext';
import { ComboboxChipContext, ComboboxChipsContext } from '../contexts/ComboboxChipsContext';

export type ComboboxChipRemoveProps = React.ComponentPropsWithoutRef<typeof Primitive.button>;

/**
 * Deselects its chip's value. ArrowLeft and ArrowRight move to the neighbouring chips' buttons;
 * Backspace and Delete remove the chip too. Named "Remove <label>" unless given an `aria-label`.
 */
const ComboboxChipRemove = React.forwardRef<HTMLButtonElement, ComboboxChipRemoveProps>(({ className, children, disabled: disabledProp, onClick, onKeyDown, ...props }, forwardedRef) => {
    const { rootClass } = useContext(ComboboxRootContext);
    const { disabled, readOnly, dir } = useContext(ComboboxPrimitiveContext);
    const chips = useContext(ComboboxChipsContext);
    const chip = useContext(ComboboxChipContext);
    const index = chip?.index ?? -1;
    const buttonsRef = chips?.removeButtonsRef;
    const register = React.useCallback((node: HTMLButtonElement | null) => {
        if (buttonsRef && index !== -1) buttonsRef.current[index] = node;
    }, [buttonsRef, index]);
    const ref = React.useMemo(() => mergeRefs(register, forwardedRef), [register, forwardedRef]);

    if (!chips || !chip) {
        console.warn('Combobox.ChipRemove must be rendered inside a Combobox.Chip in Combobox.Chips.');
        return null;
    }

    const handleKeyDown = (event: React.KeyboardEvent) => {
        if (event.key === 'Backspace' || event.key === 'Delete') {
            event.preventDefault();
            chips.removeAt(index, event.nativeEvent);
        } else if (event.key === KEYBOARD_KEYS.ARROW_LEFT || event.key === KEYBOARD_KEYS.ARROW_RIGHT) {
            const forward = (event.key === KEYBOARD_KEYS.ARROW_RIGHT) !== (dir === 'rtl');
            const next = chips.removeButtonsRef.current[index + (forward ? 1 : -1)];
            if (!next) return;
            event.preventDefault();
            next.focus();
        }
    };

    return (
        <Primitive.button
            ref={ref}
            type="button"
            className={clsx(rootClass ? `${rootClass}-chip-remove` : undefined, className) || undefined}
            aria-label={chips.getRemoveLabel(chip.label)}
            disabled={disabledProp || disabled || readOnly || undefined}
            data-slot="combobox-chip-remove"
            {...props}
            onClick={composeEventHandlers(onClick, (event) => chips.removeAt(index, event.nativeEvent))}
            onKeyDown={composeEventHandlers(onKeyDown, handleKeyDown)}
        >
            {children ?? <X width={12} height={12} aria-hidden="true" />}
        </Primitive.button>
    );
});

ComboboxChipRemove.displayName = 'ComboboxChipRemove';

export default ComboboxChipRemove;
