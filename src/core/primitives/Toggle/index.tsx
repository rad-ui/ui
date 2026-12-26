import React, { forwardRef, useState } from 'react';

import ButtonPrimitive from '~/core/primitives/Button';
import composeEventHandlers from '~/core/hooks/composeEventHandlers';
import { callWithDetails, createValueChangeDetails, ValueChangeDetails } from '~/core/utils/changeDetails';
import { isActivationKey } from '~/core/utils/keyboard';
import { stateData } from '~/core/utils/stateAttributes';

export type TogglePrimitiveElement = React.ElementRef<typeof ButtonPrimitive>;
export interface TogglePrimitiveProps extends React.ComponentPropsWithoutRef<typeof ButtonPrimitive> {
    defaultPressed?: boolean;
    pressed?: boolean;
    label?: string;
    disabled?: boolean;
    /** Called with the new state; a two-parameter handler also gets details (`reason`, `event`, `cancel()`). */
    onPressedChange?: (isPressed: boolean, details: ValueChangeDetails) => void;
    asChild?: boolean;
}

const TogglePrimitive = forwardRef<TogglePrimitiveElement, TogglePrimitiveProps>(({
    children,
    label = '',
    defaultPressed = false,
    pressed: controlledPressed,
    onPressedChange,
    disabled,
    asChild = false,
    onClick,
    ...props
}, ref) => {
    const [uncontrolledPressed, setUncontrolledPressed] = useState(defaultPressed);

    const isControlled = controlledPressed !== undefined;
    const isPressed = isControlled ? controlledPressed : uncontrolledPressed;

    const handleTogglePressed = (event: React.SyntheticEvent) => {
        if (disabled) {
            return;
        }

        const updatedPressed = !isPressed;
        const details = createValueChangeDetails('item-press', event.nativeEvent);
        callWithDetails(onPressedChange, updatedPressed, details);
        if (!isControlled && !details.isCanceled) {
            setUncontrolledPressed(updatedPressed);
        }
    };

    const handleKeyDown = (event: any) => {
        if (isActivationKey(event.key)) {
            event.preventDefault();
            handleTogglePressed(event);
        }
    };

    const ariaAttributes:any = label ? { 'aria-label': label } : {};
    ariaAttributes['aria-pressed'] = isPressed ? 'true' : 'false';
    ariaAttributes['aria-disabled'] = disabled ? 'true' : 'false';

    return <ButtonPrimitive
        ref={ref}
        onClick={composeEventHandlers(onClick, handleTogglePressed)}
        onKeyDown={composeEventHandlers(props.onKeyDown, handleKeyDown)}
        {...stateData(isPressed ? 'on' : 'off')}
        data-disabled={disabled ? '' : undefined}
        disabled={disabled}
        asChild={asChild}
        {...ariaAttributes}
        {...props}
    >{children}
    </ButtonPrimitive>;
});

TogglePrimitive.displayName = 'TogglePrimitive';

export default TogglePrimitive;
