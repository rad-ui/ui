import React from 'react';
import ButtonPrimitive from '~/core/primitives/Button';
import { KEYBOARD_KEYS } from '~/core/utils/keyboard';
import { useCollapsiblePrimitiveContext } from '../contexts/CollapsiblePrimitiveContext';
import { createOpenChangeDetails } from '~/core/utils/openChangeDetails';
import { stateData } from '~/core/utils/stateAttributes';

type CollapsiblePrimitiveTriggerElement = React.ElementRef<typeof ButtonPrimitive>;
export type CollapsiblePrimitiveTriggerProps = React.ComponentPropsWithoutRef<
    typeof ButtonPrimitive
>;

const CollapsiblePrimitiveTrigger = React.forwardRef<
    CollapsiblePrimitiveTriggerElement,
    CollapsiblePrimitiveTriggerProps
>(({ children, asChild = false, ...props }, forwardedRef) => {
    const { open, onOpenChange, disabled, contentId } = useCollapsiblePrimitiveContext();

    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
        // The consumer's handler runs first and can keep it as it is with preventDefault().
        props.onClick?.(event);
        if (!disabled && !event.defaultPrevented) {
            onOpenChange(!open, createOpenChangeDetails('trigger-press', event.nativeEvent));
        }
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
        props.onKeyDown?.(event);
        if (event.defaultPrevented) {
            return;
        }
        if (event.key === KEYBOARD_KEYS.ESCAPE && open && !disabled) {
            const details = createOpenChangeDetails('escape-key', event.nativeEvent);
            onOpenChange(false, details);
            // This Escape is used up: a Dialog around it stays open.
            if (!details.isCanceled) event.stopPropagation();
        }
    };

    return (
        <ButtonPrimitive
            {...props}
            aria-controls={contentId}
            aria-expanded={open}
            {...stateData(open ? 'open' : 'closed')}
            data-disabled={disabled ? 'true' : undefined}
            ref={forwardedRef}
            onClick={handleClick}
            onKeyDown={handleKeyDown}
            asChild={asChild}
        >
            {children}
        </ButtonPrimitive>
    );
});

CollapsiblePrimitiveTrigger.displayName = 'CollapsiblePrimitiveTrigger';

export default CollapsiblePrimitiveTrigger;
