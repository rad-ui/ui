"use client"

import * as React from "react"
import RadioGroupPrimitive from "@radui/ui/RadioGroup"

import { cn } from "@/lib/utils"

/** Name the group with `aria-label` or `aria-labelledby`. */
export function RadioGroup({
  className,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return <RadioGroupPrimitive.Root className={cn("grid gap-3", className)} {...props} />
}

/** A radio with its label as children: `<RadioGroupItem value="pro">Pro</RadioGroupItem>`. */
export function RadioGroupItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive.Item>) {
  return (
    <RadioGroupPrimitive.Label className="flex w-fit cursor-pointer items-center gap-2 text-sm">
      <RadioGroupPrimitive.Item
        className={cn(
          "inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-full border border-input bg-background shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50 data-[state=checked]:border-primary",
          className
        )}
        {...props}
      >
        <RadioGroupPrimitive.Indicator className="size-2 rounded-full bg-primary" />
      </RadioGroupPrimitive.Item>
      {children}
    </RadioGroupPrimitive.Label>
  )
}
