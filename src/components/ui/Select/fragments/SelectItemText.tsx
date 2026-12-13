'use client';
import React, { useContext } from 'react';
import clsx from 'clsx';
import { SelectRootContext } from '../contexts/SelectRootContext';
import { markAsComboboxItemTextPart } from '~/core/primitives/Combobox/utils/itemLabels';

export type SelectItemTextProps = React.ComponentPropsWithoutRef<'span'>;

/**
 * The text of a Select.Item. When an item has one, only this text is its label:
 * the trigger shows it once selected and typeahead matches it, so the item can
 * hold other content (a description, a badge) that stays out of the label.
 */
const SelectItemText = React.forwardRef<HTMLSpanElement, SelectItemTextProps>(({ className, ...props }, ref) => {
    const { rootClass } = useContext(SelectRootContext);
    return (
        <span
            ref={ref}
            className={clsx(rootClass && `${rootClass}-text`, className) || undefined}
            data-slot="select-item-text"
            {...props}
        />
    );
});

SelectItemText.displayName = 'SelectItemText';
markAsComboboxItemTextPart(SelectItemText);

export default SelectItemText;
