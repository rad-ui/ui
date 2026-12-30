import React from 'react';
import clsx from 'clsx';
import { useComponentClass } from '~/components/ui/Theme/useComponentClass';
import useControllableState from '~/core/hooks/useControllableState';

import RovingFocusGroup from '~/core/utils/RovingFocusGroup';
import Primitive from '~/core/primitives/Primitive';

import { ToggleContext } from '../contexts/toggleContext';
import { ValueChangeDetails } from '~/core/utils/changeDetails';
import { useDirection } from '~/core/hooks/useDirection';

type ToggleGroupRootElement = React.ElementRef<'div'>;
export type ToggleGroupRootProps = React.ComponentPropsWithoutRef<'div'> & {
    /** Selection mode - 'single' allows only one item to be selected, 'multiple' allows many */
    type?: 'single' | 'multiple';
    /** Same as `type="multiple"` when true. */
    multiple?: boolean;
    /** Additional CSS class names to apply */
    className?: string;
    /** Whether focus should loop from last to first and vice versa */
    loop?: boolean;
    /** Orientation of the toggle group - affects keyboard navigation */
    orientation?: 'horizontal' | 'vertical';
    /** Custom root class name to override default styling */
    customRootClass?: string;
    /** Current value or values for the toggle group (controlled mode) */
    value?: any;
    /** Initial value or values for the toggle group (uncontrolled mode) */
    defaultValue?: any;
    /** Called with the new value; a two-parameter handler also gets details (`reason`, `event`, `cancel()`). */
    onValueChange?: (value: any, details: ValueChangeDetails) => void;
    /** Accent color for the toggle group */
    color?: string;
    /** Look of the group; sets `data-variant`. `'soft'` draws a padded track with the pressed item as a raised pill (a view switcher). */
    variant?: string;
    /** Size of the items; sets `data-size`. The default theme has `'small'` for dense toolbars. */
    size?: string;
    /** Whether the toggle group is disabled */
    disabled?: boolean;
    /** Text direction */
    dir?: 'ltr' | 'rtl';
    /** Whether to enable roving focus */
    rovingFocus?: boolean;
    /** Whether to render as a child element instead of a div */
    asChild?: boolean;
    /** Child elements */
    children?: React.ReactNode;
}

const COMPONENT_NAME = 'ToggleGroup';

const ToggleGroupRoot = React.forwardRef<ToggleGroupRootElement, ToggleGroupRootProps>(({
    type: typeProp,
    multiple,
    className = '',
    loop = true,
    orientation = 'horizontal',
    customRootClass = '',
    value,
    defaultValue = [],
    onValueChange,
    color = '',
    variant,
    size,
    disabled = false,
    dir: dirProp,
    rovingFocus = true,
    asChild = false,
    children,
    ...props
}, ref) => {
    const type = typeProp ?? (multiple ? 'multiple' : 'single');
    const rootClass = useComponentClass(customRootClass, COMPONENT_NAME);
    const dir = useDirection(dirProp) ?? 'ltr';

    // Use controllable state for value management
    const [activeToggles, setActiveToggles] = useControllableState(
        value,
        defaultValue,
        onValueChange
    );

    const sendValues = {
        activeToggles,
        setActiveToggles,
        type,
        rootClass,
        disabled,
        orientation
    };

    const data_attributes: Record<string, string> = {};

    if (color) {
        data_attributes['data-color'] = color;
    }

    if (disabled) {
        data_attributes['data-disabled'] = '';
    }

    data_attributes['data-orientation'] = orientation as any;
    if (variant) data_attributes['data-variant'] = variant;
    if (size) data_attributes['data-size'] = size;

    // If rovingFocus is disabled, render without RovingFocusGroup
    if (!rovingFocus) {
        return (
            <ToggleContext.Provider value={sendValues}>
                <Primitive.div
                    ref={ref}
                    className={clsx(rootClass, className)}
                    {...data_attributes}
                    dir={dir}
                    asChild={asChild}
                    {...props}
                >
                    {children}
                </Primitive.div>
            </ToggleContext.Provider>
        );
    }

    return (
        <ToggleContext.Provider value={sendValues}>
            <RovingFocusGroup.Root
                loop={loop}
                orientation={orientation}
                dir={dir}
            >
                <RovingFocusGroup.Group
                    {...data_attributes}
                    {...props}
                >
                    {/* With asChild the consumer's single child element becomes the group container. */}
                    <Primitive.div ref={ref} className={clsx(rootClass, className)} asChild={asChild}>
                        {children}
                    </Primitive.div>
                </RovingFocusGroup.Group>
            </RovingFocusGroup.Root>
        </ToggleContext.Provider>
    );
});

ToggleGroupRoot.displayName = COMPONENT_NAME;

export default ToggleGroupRoot;
