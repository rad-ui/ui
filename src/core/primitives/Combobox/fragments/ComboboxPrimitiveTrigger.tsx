'use client';
import React, { useContext } from 'react';
import { ComboboxPrimitiveContext } from '../contexts/ComboboxPrimitiveContext';
import Floater from '../../Floater';
import Primitive from '../../Primitive';
import composeEventHandlers from '~/core/hooks/composeEventHandlers';
import useLayoutEffect from '~/core/hooks/useLayoutEffect';
import { COMBOBOX_VALUE_PART, ComboboxTriggerValueContext } from './ComboboxPrimitiveValue';
import { stateData } from '~/core/utils/stateAttributes';

// True when a Value part sits anywhere in the trigger's children.
const containsValuePart = (node: React.ReactNode): boolean => React.Children.toArray(node).some((child) => {
    if (!React.isValidElement(child)) return false;
    if ((child.type as unknown as Record<string, unknown>)?.[COMBOBOX_VALUE_PART]) return true;
    return containsValuePart((child.props as { children?: React.ReactNode }).children);
});

// True when there is a component whose output can't be read from here: it may render a Value part.
const containsComponent = (node: React.ReactNode): boolean => React.Children.toArray(node).some((child) => {
    if (!React.isValidElement(child)) return false;
    if (typeof child.type === 'function' || typeof child.type === 'object') return true;
    return containsComponent((child.props as { children?: React.ReactNode }).children);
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
    [key: string]: any;
};

const ComboboxPrimitiveTrigger = React.forwardRef<
    React.ElementRef<typeof Primitive.button>,
    ComboboxPrimitiveTriggerProps & React.ComponentPropsWithoutRef<typeof Primitive.button>
>(({ children, className, disabled, asChild, onClick, renderValue, 'aria-disabled': ariaDisabled, 'data-placeholder': dataPlaceholder, ...props }, forwardedRef) => {
    const { isOpen, selectedLabel, selectedValue, refs, getReferenceProps, disabled: rootDisabled, multiple, selectedValues, selectedLabels, readOnly } = useContext(ComboboxPrimitiveContext);
    const isDisabled = Boolean(disabled || rootDisabled);

    const handleClick = composeEventHandlers(onClick);
    const hasSelectedValue = multiple ? selectedValues.length > 0 : Boolean(selectedLabel || selectedValue);
    const renderedValue = !hasSelectedValue
        ? undefined
        : multiple
            ? (renderValue as ((value: string[], label: string[]) => React.ReactNode) | undefined)?.(selectedValues, selectedLabels) ?? selectedLabels.join(', ')
            : (renderValue as ((value: string, label: string) => React.ReactNode) | undefined)?.(selectedValue, selectedLabel || selectedValue);

    // A Value part inside your own component is only known once that component has rendered.
    const hasValuePart = containsValuePart(children);
    const mayHaveValuePart = !hasValuePart && containsComponent(children);
    const valueAnnouncedRef = React.useRef(false);
    const announceValue = React.useCallback(() => { valueAnnouncedRef.current = true; }, []);
    const [hasNoValuePart, setHasNoValuePart] = React.useState(false);
    useLayoutEffect(() => {
        // Effects of the children ran first.
        if (mayHaveValuePart && !valueAnnouncedRef.current) setHasNoValuePart(true);
    }, [mayHaveValuePart]);
    const keepsChildren = hasValuePart || (mayHaveValuePart && !hasNoValuePart);

    return (
        <ComboboxTriggerValueContext.Provider value={announceValue}>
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
            >
                {/* A Value part renders the label itself, so the trigger keeps its own children. */}
                {keepsChildren ? children : renderedValue ?? (selectedLabel || selectedValue || children)}
            </Primitive.button>
        </ComboboxTriggerValueContext.Provider>
    );
});

ComboboxPrimitiveTrigger.displayName = 'ComboboxPrimitiveTrigger';

export default ComboboxPrimitiveTrigger;
