"use client"

import * as React from "react"
import SwitchPrimitive from "@radui/ui/Switch"

import { cn } from "@/lib/utils"

/** Name it with a `<label htmlFor>` pointing at its `id`, or `aria-label`. */
export function Switch({
  className,
  ...props
}: Omit<React.ComponentProps<typeof SwitchPrimitive.Root>, "children">) {
  return (
    <SwitchPrimitive.Root
      className={cn(
        "group inline-flex h-6 w-10 shrink-0 cursor-pointer items-center rounded-full bg-muted-foreground/60 p-0.5 outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 data-[state=checked]:bg-primary motion-reduce:transition-none",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb className="block size-5 rounded-full bg-background shadow-sm transition-transform data-[state=checked]:translate-x-4 motion-reduce:transition-none rtl:data-[state=checked]:-translate-x-4" />
    </SwitchPrimitive.Root>
  )
}
