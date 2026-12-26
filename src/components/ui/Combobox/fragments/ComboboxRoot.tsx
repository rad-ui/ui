import clsx from 'clsx';
import React from 'react';
import ComboboxPrimitive from '~/core/primitives/Combobox/ComboboxPrimitive';
import { useComponentClass } from '~/components/ui/Theme/useComponentClass';
import { ComboboxRootContext } from '../contexts/ComboboxRootContext';
import type { ListRootComponent } from '~/core/primitives/Combobox/utils/genericTypes';

const COMPONENT_NAME = 'Combobox';

type ComboboxRootElement = React.ElementRef<typeof ComboboxPrimitive.Root>;
export type ComboboxRootProps = React.ComponentPropsWithoutRef<typeof ComboboxPrimitive.Root> & {
    customRootClass?: string;
};

const ComboboxRootImpl = React.forwardRef<ComboboxRootElement, ComboboxRootProps>(
    ({ customRootClass, children, className, sideOffset = 4, ...props }, forwardedRef) => {
        const rootClass = useComponentClass(customRootClass, COMPONENT_NAME);

        return (
            <ComboboxRootContext.Provider value={{ rootClass }}>
                <ComboboxPrimitive.Root
                    className={clsx(rootClass ? `${rootClass}-root` : undefined, className) || undefined}
                    sideOffset={sideOffset}
                    ref={forwardedRef}
                    {...props}
                >
                    {children}
                </ComboboxPrimitive.Root>
            </ComboboxRootContext.Provider>

        );
    }
);

ComboboxRootImpl.displayName = 'ComboboxRoot';

/** Option values can be strings, or any type with `itemToStringValue` and `itemToStringLabel`. */
const ComboboxRoot = ComboboxRootImpl as unknown as ListRootComponent<ComboboxRootProps, ComboboxRootElement>;

export default ComboboxRoot;
