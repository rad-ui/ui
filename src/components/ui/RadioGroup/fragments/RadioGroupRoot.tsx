import React from 'react';
import RadioGroupPrimitive, { RadioGroupPrimitiveProps } from '~/core/primitives/RadioGroup/RadioGroupPrimitive';

import clsx from 'clsx';
import { useComponentClass } from '~/components/ui/Theme/useComponentClass';

import { RadioGroupContext } from '../context/RadioGroupContext';
import { useFieldGroup } from '~/components/ui/Field/contexts/FieldContext';
import { useMergeRefs } from '@floating-ui/react';

import { createDataAttributes, composeAttributes, createDataAccentColorAttribute } from '~/core/hooks/createDataAttribute';
import { callWithDetails, ValueChangeDetails } from '~/core/utils/changeDetails';

const COMPONENT_NAME = 'RadioGroup';

export type RadioGroupRootElement = React.ElementRef<typeof RadioGroupPrimitive.Root>;

export type RadioGroupRootProps = {
    children?: React.ReactNode;
    className?: string;
    customRootClass?: string;
    variant?: string;
    size?: string;
    color?: string;

} & RadioGroupPrimitiveProps.Root;

const RadioGroupRoot = React.forwardRef<RadioGroupRootElement, RadioGroupRootProps>(
    ({ children, className = '', customRootClass = '', variant = '', size = '', color = '', onValueChange, ...rootProps }, ref) => {
        // Mirror the value (kept by the primitive) so a surrounding Field can track and validate it.
        const [uncontrolledValue, setUncontrolledValue] = React.useState(rootProps.defaultValue ?? '');
        const currentValue = rootProps.value ?? uncontrolledValue;
        const handleValueChange = React.useCallback((next: string, details: ValueChangeDetails) => {
            callWithDetails(onValueChange, next, details);
            if (!details.isCanceled) setUncontrolledValue(next);
        }, [onValueChange]);
        const { groupProps: props, rootRef, validationInput } = useFieldGroup(rootProps, currentValue);
        const mergedRef = useMergeRefs([ref, rootRef]);
        const rootClass = useComponentClass(customRootClass, COMPONENT_NAME);
        const dataAttributes = createDataAttributes('radio-group', { variant, size });

        const accentAttributes = createDataAccentColorAttribute(color);
        const composedAttributes = composeAttributes(dataAttributes, accentAttributes, {
            'data-slot': 'radio-group-root'
        });

        return <RadioGroupContext.Provider value={{ rootClass }}>
            <RadioGroupPrimitive.Root ref={mergedRef} className={clsx(rootClass && `${rootClass}-root`, className)} {...composedAttributes} {...props} onValueChange={handleValueChange}> {children}{validationInput}</RadioGroupPrimitive.Root>
        </RadioGroupContext.Provider>;
    }
);

RadioGroupRoot.displayName = 'RadioGroupRoot';

export default RadioGroupRoot;
