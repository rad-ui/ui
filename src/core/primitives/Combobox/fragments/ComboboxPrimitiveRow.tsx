'use client';
import React, { useContext } from 'react';
import Primitive from '../../Primitive';
import { ComboboxPrimitiveContext } from '../contexts/ComboboxPrimitiveContext';
import { ComboboxRowContext } from '../contexts/ComboboxRowContext';

export type ComboboxPrimitiveRowProps = React.ComponentPropsWithoutRef<typeof Primitive.div> & {
    /** Position of the row when the list is `virtualized`, so assistive technology can tell where it is. */
    index?: number;
};

/** A row of options in a `grid` list. It hides while none of its options match the typed text. */
const ComboboxPrimitiveRow = React.forwardRef<HTMLDivElement, ComboboxPrimitiveRowProps>(({ index, style, ...props }, ref) => {
    const { search, virtualItems } = useContext(ComboboxPrimitiveContext);
    const rowId = React.useId();
    const [visibleItems, setVisibleItems] = React.useState<ReadonlySet<string>>(new Set());
    const registerItem = React.useCallback((id: string, isVisible: boolean) => {
        const update = (add: boolean) => setVisibleItems((previous) => {
            if (previous.has(id) === add) return previous;
            const next = new Set(previous);
            if (add) next.add(id);
            else next.delete(id);
            return next;
        });
        update(isVisible);
        return () => update(false);
    }, []);
    const contextValue = React.useMemo(() => ({ rowId, registerItem }), [rowId, registerItem]);
    const isHidden = search !== '' && !virtualItems && visibleItems.size === 0;

    return (
        <ComboboxRowContext.Provider value={contextValue}>
            <Primitive.div
                ref={ref}
                role="row"
                aria-rowindex={index === undefined ? undefined : index + 1}
                {...props}
                style={{ display: isHidden ? 'none' : undefined, ...style }}
            />
        </ComboboxRowContext.Provider>
    );
});

ComboboxPrimitiveRow.displayName = 'ComboboxPrimitiveRow';

export default ComboboxPrimitiveRow;
