"use client"

import * as React from "react"
import SliderPrimitive from "@radui/ui/Slider"

import { cn } from "@/lib/utils"

type SliderProps = Omit<
  React.ComponentProps<typeof SliderPrimitive.Root>,
  "children" | "aria-label" | "orientation" | "value" | "defaultValue" | "onValueChange" | "onValueCommit"
> & {
  /** Names the thumb for screen readers. */
  "aria-label": string
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
  onValueCommit?: (value: number) => void
}

const only = (value: number | number[]) => (Array.isArray(value) ? value[0] : value)

/** A horizontal slider with one thumb. */
export function Slider({
  className,
  "aria-label": label,
  onValueChange,
  onValueCommit,
  ...props
}: SliderProps) {
  return (
    <SliderPrimitive.Root
      thumbAlignment="edge"
      onValueChange={(value) => onValueChange?.(only(value))}
      onValueCommit={(value) => onValueCommit?.(only(value))}
      className={cn("relative flex h-6 w-full [--rad-slider-thumb-size:1.25rem] touch-none items-center select-none", className)}
      {...props}
    >
      <SliderPrimitive.Track className="relative h-1.5 w-full grow rounded-full bg-muted">
        <SliderPrimitive.Range className="absolute h-full rounded-full bg-primary" />
      </SliderPrimitive.Track>
      <SliderPrimitive.Thumb
        aria-label={label}
        className="absolute top-1/2 block size-5 -translate-y-1/2 cursor-grab rounded-full border-2 border-primary bg-background shadow-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50"
      />
    </SliderPrimitive.Root>
  )
}
