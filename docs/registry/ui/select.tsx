"use client"

import * as React from "react"
import { Check, ChevronDown } from "lucide-react"
import SelectPrimitive from "@radui/ui/Select"

import { cn } from "@/lib/utils"

type Labels = { value: string; label: string }[]

/** The options written as children, so the trigger can show a label before the list has ever been open. */
function readLabels(children: React.ReactNode): Labels {
  return React.Children.toArray(children).flatMap((child) => {
    if (!React.isValidElement<{ value?: string; children?: React.ReactNode }>(child)) return []
    const { value, children: content } = child.props
    if (child.type !== SelectItem) return readLabels(content)
    return value !== undefined && typeof content === "string" ? [{ value, label: content }] : []
  })
}

/**
 * `value`, `onValueChange`, `multiple`, `name` and `placement` go here.
 * Pass `items` ({ value, label } pairs) when an option isn't plain text or comes from
 * your own component; otherwise the trigger shows the raw value until the first open.
 */
export function Select({ items, children, ...props }: React.ComponentProps<typeof SelectPrimitive.Root>) {
  return (
    <SelectPrimitive.Root items={items ?? readLabels(children)} {...props}>
      {children}
    </SelectPrimitive.Root>
  )
}
export const SelectGroup = SelectPrimitive.Group

/** Needs a name: put it in a `Field` with a `FieldLabel`, or pass `aria-label`. */
export function SelectTrigger({
  className,
  children,
  placeholder,
  ...props
}: Omit<React.ComponentProps<typeof SelectPrimitive.Trigger>, "placeholder"> & {
  placeholder?: string
}) {
  return (
    <SelectPrimitive.Trigger
      className={cn(
        "flex h-9 w-full cursor-pointer items-center justify-between gap-2 rounded-md border border-input bg-background px-3 py-2 text-sm whitespace-nowrap shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive",
        className
      )}
      {...props}
    >
      {children ?? (
        <SelectPrimitive.Value
          placeholder={placeholder}
          className="truncate data-[placeholder]:text-muted-foreground"
        />
      )}
      <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
    </SelectPrimitive.Trigger>
  )
}

/** Includes the portal. */
export function SelectContent({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Content>) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        className={cn(
          "z-50 max-h-72 min-w-40 overflow-y-auto rounded-md border bg-popover p-1 text-popover-foreground shadow-md outline-none",
          className
        )}
        {...props}
      />
    </SelectPrimitive.Portal>
  )
}

export function SelectItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Item>) {
  return (
    <SelectPrimitive.Item
      className={cn(
        "relative flex w-full cursor-default items-center rounded-sm py-1.5 pr-8 pl-2 text-sm outline-none select-none data-[active]:bg-accent data-[active]:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        className
      )}
      {...props}
    >
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator className="absolute right-2">
        <Check aria-hidden="true" className="size-4" />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  )
}

/** Names the `SelectGroup` it is in. */
export function SelectLabel({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.GroupLabel>) {
  return (
    <SelectPrimitive.GroupLabel
      className={cn("px-2 py-1.5 text-xs font-medium text-muted-foreground", className)}
      {...props}
    />
  )
}
