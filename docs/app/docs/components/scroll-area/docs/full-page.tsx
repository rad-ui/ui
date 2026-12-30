"use client"

import { useEffect, useRef } from "react"
import type { ReactNode } from "react"
import { usePathname } from "next/navigation"
import ScrollArea from "@radui/ui/ScrollArea"

export default function PageScroller({ children }: { children: ReactNode }) {
    const pathname = usePathname()
    const viewportRef = useRef<HTMLElement>(null)

    // The page scrolls inside the viewport, so the router can't reset it.
    useEffect(() => {
        viewportRef.current?.scrollTo(0, 0)
    }, [pathname])

    return (
        <ScrollArea.Root style={{ height: "100dvh" }}>
            <ScrollArea.Viewport ref={viewportRef} style={{ height: "100%" }}>
                {children}
            </ScrollArea.Viewport>
            <ScrollArea.Scrollbar orientation="vertical">
                <ScrollArea.Thumb />
            </ScrollArea.Scrollbar>
        </ScrollArea.Root>
    )
}
