import React, { useId } from 'react';
import Primitive from '~/core/primitives/Primitive';
import { CollapsiblePrimitiveContext } from '../contexts/CollapsiblePrimitiveContext';
import useControllableState from '~/core/hooks/useControllableState';
import { OpenChangeDetails, OpenChangeReason } from '~/core/utils/openChangeDetails';
import { stateData } from '~/core/utils/stateAttributes';

type CollapsiblePrimitiveRootElement = React.ElementRef<typeof Primitive.div>;
export type CollapsiblePrimitiveRootProps =
    React.ComponentPropsWithoutRef<typeof Primitive.div> & {
        /**
         * Whether the collapsible is open by default (uncontrolled)
         */
        defaultOpen?: boolean;
        /**
         * Controls the open state (controlled)
         */
        open?: boolean;
        /**
         * Called when it opens or closes; a two-parameter handler also gets details
         * (`reason`, `event`, `cancel()`)
         */
        onOpenChange?: (open: boolean, details: OpenChangeDetails) => void;
        /**
         * Disables the collapsible
         */
        disabled?: boolean;
        /**
         * Duration of the height transition animation in milliseconds
         */
        transitionDuration?: number;
        /**
         * CSS timing function for the transition
         */
        transitionTimingFunction?: string;
    };

const CollapsiblePrimitiveRoot = React.forwardRef<
    CollapsiblePrimitiveRootElement,
    CollapsiblePrimitiveRootProps
>(({
    children,
    defaultOpen = false,
    open,
    onOpenChange,
    disabled = false,
    transitionDuration,
    transitionTimingFunction = 'linear',
    ...props
}, forwardedRef) => {
    const generatedContentId = useId();
    const [customContentId, setContentId] = React.useState<string | undefined>(undefined);
    const contentId = customContentId ?? generatedContentId;

    // Using the useControllableState hook to manage state
    const [isOpen, setIsOpen] = useControllableState<boolean, OpenChangeReason>(
        open,
        defaultOpen,
        onOpenChange
    );

    const handleOpenChange = (newOpen: boolean, details?: OpenChangeDetails) => {
        if (disabled) return;
        setIsOpen(newOpen, details);
    };

    return (
        <CollapsiblePrimitiveContext.Provider
            value={{
                open: isOpen,
                onOpenChange: handleOpenChange,
                disabled,
                contentId,
                setContentId,
                transitionDuration,
                transitionTimingFunction
            }}
        >
            <Primitive.div
                {...props}
                ref={forwardedRef}
                {...stateData(isOpen ? 'open' : 'closed')}
                data-disabled={disabled ? '' : undefined}
            >
                {children}
            </Primitive.div>
        </CollapsiblePrimitiveContext.Provider>
    );
});

CollapsiblePrimitiveRoot.displayName = 'CollapsiblePrimitiveRoot';

export default CollapsiblePrimitiveRoot;
