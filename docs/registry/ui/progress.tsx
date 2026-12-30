"use client"

import * as React from "react"
import ProgressPrimitive from "@radui/ui/Progress"

import { cn } from "@/lib/utils"

/** Needs an `aria-label`. `value={null}` means the amount left is unknown. */
export function Progress({
  className,
  ...props
}: Omit<React.ComponentProps<typeof ProgressPrimitive.Root>, "children">) {
  return (
    <ProgressPrimitive.Root
      className={cn("relative h-2 w-full overflow-hidden rounded-full bg-muted", className)}
      {...props}
    >
      <ProgressPrimitive.Indicator className="h-full w-full bg-primary transition-transform motion-reduce:transition-none" />
    </ProgressPrimitive.Root>
  )
}
