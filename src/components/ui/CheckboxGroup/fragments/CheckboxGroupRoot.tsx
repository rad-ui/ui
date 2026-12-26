import React, { forwardRef, ElementRef, ComponentPropsWithoutRef } from 'react';
import CheckboxGroupPrimitive from '~/core/primitives/CheckboxGroup/CheckboxGroupPrimitive';
import CheckboxGroupRootContext from '../context/CheckboxGroupRootContext';
import { useComponentClass } from '~/components/ui/Theme/useComponentClass';
import clsx from 'clsx';
import { useFieldGroup } from '~/components/ui/Field/contexts/FieldContext';
import { useMergeRefs } from '@floating-ui/react';
import { createDataAttributes, composeAttributes, createDataAccentColorAttribute } from '~/core/hooks/createDataAttribute';
import { callWithDetails, ValueChangeDetails } from '~/core/utils/changeDetails';

const COMPONENT_NAME = 'CheckboxGroup';

export type CheckboxGroupRootElement = ElementRef<typeof CheckboxGroupPrimitive.Root>;
export type CheckboxGroupRootProps = {
    customRootClass?: string;
    color?: string;
    variant?: string;
    size?: string;
} & ComponentPropsWithoutRef<typeof CheckboxGroupPrimitive.Root>;

const CheckboxGroupRoot = forwardRef<CheckboxGroupRootElement, CheckboxGroupRootProps>(({ children, customRootClass = '', className = '', color = '', variant = '', size = '', onValueChange, ...rootProps }, ref) => {
    // Mirror the checked values (kept by the primitive) so a surrounding Field can track and validate them.
    const [uncontrolledValue, setUncontrolledValue] = React.useState<string[]>(rootProps.defaultValue ?? []);
    const currentValue = rootProps.value ?? uncontrolledValue;
    const handleValueChange = React.useCallback((next: string[], details: ValueChangeDetails) => {
        callWithDetails(onValueChange, next, details);
        if (!details.isCanceled) setUncontrolledValue(next);
    }, [onValueChange]);
    const { groupProps: props, rootRef, validationInput } = useFieldGroup(rootProps, currentValue);
    const mergedRef = useMergeRefs([ref, rootRef]);
    const rootClass = useComponentClass(customRootClass, COMPONENT_NAME);

    const dataAttributes = createDataAttributes('checkbox-group', { variant, size });
    const accentAttributes = createDataAccentColorAttribute(color);
    const composedAttributes = composeAttributes(dataAttributes, accentAttributes, {
        'data-slot': 'checkbox-group-root'
    });

    return (
        <CheckboxGroupRootContext.Provider value={{ rootClass }}>
            <CheckboxGroupPrimitive.Root ref={mergedRef} className={clsx(rootClass && `${rootClass}-root`, rootClass, className)} {...props} {...composedAttributes} onValueChange={handleValueChange}>
                {children}
                {validationInput}
            </CheckboxGroupPrimitive.Root>
        </CheckboxGroupRootContext.Provider>

    );
});

CheckboxGroupRoot.displayName = COMPONENT_NAME;

export default CheckboxGroupRoot;
