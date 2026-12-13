'use client';
import React, { useContext, forwardRef, ElementRef, ComponentPropsWithoutRef } from 'react';
import clsx from 'clsx';
import NumberFieldContext from '../contexts/NumberFieldContext';
import Primitive from '~/core/primitives/Primitive';

export type NumberFieldGroupElement = ElementRef<typeof Primitive.div>;
export type NumberFieldGroupProps = ComponentPropsWithoutRef<typeof Primitive.div>;

/**
 * Groups the input with the increment and decrement buttons, so they can be
 * styled as one control (a shared border, a focus ring around all three).
 */
const NumberFieldGroup = forwardRef<NumberFieldGroupElement, NumberFieldGroupProps>(({ className, ...props }, ref) => {
    const context = useContext(NumberFieldContext);
    if (!context) {
        console.error('NumberFieldGroup must be used within a NumberField');
        return null;
    }
    const { rootClass, disabled, readOnly, required, invalid, scrubbing, fieldStateAttributes } = context;

    return (
        <Primitive.div
            ref={ref}
            role="group"
            className={clsx(rootClass && `${rootClass}-group`, className)}
            {...fieldStateAttributes}
            {...props}
            data-slot="number-field-group"
            data-disabled={disabled ? '' : undefined}
            data-readonly={readOnly ? '' : undefined}
            data-required={required ? '' : undefined}
            data-invalid={invalid ? '' : undefined}
            data-scrubbing={scrubbing ? '' : undefined}
        />
    );
});

NumberFieldGroup.displayName = 'NumberFieldGroup';

export default NumberFieldGroup;
