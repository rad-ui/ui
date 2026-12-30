import * as ScrollAreaPrimitive from '@radui/ui/ScrollArea';
import * as React from 'react';

export const Area = ({ children }: { children: React.ReactNode }) => (
    <ScrollAreaPrimitive.Root style={{ position: "relative" }} className="relative">
        <ScrollAreaPrimitive.Viewport style={{ overflow: "scroll", scrollbarWidth: "none" }} className="size-full">{children}</ScrollAreaPrimitive.Viewport>
        <Bar />
        <ScrollAreaPrimitive.Scrollbar className="data-[state=hidden]:invisible" style={{ position: "absolute", left: 0, right: 0, bottom: 0 }} orientation="horizontal"><ScrollAreaPrimitive.Thumb /></ScrollAreaPrimitive.Scrollbar>
        <ScrollAreaPrimitive.Corner style={{ position: "absolute", right: 0, bottom: 0 }} />
    </ScrollAreaPrimitive.Root>
);

function Bar({ orientation = 'vertical', ...props }: React.ComponentProps<typeof ScrollAreaPrimitive.Scrollbar>) {
    return (
        <ScrollAreaPrimitive.Scrollbar className="data-[state=hidden]:invisible" style={{ position: "absolute", [orientation === "horizontal" ? "left" : "top"]: 0, right: 0, bottom: 0 }} orientation={orientation} {...props}>
            <ScrollAreaPrimitive.Thumb />
        </ScrollAreaPrimitive.Scrollbar>
    );
}
