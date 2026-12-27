"use client"

import * as React from "react"
import { Check, ChevronsUpDown } from "lucide-react"
import ComboboxPrimitive from "@radui/ui/Combobox"

import { cn } from "@/lib/utils"

/** `value`, `onValueChange`, `multiple` and `name` go here. */
export const Combobox = ComboboxPrimitive.Root
export const ComboboxGroup = ComboboxPrimitive.Group

/** Needs a name: put it in a `Field` with a `FieldLabel`, or pass `aria-label`. */
export function ComboboxTrigger({
  className,
  placeholder,
  ...props
}: Omit<React.ComponentProps<typeof ComboboxPrimitive.Trigger>, "placeholder" | "children"> & {
  placeholder?: string
}) {
  return (
    <ComboboxPrimitive.Trigger
      className={cn(
        "flex h-9 w-full cursor-pointer items-center justify-between gap-2 rounded-md border border-input bg-background px-3 py-2 text-sm whitespace-nowrap shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive",
        className
      )}
      {...props}
    >
      <ComboboxPrimitive.Value
        placeholder={placeholder}
        className="truncate data-[placeholder]:text-muted-foreground"
      />
      <ChevronsUpDown aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
    </ComboboxPrimitive.Trigger>
  )
}

/** Includes the portal, the search field and the "no matches" message. */
export function ComboboxContent({
  className,
  children,
  searchLabel = "Search",
  emptyMessage = "No results found.",
  ...props
}: React.ComponentProps<typeof ComboboxPrimitive.Content> & {
  searchLabel?: string
  emptyMessage?: React.ReactNode
}) {
  return (
    <ComboboxPrimitive.Portal>
      <ComboboxPrimitive.Content
        className={cn(
          "z-50 max-h-80 min-w-52 overflow-y-auto rounded-md border bg-popover p-1 text-popover-foreground shadow-md outline-none",
          className
        )}
        {...props}
      >
        <ComboboxPrimitive.Search
          aria-label={searchLabel}
          placeholder={`${searchLabel}…`}
          className="mb-1 h-9 w-full border-b bg-transparent px-2 text-sm outline-none placeholder:text-muted-foreground"
        />
        {children}
        <ComboboxPrimitive.Empty className="py-6 text-center text-sm text-muted-foreground">
          {emptyMessage}
        </ComboboxPrimitive.Empty>
      </ComboboxPrimitive.Content>
    </ComboboxPrimitive.Portal>
  )
}

export function ComboboxItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof ComboboxPrimitive.Item>) {
  return (
    <ComboboxPrimitive.Item
      className={cn(
        "relative flex w-full cursor-default items-center rounded-sm py-1.5 pr-8 pl-2 text-sm outline-none select-none data-[active]:bg-accent data-[active]:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        className
      )}
      {...props}
    >
      {children}
      <ComboboxPrimitive.ItemIndicator className="absolute right-2">
        <Check aria-hidden="true" className="size-4" />
      </ComboboxPrimitive.ItemIndicator>
    </ComboboxPrimitive.Item>
  )
}
