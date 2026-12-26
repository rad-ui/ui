import React, { forwardRef, useState } from 'react';

import ButtonPrimitive from '~/core/primitives/Button';
import composeEventHandlers from '~/core/hooks/composeEventHandlers';
import { callWithDetails, createValueChangeDetails, ValueChangeDetails } from '~/core/utils/changeDetails';
import { isActivationKey, KEYBOARD_KEYS } from '~/core/utils/keyboard';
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
    onKeyDown,
    onKeyUp,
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

    const handleKeyDown = (event: React.KeyboardEvent) => {
        if (isActivationKey(event.key)) {
            event.preventDefault();
            // A held key toggles once, not once per repeat.
            if (!event.repeat) handleTogglePressed(event);
        }
    };

    // The keydown already toggled. Firefox still clicks a button when Space is released, which would toggle it back.
    const handleKeyUp = (event: React.KeyboardEvent) => {
        if (event.key === KEYBOARD_KEYS.SPACE) event.preventDefault();
    };

    const ariaAttributes:any = label ? { 'aria-label': label } : {};
    ariaAttributes['aria-pressed'] = isPressed ? 'true' : 'false';
    ariaAttributes['aria-disabled'] = disabled ? 'true' : 'false';

    return <ButtonPrimitive
        ref={ref}
        onClick={composeEventHandlers(onClick, handleTogglePressed)}
        onKeyDown={composeEventHandlers(onKeyDown, handleKeyDown)}
        onKeyUp={composeEventHandlers(onKeyUp, handleKeyUp)}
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
