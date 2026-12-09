import React, { forwardRef, ElementRef, ComponentPropsWithoutRef } from 'react';
import clsx from 'clsx';
import CheckboxGroupPrimitive from '~/core/primitives/CheckboxGroup/CheckboxGroupPrimitive';
import CheckboxGroupRootContext from '../context/CheckboxGroupRootContext';
import { useFieldItemControlProps } from '~/components/ui/Field/contexts/FieldContext';

export type CheckboxGroupTriggerElement = ElementRef<typeof CheckboxGroupPrimitive.Trigger>;
export type CheckboxGroupTriggerProps = {
    value?: string;
} & ComponentPropsWithoutRef<typeof CheckboxGroupPrimitive.Trigger>;

const CheckboxGroupTrigger = forwardRef<CheckboxGroupTriggerElement, CheckboxGroupTriggerProps>((triggerProps, ref) => {
    const { children, className = '', value, ...props } = useFieldItemControlProps(triggerProps);
    const { rootClass } = React.useContext(CheckboxGroupRootContext);

    return (
        <CheckboxGroupPrimitive.Trigger ref={ref} className={clsx(rootClass && `${rootClass}-trigger`, className)} value={value} data-slot="checkbox-group-trigger" {...props}>
            <CheckboxGroupPrimitive.Content>
                {children}
            </CheckboxGroupPrimitive.Content>
        </CheckboxGroupPrimitive.Trigger>
    );
});

CheckboxGroupTrigger.displayName = 'CheckboxGroupTrigger';

export default CheckboxGroupTrigger;
