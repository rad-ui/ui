'use client';
import React, { useContext } from 'react';
import ComboboxPrimitive from '~/core/primitives/Combobox/ComboboxPrimitive';
import clsx from 'clsx';

import { ComboboxRootContext } from '../contexts/ComboboxRootContext';
import type { ListTriggerComponent } from '~/core/primitives/Combobox/utils/genericTypes';

type ComboboxTriggerElement = React.ElementRef<typeof ComboboxPrimitive.Trigger>;
type ComboboxTriggerBaseProps = Omit<React.ComponentPropsWithoutRef<'button'>, 'placeholder'> & {
    customRootClass?: string;
    placeholder?: boolean;
    [key: string]: any;
};
export type ComboboxTriggerProps = ComboboxTriggerBaseProps & {
    /** Custom display for the selected value. With `multiple`, it receives the arrays of values and labels. */
    renderValue?: (value: string & string[], label: string & string[]) => React.ReactNode;
};

const ComboboxTrigger = React.forwardRef<ComboboxTriggerElement, ComboboxTriggerProps>(({ customRootClass, children, disabled, placeholder, className, ...props }, forwardedRef) => {
    const { rootClass } = useContext(ComboboxRootContext);
    const mergedClassName = clsx(rootClass ? `${rootClass}-trigger` : undefined, className) || undefined;

    return (
        <ComboboxPrimitive.Trigger
            className={mergedClassName}
            aria-disabled={disabled ? 'true' : undefined}
            data-placeholder={placeholder ? '' : undefined}
            disabled={disabled}
            ref={forwardedRef}
            {...props}
        >
            {children}
        </ComboboxPrimitive.Trigger>
    );
}) as unknown as ListTriggerComponent<ComboboxTriggerBaseProps, ComboboxTriggerProps, ComboboxTriggerElement>;

ComboboxTrigger.displayName = 'ComboboxTrigger';

export default ComboboxTrigger;
