"use client"

import * as React from "react"
import FieldPrimitive from "@radui/ui/Field"

import { cn } from "@/lib/utils"

const controlClasses =
  "w-full min-w-0 rounded-md border border-input bg-background px-3 py-2 text-base shadow-xs outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 md:text-sm"

/** One form control with its label, help text and error. `name`, `required`, `invalid` and `validate` go here. */
export function Field({ className, ...props }: React.ComponentProps<typeof FieldPrimitive.Root>) {
  return <FieldPrimitive.Root className={cn("grid gap-2", className)} {...props} />
}

export function FieldLabel({
  className,
  ...props
}: React.ComponentProps<typeof FieldPrimitive.Label>) {
  return (
    <FieldPrimitive.Label
      className={cn("text-sm leading-none font-medium", className)}
      {...props}
    />
  )
}

/** The text input of a `Field`: ids, `aria-describedby` and `aria-invalid` are set for you. */
export function FieldInput({
  className,
  ...props
}: React.ComponentProps<typeof FieldPrimitive.Control>) {
  return <FieldPrimitive.Control className={cn("h-9", controlClasses, className)} {...props} />
}

/** The multi-line input of a `Field`. */
export function FieldTextarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    // Spread, because the shadcn CLI rewrites a plain `asChild` to `render` in some projects.
    <FieldPrimitive.Control {...{ asChild: true }}>
      <textarea className={cn("min-h-20", controlClasses, className)} {...props} />
    </FieldPrimitive.Control>
  )
}

export function FieldDescription({
  className,
  ...props
}: React.ComponentProps<typeof FieldPrimitive.Description>) {
  return (
    <FieldPrimitive.Description
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

/** Shows only while the field is invalid. Without children it shows the browser's or `validate`'s message. */
export function FieldError({
  className,
  ...props
}: React.ComponentProps<typeof FieldPrimitive.Error>) {
  return (
    <FieldPrimitive.Error className={cn("text-sm text-destructive", className)} {...props} />
  )
}
