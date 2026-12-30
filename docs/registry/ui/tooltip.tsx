"use client"

import * as React from "react"
import TooltipPrimitive from "@radui/ui/Tooltip"

import { cn } from "@/lib/utils"

/** Optional: shares hover delays between the tooltips inside it. */
export const TooltipProvider = TooltipPrimitive.Provider

/** Delays and positioning (`placement`, `openDelay`) go here. */
export const Tooltip = TooltipPrimitive.Root

/** Use `asChild` around a Button. The trigger must be focusable, or keyboard users never get the tooltip. */
export const TooltipTrigger = TooltipPrimitive.Trigger

export function TooltipContent({
  className,
  showArrow = false,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Content>) {
  return (
    <TooltipPrimitive.Content
      showArrow={showArrow}
      className={cn(
        "z-50 w-fit max-w-xs rounded-md bg-foreground px-3 py-1.5 text-xs text-background",
        className
      )}
      {...props}
    />
  )
}
