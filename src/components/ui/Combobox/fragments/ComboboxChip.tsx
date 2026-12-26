'use client';
import React, { useContext } from 'react';
import clsx from 'clsx';
import Primitive from '~/core/primitives/Primitive';
import { ComboboxPrimitiveContext } from '~/core/primitives/Combobox/contexts/ComboboxPrimitiveContext';
import { ComboboxRootContext } from '../contexts/ComboboxRootContext';
import { ComboboxChipContext } from '../contexts/ComboboxChipsContext';

export type ComboboxChipProps = Omit<React.ComponentPropsWithoutRef<typeof Primitive.span>, 'children'> & {
    /** The selected value this chip stands for. Not needed in the function passed to Chips. */
    value?: any;
    /** Defaults to the value's label. */
    children?: React.ReactNode;
};

/** One selected value. Place it inside Combobox.Chips, with a ChipRemove inside it. */
const ComboboxChip = React.forwardRef<HTMLSpanElement, ComboboxChipProps>(({ value, className, children, ...props }, ref) => {
    const { rootClass } = useContext(ComboboxRootContext);
    const { itemValues, selectedValues, selectedLabels, disabled, readOnly } = useContext(ComboboxPrimitiveContext);
    const current = useContext(ComboboxChipContext);
    const valueKey = value === undefined ? current?.valueKey : itemValues.keyOf(value);
    const index = valueKey === undefined ? -1 : selectedValues.indexOf(valueKey);
    const label = selectedLabels[index] ?? valueKey ?? '';
    const context = React.useMemo(() => ({ valueKey: valueKey ?? '', index, label }), [valueKey, index, label]);
    // A chip outlives its value for a moment when the consumer renders from its own state.
    if (valueKey === undefined || index === -1) return null;

    return (
        <ComboboxChipContext.Provider value={context}>
            <Primitive.span
                ref={ref}
                role="listitem"
                className={clsx(rootClass ? `${rootClass}-chip` : undefined, className) || undefined}
                data-slot="combobox-chip"
                data-value={valueKey}
                data-disabled={disabled ? '' : undefined}
                data-readonly={readOnly ? '' : undefined}
                {...props}
            >
                {children ?? <span>{label}</span>}
            </Primitive.span>
        </ComboboxChipContext.Provider>
    );
});

ComboboxChip.displayName = 'ComboboxChip';

export default ComboboxChip;
