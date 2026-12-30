'use client';
import React, { useContext } from 'react';
import { ComboboxPrimitiveContext } from '../contexts/ComboboxPrimitiveContext';
import Floater from '../../Floater';
import Primitive from '../../Primitive';
import composeEventHandlers from '~/core/hooks/composeEventHandlers';
import { COMBOBOX_VALUE_PART } from './ComboboxPrimitiveValue';
import { stateData } from '~/core/utils/stateAttributes';

// True when a Value part sits anywhere in the trigger's children.
const containsValuePart = (node: React.ReactNode): boolean => React.Children.toArray(node).some((child) => {
    if (!React.isValidElement(child)) return false;
    if ((child.type as unknown as Record<string, unknown>)?.[COMBOBOX_VALUE_PART]) return true;
    return containsValuePart((child.props as { children?: React.ReactNode }).children);
});

export type ComboboxPrimitiveTriggerProps = {
    children?: React.ReactNode;
    className?: string;
    disabled?: boolean;
    /**
     * Custom display for the selected value. With `multiple`, it receives the
     * arrays of values and labels instead.
     */
    renderValue?: (value: string & string[], label: string & string[]) => React.ReactNode;
    /**
     * Always show the children as they are. By default the selected label takes their place, unless
     * there is a Value part among them that isn't inside another component.
     */
    keepChildren?: boolean;
    [key: string]: any;
};

const ComboboxPrimitiveTrigger = React.forwardRef<
    React.ElementRef<typeof Primitive.button>,
    ComboboxPrimitiveTriggerProps & React.ComponentPropsWithoutRef<typeof Primitive.button>
>(({ children, className, disabled, asChild, onClick, renderValue, keepChildren = false, 'aria-disabled': ariaDisabled, 'data-placeholder': dataPlaceholder, ...props }, forwardedRef) => {
    const { isOpen, selectedLabel, selectedValue, refs, getReferenceProps, disabled: rootDisabled, multiple, selectedValues, selectedLabels, readOnly, itemValues, usesVirtualFocus } = useContext(ComboboxPrimitiveContext);
    const isDisabled = Boolean(disabled || rootDisabled);

    const handleClick = composeEventHandlers(onClick);
    const hasSelectedValue = multiple ? selectedValues.length > 0 : Boolean(selectedLabel || selectedValue);
    const renderedValue = !hasSelectedValue
        ? undefined
        : multiple
            ? (renderValue as ((value: unknown[], label: string[]) => React.ReactNode) | undefined)?.(selectedValues.map(itemValues.valueOf), selectedLabels) ?? selectedLabels.join(', ')
            : (renderValue as ((value: unknown, label: string) => React.ReactNode) | undefined)?.(itemValues.valueOf(selectedValue), selectedLabel || selectedValue);

    return (
        <Primitive.button
            type={asChild ? undefined : 'button'}
            className={className}
            aria-expanded={isOpen}
            {...stateData(isOpen ? 'open' : 'closed')}
            aria-disabled={isDisabled ? true : ariaDisabled}
            disabled={isDisabled ? true : undefined}
            data-disabled={isDisabled ? '' : undefined}
            aria-readonly={readOnly || undefined}
            data-readonly={readOnly ? '' : undefined}
            // Placeholder styling applies whenever no value is selected unless the consumer says otherwise.
            data-placeholder={dataPlaceholder ?? (hasSelectedValue ? undefined : '')}
            ref={Floater.useMergeRefs([refs.setReference, forwardedRef])}
            role='combobox'
            asChild={asChild}
            {...getReferenceProps({
                ...props,
                onClick: handleClick,
                disabled: isDisabled
            })}
            // Focus is in the search input or the list then, which point at the option themselves.
            {...(usesVirtualFocus && { 'aria-activedescendant': undefined })}
        >
            {/* A Value part renders the label itself, so the trigger keeps its own children. */}
            {keepChildren || containsValuePart(children) ? children : renderedValue ?? (selectedLabel || selectedValue || children)}
        </Primitive.button>
    );
});

ComboboxPrimitiveTrigger.displayName = 'ComboboxPrimitiveTrigger';

export default ComboboxPrimitiveTrigger;
