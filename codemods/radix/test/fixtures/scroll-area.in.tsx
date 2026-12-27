import { ScrollArea as ScrollAreaPrimitive } from 'radix-ui';
import * as React from 'react';

export const Area = ({ children }: { children: React.ReactNode }) => (
    <ScrollAreaPrimitive.Root className="relative" scrollHideDelay={0}>
        <ScrollAreaPrimitive.Viewport className="size-full">{children}</ScrollAreaPrimitive.Viewport>
        <Bar />
        <ScrollAreaPrimitive.Scrollbar orientation="horizontal"><ScrollAreaPrimitive.Thumb /></ScrollAreaPrimitive.Scrollbar>
        <ScrollAreaPrimitive.Corner />
    </ScrollAreaPrimitive.Root>
);

function Bar({ orientation = 'vertical', ...props }: React.ComponentProps<typeof ScrollAreaPrimitive.ScrollAreaScrollbar>) {
    return (
        <ScrollAreaPrimitive.ScrollAreaScrollbar orientation={orientation} {...props}>
            <ScrollAreaPrimitive.ScrollAreaThumb />
        </ScrollAreaPrimitive.ScrollAreaScrollbar>
    );
}
