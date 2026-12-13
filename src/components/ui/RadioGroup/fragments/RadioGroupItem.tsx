import React, { useContext } from 'react';
import RadioGroupPrimitive, { RadioGroupPrimitiveProps } from '~/core/primitives/RadioGroup/RadioGroupPrimitive';
import { RadioGroupContext } from '../context/RadioGroupContext';
import clsx from 'clsx';
import { useFieldItemControlProps } from '~/components/ui/Field/contexts/FieldContext';

export type RadioGroupItemElement = React.ElementRef<typeof RadioGroupPrimitive.Item>;

export type RadioGroupItemProps = {
    children?: React.ReactNode;
    className?: string;
    value: string;
} & RadioGroupPrimitiveProps.Item;

const RadioGroupItem = React.forwardRef<RadioGroupItemElement, RadioGroupItemProps>(
    (itemProps, ref) => {
        const { children, className = '', value, ...props } = useFieldItemControlProps(itemProps);
        const { rootClass } = useContext(RadioGroupContext);
        return (
            <RadioGroupPrimitive.Item
                ref={ref}
                className={clsx(rootClass && `${rootClass}-item`, className)}
                value={value}
                data-slot="radio-group-item"
                {...props}
            >
                {children}
            </RadioGroupPrimitive.Item>
        );
    }
);

RadioGroupItem.displayName = 'RadioGroupItem';

export default RadioGroupItem;
