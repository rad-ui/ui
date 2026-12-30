import * as HoverCard from '@radix-ui/react-hover-card';
import * as Popover from '@radix-ui/react-popover';
import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import * as React from 'react';

const TooltipProvider = ({ delayDuration = 0, ...props }: React.ComponentProps<typeof TooltipPrimitive.Provider>) => (
    <TooltipPrimitive.Provider delayDuration={delayDuration} {...props} />
);

export const Popups = ({ virtualRef }: { virtualRef: React.RefObject<HTMLElement> }) => (
    <TooltipProvider delayDuration={300} skipDelayDuration={100}>
        <TooltipPrimitive.Root disableHoverableContent>
            <TooltipPrimitive.Trigger>Help</TooltipPrimitive.Trigger>
            <TooltipPrimitive.Portal>
                <TooltipPrimitive.Content className="data-[state=delayed-open]:animate-in data-[state=closed]:animate-out" collisionPadding={8}>
                    Help
                    <TooltipPrimitive.Arrow />
                </TooltipPrimitive.Content>
            </TooltipPrimitive.Portal>
        </TooltipPrimitive.Root>
        <HoverCard.Root openDelay={0}>
            <HoverCard.Trigger href="https://rad-ui.com">Rad UI</HoverCard.Trigger>
            <HoverCard.Portal><HoverCard.Content avoidCollisions={false}>Card</HoverCard.Content></HoverCard.Portal>
        </HoverCard.Root>
        <Popover.Root>
            <Popover.Anchor virtualRef={virtualRef} />
            <Popover.Trigger>Open</Popover.Trigger>
            <Popover.Portal>
                <Popover.Content updatePositionStrategy="always" onOpenAutoFocus={(event) => event.preventDefault()}>
                    <Popover.Close>Close</Popover.Close>
                </Popover.Content>
            </Popover.Portal>
        </Popover.Root>
    </TooltipProvider>
);
