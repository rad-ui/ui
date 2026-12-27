import * as HoverCard from '@radui/ui/HoverCard';
import * as Popover from '@radui/ui/Popover';
import * as TooltipPrimitive from '@radui/ui/Tooltip';
import * as React from 'react';

const TooltipProvider = ({ openDelay: delayDuration = 0, ...props }: React.ComponentProps<typeof TooltipPrimitive.Provider>) => (
    <TooltipPrimitive.Provider openDelay={delayDuration} {...props} />
);

export const Popups = ({ virtualRef }: { virtualRef: React.RefObject<HTMLElement> }) => (
    <TooltipProvider openDelay={300} timeout={100}>
        <TooltipPrimitive.Root disableHoverablePopup>
            <TooltipPrimitive.Trigger>Help</TooltipPrimitive.Trigger>
            <TooltipPrimitive.Portal>
                <TooltipPrimitive.Content sideOffset={0} className="data-[state=open]:animate-in data-[state=closed]:animate-out" /* TODO(rad-ui): `collisionPadding` is a prop of the Root in Rad UI. Was: collisionPadding={8} */>
                    Help
                    <TooltipPrimitive.Arrow />
                </TooltipPrimitive.Content>
            </TooltipPrimitive.Portal>
        </TooltipPrimitive.Root>
        <HoverCard.Root closeDelay={300} openDelay={0}>
            <HoverCard.Trigger /* TODO(rad-ui): Rad UI's HoverCard.Trigger is a `span`, not a link; add `asChild` and put an `<a>` with this `href` inside */ href="https://rad-ui.com">Rad UI</HoverCard.Trigger>
            <HoverCard.Portal><HoverCard.Content sideOffset={0} /* TODO(rad-ui): use `collisionAvoidance` in Rad UI. Was: avoidCollisions={false} */>Card</HoverCard.Content></HoverCard.Portal>
        </HoverCard.Root>
        <Popover.Root>
            <Popover.Anchor /* TODO(rad-ui): pass it as `anchor` on `Popover.Content`. Was: virtualRef={virtualRef} */ />
            <Popover.Trigger>Open</Popover.Trigger>
            <Popover.Portal>
                <Popover.Content initialFocus onOpenAutoFocus={(event) => event.preventDefault()}>
                    <Popover.Close>Close</Popover.Close>
                </Popover.Content>
            </Popover.Portal>
        </Popover.Root>
    </TooltipProvider>
);
